//! Icône de la zone de notification + menu + démarrage automatique

use windows::core::{w, PCWSTR};
use windows::Win32::Foundation::{HWND, POINT};
use windows::Win32::Graphics::Gdi::{CreateBitmap, CreateDIBSection, DeleteObject, BITMAPINFO, BITMAPINFOHEADER, BI_RGB, DIB_RGB_COLORS, HBITMAP};
use windows::Win32::System::Registry::*;
use windows::Win32::UI::Shell::*;
use windows::Win32::UI::WindowsAndMessaging::*;

pub const WM_TRAY: u32 = WM_APP + 1;

pub const CMD_PAUSE: u32 = 1001;
pub const CMD_WIDGETS: u32 = 1002;
pub const CMD_SOURIS: u32 = 1003;
pub const CMD_GIVRE: u32 = 1004;
pub const CMD_TRAINEAU: u32 = 1005;
pub const CMD_Q_ECO: u32 = 1010;
pub const CMD_Q_MID: u32 = 1011;
pub const CMD_Q_HIGH: u32 = 1012;
pub const CMD_FPS_30: u32 = 1020;
pub const CMD_FPS_45: u32 = 1021;
pub const CMD_FPS_60: u32 = 1022;
pub const CMD_AUTOSTART: u32 = 1030;
pub const CMD_OPEN_CFG: u32 = 1031;
pub const CMD_RELOAD: u32 = 1032;
pub const CMD_QUIT: u32 = 1040;

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn seg_dist(px: f32, py: f32, ax: f32, ay: f32, bx: f32, by: f32) -> f32 {
    let (pax, pay, bax, bay) = (px - ax, py - ay, bx - ax, by - ay);
    let h = ((pax * bax + pay * bay) / (bax * bax + bay * bay)).clamp(0.0, 1.0);
    ((pax - bax * h).powi(2) + (pay - bay * h).powi(2)).sqrt()
}

/// Dessine un flocon de neige 32×32 (ARGB) et en fait une icône — pas de fichier .ico nécessaire.
pub fn make_icon() -> HICON {
    const N: i32 = 32;
    unsafe {
        let bi = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER {
                biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
                biWidth: N,
                biHeight: -N,
                biPlanes: 1,
                biBitCount: 32,
                biCompression: BI_RGB.0,
                ..Default::default()
            },
            ..Default::default()
        };
        let mut bits: *mut std::ffi::c_void = std::ptr::null_mut();
        let Ok(color) = CreateDIBSection(None, &bi, DIB_RGB_COLORS, &mut bits, None, 0) else {
            return LoadIconW(None, IDI_APPLICATION).unwrap_or_default();
        };
        let px = std::slice::from_raw_parts_mut(bits as *mut u32, (N * N) as usize);
        let c = 15.5f32;
        let mut segs: Vec<(f32, f32, f32, f32)> = Vec::new();
        for k in 0..6 {
            let a = k as f32 * std::f32::consts::PI / 3.0 - std::f32::consts::FRAC_PI_2;
            let (dx, dy) = (a.cos(), a.sin());
            segs.push((c, c, c + dx * 14.0, c + dy * 14.0));
            for (t, l) in [(7.0f32, 5.0f32), (11.0, 3.5)] {
                let (bx, by) = (c + dx * t, c + dy * t);
                for s in [-1.0f32, 1.0] {
                    let b = a + s * 0.85;
                    segs.push((bx, by, bx + b.cos() * l, by + b.sin() * l));
                }
            }
        }
        for y in 0..N {
            for x in 0..N {
                let (fx, fy) = (x as f32 + 0.5, y as f32 + 0.5);
                let d = segs.iter().map(|s| seg_dist(fx, fy, s.0, s.1, s.2, s.3)).fold(f32::MAX, f32::min);
                let a = (1.6 - d).clamp(0.0, 1.0);
                let glow = ((1.0 - ((fx - c).powi(2) + (fy - c).powi(2)).sqrt() / 16.0).clamp(0.0, 1.0) * 0.25).max(0.0);
                let alpha = (a + glow * (1.0 - a)).clamp(0.0, 1.0);
                // couleur prémultipliée : blanc glacé, halo bleu
                let (r, g, b) = (0.80 * a + 0.35 * glow * (1.0 - a), 0.92 * a + 0.60 * glow * (1.0 - a), 1.0 * a + 1.0 * glow * (1.0 - a));
                let to8 = |v: f32| (v.clamp(0.0, 1.0) * 255.0) as u32;
                px[(y * N + x) as usize] = (to8(alpha) << 24) | (to8(r) << 16) | (to8(g) << 8) | to8(b);
            }
        }
        let mask: HBITMAP = CreateBitmap(N, N, 1, 1, None);
        let info = ICONINFO { fIcon: true.into(), xHotspot: 0, yHotspot: 0, hbmMask: mask, hbmColor: color };
        let icon = CreateIconIndirect(&info).unwrap_or_default();
        let _ = DeleteObject(color);
        let _ = DeleteObject(mask);
        icon
    }
}

fn nid(hwnd: HWND) -> NOTIFYICONDATAW {
    NOTIFYICONDATAW { cbSize: std::mem::size_of::<NOTIFYICONDATAW>() as u32, hWnd: hwnd, uID: 1, ..Default::default() }
}

fn copy_tip(dst: &mut [u16], s: &str) {
    let w: Vec<u16> = s.encode_utf16().take(dst.len() - 1).collect();
    dst[..w.len()].copy_from_slice(&w);
    dst[w.len()] = 0;
}

