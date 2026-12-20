//! Moteur de rendu : Direct3D 11 (scène + verre givré) et Direct2D/DirectWrite (texte des widgets).
//!
//! Passe 1 : la scène procédurale est rendue dans une texture à résolution réduite (qualité).
//! Mipmaps : générés par le GPU, ils servent de flou gratuit pour le verre dépoli.
//! Passe 2 : composition plein écran (agrandissement, panneaux givrés, stalactites, neige).
//! Passe 3 : Direct2D écrit le texte des widgets directement dans le back buffer.

use std::ffi::c_void;

use windows::core::{s, Interface, PCSTR};
use windows::Win32::Foundation::{HMODULE, HWND};
use windows::Win32::Graphics::Direct2D::Common::*;
use windows::Win32::Graphics::Direct2D::*;
use windows::Win32::Graphics::Direct3D::Fxc::*;
use windows::Win32::Graphics::Direct3D::*;
use windows::Win32::Graphics::Direct3D11::*;
use windows::Win32::Graphics::DirectWrite::*;
use windows::Win32::Graphics::Dxgi::Common::*;
use windows::Win32::Graphics::Dxgi::*;

use crate::widgets::{Layout, UiRes};

use crate::shaders::{scene_source, composite_source, VS_SRC};

#[repr(C)]
#[derive(Clone, Copy, Default)]
pub struct Params {
    pub resolution: [f32; 2],
    pub time: f32,
    pub quality: f32,
    pub mouse: [f32; 2],
    pub mouse_on: f32,
    pub sleigh: f32,
    pub out: [f32; 2],
    pub pad: [f32; 2],
    /// x = nombre de panneaux, y = rayon des coins (px), z = givre des bords, w = échelle DPI
    pub panel_info: [f32; 4],
    pub panels: [[f32; 4]; 4],
}

pub struct Renderer {
    _device: ID3D11Device,
    ctx: ID3D11DeviceContext,
    swap: IDXGISwapChain1,
    bb_rtv: Option<ID3D11RenderTargetView>,
    scene_rtv: ID3D11RenderTargetView,
    scene_srv: ID3D11ShaderResourceView,
    sampler: ID3D11SamplerState,
    cbuf: ID3D11Buffer,
    vs: ID3D11VertexShader,
    ps_scene: ID3D11PixelShader,
    ps_comp: ID3D11PixelShader,
    d2d_rt: ID2D1RenderTarget,
    pub ui: UiRes,
    pub width: u32,
    pub height: u32,
    pub scene_w: u32,
    pub scene_h: u32,
    pub software: bool,
}

