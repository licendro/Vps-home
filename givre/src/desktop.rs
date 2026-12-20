//! Intégration au bureau Windows :
//!  - placement de la fenêtre derrière les icônes (WorkerW / Progman, y compris Windows 11 24H2+)
//!  - détection de la visibilité du bureau sur l'écran principal (pause automatique)

use windows::core::{w, PCWSTR};
use windows::Win32::Foundation::BOOL;
use windows::Win32::Foundation::{HWND, LPARAM, POINT, RECT, WPARAM};
use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED, DWMWA_EXTENDED_FRAME_BOUNDS};
use windows::Win32::Graphics::Gdi::{GetMonitorInfoW, MonitorFromPoint, ScreenToClient, MONITORINFO, MONITOR_DEFAULTTOPRIMARY};
use windows::Win32::UI::HiDpi::{GetDpiForMonitor, MDT_EFFECTIVE_DPI};
use windows::Win32::UI::Shell::{SHQueryUserNotificationState, QUERY_USER_NOTIFICATION_STATE, QUNS_BUSY, QUNS_PRESENTATION_MODE, QUNS_RUNNING_D3D_FULL_SCREEN};
use windows::Win32::UI::WindowsAndMessaging::*;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Visibility {
    /// Aucune fenêtre sur l'écran principal : animation complète
    Free,
    /// Des fenêtres, mais le bureau reste en partie visible : image figée, mise à jour lente
    Partial,
    /// Bureau entièrement caché (fenêtre maximisée, plein écran, jeu…) : plus aucun rendu
    Covered,
}

#[derive(Clone, Copy, Debug)]
pub struct Monitor {
    pub rect: RECT,
    pub work: RECT,
    pub scale: f32,
}

impl Monitor {
    pub fn width(&self) -> i32 { self.rect.right - self.rect.left }
    pub fn height(&self) -> i32 { self.rect.bottom - self.rect.top }
}

pub fn primary_monitor() -> Monitor {
    unsafe {
        let hm = MonitorFromPoint(POINT { x: 0, y: 0 }, MONITOR_DEFAULTTOPRIMARY);
        let mut mi = MONITORINFO { cbSize: std::mem::size_of::<MONITORINFO>() as u32, ..Default::default() };
        let _ = GetMonitorInfoW(hm, &mut mi);
        let (mut dx, mut dy) = (96u32, 96u32);
        let _ = GetDpiForMonitor(hm, MDT_EFFECTIVE_DPI, &mut dx, &mut dy);
        Monitor { rect: mi.rcMonitor, work: mi.rcWork, scale: dx as f32 / 96.0 }
    }
}

fn class_name(h: HWND) -> String {
    let mut buf = [0u16; 128];
    let n = unsafe { GetClassNameW(h, &mut buf) };
    String::from_utf16_lossy(&buf[..n.max(0) as usize])
}

fn find_ex(parent: HWND, after: HWND, class: PCWSTR) -> Option<HWND> {
    unsafe { FindWindowExW(parent, after, class, PCWSTR::null()).ok().filter(|h| !h.is_invalid()) }
}

unsafe extern "system" fn enum_find_worker(h: HWND, lp: LPARAM) -> BOOL {
    if find_ex(h, HWND::default(), w!("SHELLDLL_DefView")).is_some() {
        if let Some(worker) = find_ex(HWND::default(), h, w!("WorkerW")) {
            *(lp.0 as *mut HWND) = worker;
            return false.into();
        }
    }
    true.into()
}

/// Où se placer pour être derrière les icônes. Renvoie (parent, fenêtre sous laquelle s'insérer).
/// `mode` : "auto" (WorkerW, recommandé), "progman" (enfant de Progman sous les icônes).
pub fn wallpaper_parent(mode: &str) -> Option<(HWND, Option<HWND>)> {
    unsafe {
        let progman = FindWindowW(w!("Progman"), PCWSTR::null()).ok().filter(|h| !h.is_invalid())?;
        // Demande à l'Explorateur de créer le calque WorkerW situé derrière les icônes.
        let mut res = 0usize;
        let _ = SendMessageTimeoutW(progman, 0x052C, WPARAM(0xD), LPARAM(0x1), SMTO_NORMAL, 1000, Some(&mut res));
        let _ = SendMessageTimeoutW(progman, 0x052C, WPARAM(0), LPARAM(0), SMTO_NORMAL, 1000, Some(&mut res));

        let defview_in_progman = find_ex(progman, HWND::default(), w!("SHELLDLL_DefView"));
        if mode == "progman" {
            return Some((progman, defview_in_progman));
        }
        // Windows 11 24H2 et suivants : WorkerW est un enfant de Progman (sous les icônes)
        if let Some(w) = find_ex(progman, HWND::default(), w!("WorkerW")) {
            return Some((w, None));
        }
        // Avant 24H2 : WorkerW de premier niveau placé juste après celui qui contient les icônes
        let mut found = HWND::default();
        let _ = EnumWindows(Some(enum_find_worker), LPARAM(&mut found as *mut HWND as isize));
        if !found.is_invalid() {
            return Some((found, None));
        }
        Some((progman, defview_in_progman))
    }
}