pub fn add(hwnd: HWND, icon: HICON, tip: &str) {
    let mut d = nid(hwnd);
    d.uFlags = NIF_ICON | NIF_MESSAGE | NIF_TIP | NIF_SHOWTIP;
    d.uCallbackMessage = WM_TRAY;
    d.hIcon = icon;
    copy_tip(&mut d.szTip, tip);
    unsafe {
        let _ = Shell_NotifyIconW(NIM_ADD, &d);
    }
}

pub fn set_tip(hwnd: HWND, tip: &str) {
    let mut d = nid(hwnd);
    d.uFlags = NIF_TIP | NIF_SHOWTIP;
    copy_tip(&mut d.szTip, tip);
    unsafe {
        let _ = Shell_NotifyIconW(NIM_MODIFY, &d);
    }
}

pub fn remove(hwnd: HWND) {
    let d = nid(hwnd);
    unsafe {
        let _ = Shell_NotifyIconW(NIM_DELETE, &d);
    }
}

#[derive(Clone, Default)]
pub struct MenuState {
    pub status: String,
    pub paused: bool,
    pub widgets: bool,
    pub souris: bool,
    pub givre: bool,
    pub traineau: bool,
    pub qualite: f32,
    pub fps: u32,
}

/// Affiche le menu et renvoie la commande choisie (0 si rien).
pub fn show_menu(hwnd: HWND, st: &MenuState) -> u32 {
    unsafe {
        let Ok(menu) = CreatePopupMenu() else { return 0 };
        let item = |m: HMENU, id: u32, text: &str, checked: bool| {
            let t = wide(text);
            let flags = MF_STRING | if checked { MF_CHECKED } else { MF_UNCHECKED };
            let _ = AppendMenuW(m, flags, id as usize, PCWSTR(t.as_ptr()));
        };
        let sep = |m: HMENU| {
            let _ = AppendMenuW(m, MF_SEPARATOR, 0, PCWSTR::null());
        };
        let head = wide(&format!("❄  Givre — {}", st.status));
        let _ = AppendMenuW(menu, MF_STRING | MF_GRAYED, 0, PCWSTR(head.as_ptr()));
        sep(menu);
        item(menu, CMD_PAUSE, "Mettre en pause", st.paused);
        sep(menu);
        item(menu, CMD_WIDGETS, "Widgets givrés", st.widgets);
        item(menu, CMD_SOURIS, "Neige et lumière autour de la souris", st.souris);
        item(menu, CMD_GIVRE, "Givre dans les coins de l'écran", st.givre);
        item(menu, CMD_TRAINEAU, "Traîneau du Père Noël", st.traineau);

        if let Ok(q) = CreatePopupMenu() {
            item(q, CMD_Q_ECO, "Économie (50 %)", st.qualite < 0.6);
            item(q, CMD_Q_MID, "Équilibrée (75 %)", (0.6..0.9).contains(&st.qualite));
            item(q, CMD_Q_HIGH, "Haute (100 %)", st.qualite >= 0.9);
            let t = wide("Qualité de la scène");
            let _ = AppendMenuW(menu, MF_POPUP, q.0 as usize, PCWSTR(t.as_ptr()));
        }
        if let Ok(f) = CreatePopupMenu() {
            item(f, CMD_FPS_30, "30 images/s (le plus léger)", st.fps <= 30);
            item(f, CMD_FPS_45, "45 images/s", st.fps > 30 && st.fps < 60);
            item(f, CMD_FPS_60, "60 images/s (le plus fluide)", st.fps >= 60);
            let t = wide("Fluidité");
            let _ = AppendMenuW(menu, MF_POPUP, f.0 as usize, PCWSTR(t.as_ptr()));
        }
        sep(menu);
        item(menu, CMD_AUTOSTART, "Lancer au démarrage de Windows", autostart_enabled());
        item(menu, CMD_OPEN_CFG, "Ouvrir le fichier de configuration", false);
        item(menu, CMD_RELOAD, "Recharger la configuration", false);
        sep(menu);
        item(menu, CMD_QUIT, "Quitter Givre", false);

        let mut pt = POINT::default();
        let _ = GetCursorPos(&mut pt);
        let _ = SetForegroundWindow(hwnd);
        let cmd = TrackPopupMenu(menu, TPM_RETURNCMD | TPM_RIGHTBUTTON | TPM_BOTTOMALIGN | TPM_NONOTIFY, pt.x, pt.y, 0, hwnd, None);
        let _ = DestroyMenu(menu);
        cmd.0 as u32
    }
}

// ------------------------------------------------------------------ démarrage automatique

const RUN_KEY: PCWSTR = w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run");
const VALUE: PCWSTR = w!("Givre");

pub fn autostart_enabled() -> bool {
    unsafe {
        let mut key = HKEY::default();
        if RegOpenKeyExW(HKEY_CURRENT_USER, RUN_KEY, 0, KEY_READ, &mut key).is_err() {
            return false;
        }
        let ok = RegQueryValueExW(key, VALUE, None, None, None, None).is_ok();
        let _ = RegCloseKey(key);
        ok
    }
}

pub fn set_autostart(on: bool) {
    unsafe {
        let mut key = HKEY::default();
        if RegOpenKeyExW(HKEY_CURRENT_USER, RUN_KEY, 0, KEY_SET_VALUE, &mut key).is_err() {
            return;
        }
        if on {
            if let Ok(exe) = std::env::current_exe() {
                let v = wide(&format!("\"{}\"", exe.display()));
                let bytes = std::slice::from_raw_parts(v.as_ptr() as *const u8, v.len() * 2);
                let _ = RegSetValueExW(key, VALUE, 0, REG_SZ, Some(bytes));
            }
        } else {
            let _ = RegDeleteValueW(key, VALUE);
        }
        let _ = RegCloseKey(key);
    }
}
