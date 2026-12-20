//! Outil de développement : compile les shaders avec le D3DCompiler de Microsoft
//! (charge dynamiquement la DLL passée en argument, par défaut d3dcompiler_47.dll).
//! Usage : shadercheck.exe [chemin\vers\D3DCompiler_xx.dll]
#[path = "../src/shaders.rs"]
#[allow(dead_code)]
mod shaders;

use std::ffi::c_void;
use windows::core::{s, HSTRING, PCSTR};
use windows::Win32::Graphics::Direct3D::ID3DBlob;
use windows::Win32::System::LibraryLoader::{GetProcAddress, LoadLibraryW};

type D3DCompileFn = unsafe extern "system" fn(
    *const c_void, usize, PCSTR, *const c_void, *const c_void, PCSTR, PCSTR, u32, u32,
    *mut Option<ID3DBlob>, *mut Option<ID3DBlob>,
) -> windows::core::HRESULT;

fn main() {
    let dll = std::env::args().nth(1).unwrap_or_else(|| "d3dcompiler_47.dll".into());
    unsafe {
        let h = LoadLibraryW(&HSTRING::from(dll.as_str())).expect("DLL introuvable");
        let f: D3DCompileFn = std::mem::transmute(GetProcAddress(h, s!("D3DCompile")).expect("D3DCompile absent"));
        let mut ok = true;
        for (name, src, target) in [
            ("vs", shaders::VS_SRC.to_string(), "vs_5_0"),
            ("scene", shaders::scene_source(), "ps_5_0"),
            ("composite", shaders::composite_source(), "ps_5_0"),
        ] {
            let t0 = std::time::Instant::now();
            let tgt = format!("{target}\0");
            let nm = format!("{name}\0");
            let (mut code, mut err) = (None, None);
            let hr = f(src.as_ptr() as _, src.len(), PCSTR(nm.as_ptr()), std::ptr::null(), std::ptr::null(),
                       s!("main"), PCSTR(tgt.as_ptr()), 1 << 15 /* OPTIMIZATION_LEVEL3 */, 0, &mut code, &mut err);
            let msg = err.map(|b| String::from_utf8_lossy(std::slice::from_raw_parts(b.GetBufferPointer() as *const u8, b.GetBufferSize())).to_string()).unwrap_or_default();
            let size = code.map(|b| b.GetBufferSize()).unwrap_or(0);
            println!("{name:10} hr={:#010x} {} octets en {:?}", hr.0, size, t0.elapsed());
            if !msg.trim().is_empty() { println!("{msg}"); }
            if hr.is_err() { ok = false; }
        }
        std::process::exit(if ok { 0 } else { 1 });
    }
}