fn fnv(data: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for b in data {
        h ^= *b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}

/// Compile un shader HLSL (avec cache disque : la compilation n'a lieu qu'au premier lancement).
fn compile(src: &str, target: &str, name: &str) -> windows::core::Result<Vec<u8>> {
    let key = fnv(format!("{target}\n{src}").as_bytes());
    let cache_dir = crate::config::dir().join("cache");
    let cache = cache_dir.join(format!("{name}-{key:016x}.cso"));
    if let Ok(bytes) = std::fs::read(&cache) {
        if !bytes.is_empty() {
            return Ok(bytes);
        }
    }
    let target_c = format!("{target}\0");
    let name_c = format!("{name}\0");
    let mut code: Option<ID3DBlob> = None;
    let mut errs: Option<ID3DBlob> = None;
    let r = unsafe {
        D3DCompile(
            src.as_ptr() as *const c_void,
            src.len(),
            PCSTR(name_c.as_ptr()),
            None,
            None,
            s!("main"),
            PCSTR(target_c.as_ptr()),
            D3DCOMPILE_OPTIMIZATION_LEVEL3,
            0,
            &mut code,
            Some(&mut errs),
        )
    };
    if let Err(e) = r {
        let msg = errs
            .map(|b| unsafe {
                String::from_utf8_lossy(std::slice::from_raw_parts(b.GetBufferPointer() as *const u8, b.GetBufferSize())).to_string()
            })
            .unwrap_or_default();
        crate::log(&format!("Erreur de compilation du shader {name} : {e:?}\n{msg}"));
        return Err(e);
    }
    let code = code.unwrap();
    let bytes = unsafe { std::slice::from_raw_parts(code.GetBufferPointer() as *const u8, code.GetBufferSize()).to_vec() };
    let _ = std::fs::create_dir_all(&cache_dir);
    // nettoie les anciennes versions du même shader
    if let Ok(rd) = std::fs::read_dir(&cache_dir) {
        for e in rd.flatten() {
            let n = e.file_name().to_string_lossy().to_string();
            if n.starts_with(&format!("{name}-")) {
                let _ = std::fs::remove_file(e.path());
            }
        }
    }
    let _ = std::fs::write(&cache, &bytes);
    Ok(bytes)
}

fn create_device() -> windows::core::Result<(ID3D11Device, ID3D11DeviceContext, bool)> {
    let levels = [D3D_FEATURE_LEVEL_11_1, D3D_FEATURE_LEVEL_11_0];
    for (driver, software) in [(D3D_DRIVER_TYPE_HARDWARE, false), (D3D_DRIVER_TYPE_WARP, true)] {
        let mut dev: Option<ID3D11Device> = None;
        let mut ctx: Option<ID3D11DeviceContext> = None;
        let mut r = unsafe {
            D3D11CreateDevice(None, driver, HMODULE::default(), D3D11_CREATE_DEVICE_BGRA_SUPPORT, Some(&levels), D3D11_SDK_VERSION, Some(&mut dev), None, Some(&mut ctx))
        };
        if r.is_err() {
            // anciens pilotes qui ne connaissent pas 11_1
            r = unsafe {
                D3D11CreateDevice(None, driver, HMODULE::default(), D3D11_CREATE_DEVICE_BGRA_SUPPORT, Some(&levels[1..]), D3D11_SDK_VERSION, Some(&mut dev), None, Some(&mut ctx))
            };
        }
        if r.is_ok() {
            if let (Some(d), Some(c)) = (dev, ctx) {
                return Ok((d, c, software));
            }
        }
    }
    Err(windows::core::Error::from_win32())
}

impl Renderer {
    pub fn new(hwnd: HWND, width: u32, height: u32, quality: f32, layout: &Layout) -> windows::core::Result<Self> {
        unsafe {
            let (device, ctx, software) = create_device()?;
            let dxgi_dev: IDXGIDevice1 = device.cast()?;
            let _ = dxgi_dev.SetMaximumFrameLatency(1);
            let adapter = dxgi_dev.GetAdapter()?;
            let factory: IDXGIFactory2 = adapter.GetParent()?;

            let mut desc = DXGI_SWAP_CHAIN_DESC1 {
                Width: width,
                Height: height,
                Format: DXGI_FORMAT_B8G8R8A8_UNORM,
                Stereo: false.into(),
                SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 },
                BufferUsage: DXGI_USAGE_RENDER_TARGET_OUTPUT,
                BufferCount: 2,
                Scaling: DXGI_SCALING_STRETCH,
                SwapEffect: DXGI_SWAP_EFFECT_FLIP_DISCARD,
                AlphaMode: DXGI_ALPHA_MODE_IGNORE,
                Flags: 0,
            };
            let swap = match factory.CreateSwapChainForHwnd(&device, hwnd, &desc, None, None) {
                Ok(s) => s,
                Err(e) => {
                    crate::log(&format!("Swap chain flip refusée ({e:?}), repli sur le mode classique"));
                    desc.SwapEffect = DXGI_SWAP_EFFECT_DISCARD;
                    desc.BufferCount = 1;
                    factory.CreateSwapChainForHwnd(&device, hwnd, &desc, None, None)?
                }
            };
            let _ = factory.MakeWindowAssociation(hwnd, DXGI_MWA_NO_ALT_ENTER | DXGI_MWA_NO_WINDOW_CHANGES);

            // ---- texture de la scène (résolution réduite + mipmaps pour le flou)
            let q = if software { quality.min(0.4) } else { quality };
            let scene_w = ((width as f32 * q).round() as u32).max(64);
            let scene_h = ((height as f32 * q).round() as u32).max(64);
            let tdesc = D3D11_TEXTURE2D_DESC {
                Width: scene_w,
                Height: scene_h,
                MipLevels: 0,
                ArraySize: 1,
                Format: DXGI_FORMAT_R8G8B8A8_UNORM,
                SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 },
                Usage: D3D11_USAGE_DEFAULT,
                BindFlags: (D3D11_BIND_RENDER_TARGET.0 | D3D11_BIND_SHADER_RESOURCE.0) as u32,
                CPUAccessFlags: 0,
                MiscFlags: D3D11_RESOURCE_MISC_GENERATE_MIPS.0 as u32,
            };
            let mut tex: Option<ID3D11Texture2D> = None;
            device.CreateTexture2D(&tdesc, None, Some(&mut tex))?;
            let tex = tex.unwrap();
            let rtv_desc = D3D11_RENDER_TARGET_VIEW_DESC {
                Format: DXGI_FORMAT_R8G8B8A8_UNORM,
                ViewDimension: D3D11_RTV_DIMENSION_TEXTURE2D,
                Anonymous: D3D11_RENDER_TARGET_VIEW_DESC_0 { Texture2D: D3D11_TEX2D_RTV { MipSlice: 0 } },
            };
            let mut scene_rtv = None;
            device.CreateRenderTargetView(&tex, Some(&rtv_desc), Some(&mut scene_rtv))?;
            let mut scene_srv = None;
            device.CreateShaderResourceView(&tex, None, Some(&mut scene_srv))?;

            let sdesc = D3D11_SAMPLER_DESC {
                Filter: D3D11_FILTER_MIN_MAG_MIP_LINEAR,
                AddressU: D3D11_TEXTURE_ADDRESS_CLAMP,
                AddressV: D3D11_TEXTURE_ADDRESS_CLAMP,
                AddressW: D3D11_TEXTURE_ADDRESS_CLAMP,
                MipLODBias: 0.0,
                MaxAnisotropy: 1,
                ComparisonFunc: D3D11_COMPARISON_NEVER,
                BorderColor: [0.0; 4],
                MinLOD: 0.0,
                MaxLOD: f32::MAX,
            };
            let mut sampler = None;
            device.CreateSamplerState(&sdesc, Some(&mut sampler))?;

            let bdesc = D3D11_BUFFER_DESC {
                ByteWidth: std::mem::size_of::<Params>() as u32,
                Usage: D3D11_USAGE_DYNAMIC,
                BindFlags: D3D11_BIND_CONSTANT_BUFFER.0 as u32,
                CPUAccessFlags: D3D11_CPU_ACCESS_WRITE.0 as u32,
                MiscFlags: 0,
                StructureByteStride: 0,
            };
            let mut cbuf = None;
            device.CreateBuffer(&bdesc, None, Some(&mut cbuf))?;

            // ---- shaders
            let vs_code = compile(VS_SRC, "vs_5_0", "vs")?;
            let scene_src = scene_source();
            let comp_src = composite_source();
            let scene_code = compile(&scene_src, "ps_5_0", "scene")?;
            let comp_code = compile(&comp_src, "ps_5_0", "composite")?;
            let mut vs = None;
            device.CreateVertexShader(&vs_code, None, Some(&mut vs))?;
            let mut ps_scene = None;
            device.CreatePixelShader(&scene_code, None, Some(&mut ps_scene))?;
            let mut ps_comp = None;
            device.CreatePixelShader(&comp_code, None, Some(&mut ps_comp))?;

            // ---- Direct2D sur le back buffer
            let d2d_factory: ID2D1Factory = D2D1CreateFactory(D2D1_FACTORY_TYPE_SINGLE_THREADED, None)?;
            let surface: IDXGISurface = swap.GetBuffer(0)?;
            let props = D2D1_RENDER_TARGET_PROPERTIES {
                r#type: D2D1_RENDER_TARGET_TYPE_DEFAULT,
                pixelFormat: D2D1_PIXEL_FORMAT { format: DXGI_FORMAT_B8G8R8A8_UNORM, alphaMode: D2D1_ALPHA_MODE_IGNORE },
                dpiX: 96.0,
                dpiY: 96.0,
                usage: D2D1_RENDER_TARGET_USAGE_NONE,
                minLevel: D2D1_FEATURE_LEVEL_DEFAULT,
            };
            let d2d_rt = d2d_factory.CreateDxgiSurfaceRenderTarget(&surface, &props)?;
            d2d_rt.SetTextAntialiasMode(D2D1_TEXT_ANTIALIAS_MODE_GRAYSCALE);
            drop(surface);
            let dwrite: IDWriteFactory = DWriteCreateFactory(DWRITE_FACTORY_TYPE_SHARED)?;
            let ui = UiRes::new(&d2d_rt, &dwrite, layout.scale)?;

            let mut r = Renderer {
                _device: device,
                ctx,
                swap,
                bb_rtv: None,
                scene_rtv: scene_rtv.unwrap(),
                scene_srv: scene_srv.unwrap(),
                sampler: sampler.unwrap(),
                cbuf: cbuf.unwrap(),
                vs: vs.unwrap(),
                ps_scene: ps_scene.unwrap(),
                ps_comp: ps_comp.unwrap(),
                d2d_rt,
                ui,
                width,
                height,
                scene_w,
                scene_h,
                software,
            };
            r.bb_rtv = Some(r.make_bb_rtv()?);
            Ok(r)
        }
    }

    fn make_bb_rtv(&self) -> windows::core::Result<ID3D11RenderTargetView> {
        unsafe {
            let bb: ID3D11Texture2D = self.swap.GetBuffer(0)?;
            let dev = self.ctx.GetDevice()?;
            let mut rtv = None;
            dev.CreateRenderTargetView(&bb, None, Some(&mut rtv))?;
            Ok(rtv.unwrap())
        }
    }

    fn upload(&self, p: &Params) -> windows::core::Result<()> {
        unsafe {
            let mut m = D3D11_MAPPED_SUBRESOURCE::default();
            self.ctx.Map(&self.cbuf, 0, D3D11_MAP_WRITE_DISCARD, 0, Some(&mut m))?;
            std::ptr::copy_nonoverlapping(p as *const Params as *const u8, m.pData as *mut u8, std::mem::size_of::<Params>());
            self.ctx.Unmap(&self.cbuf, 0);
        }
        Ok(())
    }

    /// Rend une image. `scene` = false réutilise la scène déjà calculée (image figée, quasi gratuit).
    pub fn frame(&mut self, p: &Params, scene: bool, draw_ui: &mut dyn FnMut(&ID2D1RenderTarget, &UiRes)) -> windows::core::Result<()> {
        unsafe {
            self.upload(p)?;
            let ctx = &self.ctx;
            ctx.IASetPrimitiveTopology(D3D_PRIMITIVE_TOPOLOGY_TRIANGLELIST);
            ctx.IASetInputLayout(None);
            ctx.VSSetShader(&self.vs, None);
            ctx.PSSetConstantBuffers(0, Some(&[Some(self.cbuf.clone())]));

            if scene {
                ctx.PSSetShaderResources(0, Some(&[None]));
                ctx.OMSetRenderTargets(Some(&[Some(self.scene_rtv.clone())]), None);
                ctx.RSSetViewports(Some(&[D3D11_VIEWPORT { TopLeftX: 0.0, TopLeftY: 0.0, Width: self.scene_w as f32, Height: self.scene_h as f32, MinDepth: 0.0, MaxDepth: 1.0 }]));
                ctx.PSSetShader(&self.ps_scene, None);
                ctx.Draw(3, 0);
                ctx.OMSetRenderTargets(None, None);
                ctx.GenerateMips(&self.scene_srv);
            }

            ctx.OMSetRenderTargets(Some(&[self.bb_rtv.clone()]), None);
            ctx.RSSetViewports(Some(&[D3D11_VIEWPORT { TopLeftX: 0.0, TopLeftY: 0.0, Width: self.width as f32, Height: self.height as f32, MinDepth: 0.0, MaxDepth: 1.0 }]));
            ctx.PSSetShader(&self.ps_comp, None);
            ctx.PSSetShaderResources(0, Some(&[Some(self.scene_srv.clone())]));
            ctx.PSSetSamplers(0, Some(&[Some(self.sampler.clone())]));
            ctx.Draw(3, 0);
            ctx.PSSetShaderResources(0, Some(&[None]));
            ctx.OMSetRenderTargets(None, None);

            self.d2d_rt.BeginDraw();
            draw_ui(&self.d2d_rt, &self.ui);
            self.d2d_rt.EndDraw(None, None)?;

            self.swap.Present(1, DXGI_PRESENT(0)).ok()?;
        }
        Ok(())
    }
}