/// Position du coin haut-gauche de l'écran principal dans les coordonnées du parent.
pub fn monitor_origin_in(parent: HWND, mon: &Monitor) -> (i32, i32) {
    let mut pt = POINT { x: mon.rect.left, y: mon.rect.top };
    unsafe {
        let _ = ScreenToClient(parent, &mut pt);
    }
    (pt.x, pt.y)
}

// ------------------------------------------------------------------ visibilité

struct Scan<'a> {
    mon: RECT,
    mon_area: i64,
    work: RECT,
    work_area: i64,
    own_pid: u32,
    ignore: &'a [String],
    result: Visibility,
}

fn area(r: &RECT) -> i64 {
    ((r.right - r.left).max(0) as i64) * ((r.bottom - r.top).max(0) as i64)
}

fn intersect(a: &RECT, b: &RECT) -> RECT {
    RECT { left: a.left.max(b.left), top: a.top.max(b.top), right: a.right.min(b.right), bottom: a.bottom.min(b.bottom) }
}

const SHELL_CLASSES: &[&str] = &[
    "Progman",
    "WorkerW",
    "Shell_TrayWnd",
    "Shell_SecondaryTrayWnd",
    "NotifyIconOverflowWindow",
    "Windows.UI.Core.CoreWindow",
    "EdgeUiInputTopWndClass",
    "EdgeUiInputWndClass",
    "Shell_InputSwitchTopLevelWindow",
    "IME",
    "MSCTFIME UI",
];

unsafe extern "system" fn enum_scan(h: HWND, lp: LPARAM) -> BOOL {
    let s = &mut *(lp.0 as *mut Scan);
    if !IsWindowVisible(h).as_bool() || IsIconic(h).as_bool() {
        return true.into();
    }
    let mut cloaked: u32 = 0;
    if DwmGetWindowAttribute(h, DWMWA_CLOAKED, &mut cloaked as *mut u32 as *mut _, 4).is_ok() && cloaked != 0 {
        return true.into();
    }
    let mut pid = 0u32;
    GetWindowThreadProcessId(h, Some(&mut pid));
    if pid == s.own_pid {
        return true.into();
    }
    let ex = GetWindowLongW(h, GWL_EXSTYLE) as u32;
    // overlays "fantômes" (traversables par la souris) : on les ignore
    if ex & WS_EX_TRANSPARENT.0 != 0 && ex & WS_EX_LAYERED.0 != 0 {
        return true.into();
    }
    let cls = class_name(h);
    if SHELL_CLASSES.iter().any(|c| *c == cls) || s.ignore.iter().any(|c| c.eq_ignore_ascii_case(&cls)) {
        return true.into();
    }
    let mut r = RECT::default();
    if DwmGetWindowAttribute(h, DWMWA_EXTENDED_FRAME_BOUNDS, &mut r as *mut RECT as *mut _, std::mem::size_of::<RECT>() as u32).is_err() {
        let _ = GetWindowRect(h, &mut r);
    }
    let inter = intersect(&r, &s.mon);
    let a = area(&inter);
    // une fenêtre maximisée couvre la zone de travail (tout sauf la barre des tâches)
    if area(&intersect(&r, &s.work)) * 100 >= s.work_area * 97 {
        s.result = Visibility::Covered;
        return false.into();
    }
    // petites fenêtres (< 0,4 % de l'écran : notifications, bulles…) ignorées
    if a * 1000 > s.mon_area * 4 {
        s.result = Visibility::Partial;
    }
    true.into()
}

pub fn desktop_visibility(mon: &Monitor, ignore: &[String]) -> Visibility {
    unsafe {
        // Jeu / vidéo en plein écran, mode présentation
        if let Ok(state) = SHQueryUserNotificationState() {
            let st: QUERY_USER_NOTIFICATION_STATE = state;
            if st == QUNS_RUNNING_D3D_FULL_SCREEN || st == QUNS_PRESENTATION_MODE || st == QUNS_BUSY {
                return Visibility::Covered;
            }
        }
        let mut s = Scan {
            mon: mon.rect,
            mon_area: area(&mon.rect).max(1),
            work: mon.work,
            work_area: area(&mon.work).max(1),
            own_pid: std::process::id(),
            ignore,
            result: Visibility::Free,
        };
        let _ = EnumWindows(Some(enum_scan), LPARAM(&mut s as *mut Scan as isize));
        s.result
    }
}
