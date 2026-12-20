//! Givre — fond d'écran de Noël animé + widgets givrés pour Windows 11.
//!
//! Principe d'économie :
//!  - bureau libre sur l'écran principal  -> animation (30/45/60 i/s, au choix)
//!  - fenêtres ouvertes mais bureau visible -> image figée, seule l'horloge est redessinée 1×/s
//!  - bureau caché (maximisé, plein écran, jeu, écran verrouillé ou éteint) -> zéro rendu
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod config;
mod desktop;
mod render;
mod shaders;
mod sysinfo;
mod tray;
mod widgets;

use std::cell::RefCell;
use std::sync::atomic::{AtomicU32, Ordering};
use std::time::{Duration, Instant};

use windows::core::{w, PCWSTR};
use windows::Win32::Foundation::*;
use windows::Win32::Graphics::Gdi::{ValidateRect, HBRUSH};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::System::Power::{RegisterPowerSettingNotification, POWERBROADCAST_SETTING};
use windows::Win32::System::RemoteDesktop::{WTSRegisterSessionNotification, NOTIFY_FOR_THIS_SESSION};
use windows::Win32::System::SystemInformation::GetLocalTime;
use windows::Win32::System::SystemServices::GUID_CONSOLE_DISPLAY_STATE;
use windows::Win32::System::Threading::*;
use windows::Win32::UI::HiDpi::{SetProcessDpiAwarenessContext, DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2};
use windows::Win32::UI::Shell::ShellExecuteW;
use windows::Win32::UI::WindowsAndMessaging::*;

use config::Config;
use desktop::{Monitor, Visibility};
use render::{Params, Renderer};
use widgets::Layout;

// ------------------------------------------------------------------ journal

pub fn log(msg: &str) {
    use std::io::Write;
    let t = unsafe { GetLocalTime() };
    let _ = std::fs::create_dir_all(config::dir());
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(config::dir().join("givre.log")) {
        let _ = writeln!(f, "[{:04}-{:02}-{:02} {:02}:{:02}:{:02}] {msg}", t.wYear, t.wMonth, t.wDay, t.wHour, t.wMinute, t.wSecond);
    }
}

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

// ------------------------------------------------------------------ événements (fenêtre -> boucle principale)

enum Event {
    Menu(u32),
    Rebuild,
    Lock(bool),
    Display(bool),
    Taskbar,
    Quit,
}

thread_local! {
    static EVENTS: RefCell<Vec<Event>> = const { RefCell::new(Vec::new()) };
    static MENU: RefCell<tray::MenuState> = RefCell::new(tray::MenuState::default());
}
static TASKBAR_CREATED: AtomicU32 = AtomicU32::new(0);

fn push(e: Event) {
    EVENTS.with(|q| q.borrow_mut().push(e));
}

unsafe extern "system" fn msg_proc(hwnd: HWND, msg: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
    match msg {
        tray::WM_TRAY => {
            match lp.0 as u32 {
                WM_RBUTTONUP | WM_CONTEXTMENU => {
                    let st = MENU.with(|m| m.borrow().clone());
                    let cmd = tray::show_menu(hwnd, &st);
                    if cmd != 0 {
                        push(Event::Menu(cmd));
                    }
                }
                WM_LBUTTONDBLCLK => push(Event::Menu(tray::CMD_PAUSE)),
                _ => {}
            }
            LRESULT(0)
        }
        WM_DISPLAYCHANGE | WM_DPICHANGED => {
            push(Event::Rebuild);
            LRESULT(0)
        }
        WM_SETTINGCHANGE => {
            if wp.0 as u32 == SPI_SETWORKAREA.0 {
                push(Event::Rebuild);
            }
            LRESULT(0)
        }
        WM_WTSSESSION_CHANGE => {
            match wp.0 as u32 {
                0x7 => push(Event::Lock(true)),  // WTS_SESSION_LOCK
                0x8 => push(Event::Lock(false)), // WTS_SESSION_UNLOCK
                _ => {}
            }
            LRESULT(0)
        }
        WM_POWERBROADCAST => {
            if wp.0 as u32 == PBT_POWERSETTINGCHANGE && lp.0 != 0 {
                let s = &*(lp.0 as *const POWERBROADCAST_SETTING);
                if s.PowerSetting == GUID_CONSOLE_DISPLAY_STATE && s.DataLength >= 1 {
                    // 0 = éteint, 1 = allumé, 2 = atténué
                    push(Event::Display(s.Data[0] != 0));
                }
            }
            LRESULT(1)
        }
        WM_QUERYENDSESSION => LRESULT(1),
        WM_ENDSESSION | WM_CLOSE => {
            push(Event::Quit);
            LRESULT(0)
        }
        WM_DESTROY => {
            PostQuitMessage(0);
            LRESULT(0)
        }
        m if m != 0 && m == TASKBAR_CREATED.load(Ordering::Relaxed) => {
            push(Event::Taskbar);
            LRESULT(0)
        }
        _ => DefWindowProcW(hwnd, msg, wp, lp),
    }
}

unsafe extern "system" fn wall_proc(hwnd: HWND, msg: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
    match msg {
        WM_NCHITTEST => LRESULT(HTTRANSPARENT as isize),
        WM_ERASEBKGND => LRESULT(1),
        WM_PAINT => {
            let _ = ValidateRect(hwnd, None);
            LRESULT(0)
        }
        WM_MOUSEACTIVATE => LRESULT(MA_NOACTIVATE as isize),
        _ => DefWindowProcW(hwnd, msg, wp, lp),
    }
}

// ------------------------------------------------------------------ fond d'écran

struct Wall {
    hwnd: HWND,
    parent: Option<HWND>,
    renderer: Renderer,
    layout: Layout,
    mon: Monitor,
}

impl Drop for Wall {
    fn drop(&mut self) {
        unsafe {
            let _ = DestroyWindow(self.hwnd);
        }
    }
}

fn restore_wallpaper() {
    unsafe {
        let mut buf = [0u16; 520];
        if SystemParametersInfoW(SPI_GETDESKWALLPAPER, buf.len() as u32, Some(buf.as_mut_ptr() as *mut _), SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0)).is_ok() {
            let _ = SystemParametersInfoW(SPI_SETDESKWALLPAPER, 0, Some(buf.as_mut_ptr() as *mut _), SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0));
        }
    }
}

fn build_wall(cfg: &Config, windowed: bool) -> windows::core::Result<Wall> {
    unsafe {
        let mon = desktop::primary_monitor();
        let (w, h) = (mon.width(), mon.height());
        let hinst = GetModuleHandleW(None)?;
        let title = w!("Givre");
        let windowed = windowed || cfg.integration == "fenetre";
        let parent = if windowed || cfg.integration == "independante" { None } else { desktop::wallpaper_parent(&cfg.integration) };
        let hwnd = if windowed {
            CreateWindowExW(WINDOW_EX_STYLE(0), w!("GivreWall"), title, WS_OVERLAPPEDWINDOW | WS_VISIBLE, 40, 40, w * 2 / 3, h * 2 / 3, None, None, hinst, None)?
        } else {
            CreateWindowExW(WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW, w!("GivreWall"), title, WS_POPUP, mon.rect.left, mon.rect.top, w, h, None, None, hinst, None)?
        };
        let (rw, rh) = if windowed {
            let mut r = RECT::default();
            let _ = GetClientRect(hwnd, &mut r);
            (r.right - r.left, r.bottom - r.top)
        } else {
            (w, h)
        };
        if let Some((p, below)) = parent {
            let _ = SetParent(hwnd, p);
            SetWindowLongPtrW(hwnd, GWL_STYLE, (WS_CHILD | WS_VISIBLE | WS_CLIPSIBLINGS).0 as isize);
            let (x, y) = desktop::monitor_origin_in(p, &mon);
            // sous les icônes si on partage le parent avec elles, sinon tout en bas
            let after = below.unwrap_or(HWND_BOTTOM);
            let _ = SetWindowPos(hwnd, after, x, y, w, h, SWP_NOACTIVATE | SWP_SHOWWINDOW | SWP_FRAMECHANGED);
        } else if !windowed {
            let _ = SetWindowPos(hwnd, HWND_BOTTOM, mon.rect.left, mon.rect.top, w, h, SWP_NOACTIVATE | SWP_SHOWWINDOW);
        }
        let mut wmon = mon;
        if windowed {
            wmon.rect = RECT { left: 0, top: 0, right: rw, bottom: rh };
            wmon.work = wmon.rect;
        }
        let layout = widgets::compute_layout(&wmon, cfg.cote_widgets.starts_with('g'), cfg.widgets);
        let renderer = match Renderer::new(hwnd, rw as u32, rh as u32, cfg.qualite, &layout) {
            Ok(r) => r,
            Err(e) => {
                let _ = DestroyWindow(hwnd);
                return Err(e);
            }
        };
        if renderer.software {
            log("Pas de carte graphique Direct3D 11 : rendu logiciel (qualité réduite)");
        }
        log(&format!(
            "Fond d'écran prêt : {}×{} (scène {}×{}), échelle {:.2}, parent {:?}",
            rw, rh, renderer.scene_w, renderer.scene_h, layout.scale, parent
        ));
        Ok(Wall { hwnd, parent: parent.map(|p| p.0), renderer, layout, mon: wmon })
    }
}

// ------------------------------------------------------------------ application

struct App {
    cfg: Config,
    windowed: bool,
    msg_hwnd: HWND,
    icon: HICON,
    wall: Option<Wall>,
    sys: sysinfo::SysInfo,
    vis: Visibility,
    paused: bool,
    locked: bool,
    display_off: bool,
    anim_time: f32,
    last_frame: Instant,
    next_frame: Instant,
    next_vis: Instant,
    next_static: Instant,
    next_sys: Instant,
    next_msg: Instant,
    rebuild_at: Option<Instant>,
    scene_valid: bool,
    mouse_on: f32,
    msg_index: usize,
    quit: bool,
    last_mode: &'static str,
}

impl App {
    fn mode(&self) -> Visibility {
        if self.paused || self.locked || self.display_off || self.wall.is_none() {
            Visibility::Covered
        } else {
            self.vis
        }
    }

    fn status_text(&self) -> &'static str {
        if self.paused {
            "en pause"
        } else {
            match self.mode() {
                Visibility::Free => "animé",
                Visibility::Partial => "figé (fenêtres ouvertes)",
                Visibility::Covered => "en veille (bureau caché)",
            }
        }
    }

    fn sync_menu(&mut self) {
        let st = tray::MenuState {
            status: self.status_text().to_string(),
            paused: self.paused,
            widgets: self.cfg.widgets,
            souris: self.cfg.souris,
            givre: self.cfg.givre_bords,
            traineau: self.cfg.traineau,
            qualite: self.cfg.qualite,
            fps: self.cfg.fps,
        };
        let s = self.status_text();
        if s != self.last_mode {
            self.last_mode = s;
            tray::set_tip(self.msg_hwnd, &format!("Givre — {s}"));
        }
        MENU.with(|m| *m.borrow_mut() = st);
    }

    fn rebuild(&mut self) {
        self.wall = None;
        self.scene_valid = false;
        match build_wall(&self.cfg, self.windowed) {
            Ok(w) => {
                self.wall = Some(w);
                self.rebuild_at = None;
            }
            Err(e) => {
                log(&format!("Impossible de créer le fond d'écran : {e:?} — nouvel essai dans 5 s"));
                self.rebuild_at = Some(Instant::now() + Duration::from_secs(5));
            }
        }
        self.next_vis = Instant::now();
    }

    fn fps(&self) -> u32 {
        if self.cfg.eco_batterie && self.sys.on_battery {
            self.cfg.fps.min(20)
        } else {
            self.cfg.fps
        }
    }

    fn handle(&mut self, e: Event) {
        match e {
            Event::Quit => self.quit = true,
            Event::Rebuild => self.rebuild_at = Some(Instant::now() + Duration::from_millis(600)),
            Event::Taskbar => {
                tray::add(self.msg_hwnd, self.icon, "Givre");
                self.last_mode = "";
                self.rebuild_at = Some(Instant::now() + Duration::from_millis(1500));
            }
            Event::Lock(l) => self.locked = l,
            Event::Display(on) => self.display_off = !on,
            Event::Menu(cmd) => {
                let mut rebuild = false;
                match cmd {
                    tray::CMD_PAUSE => self.paused = !self.paused,
                    tray::CMD_WIDGETS => {
                        self.cfg.widgets = !self.cfg.widgets;
                        rebuild = true;
                    }
                    tray::CMD_SOURIS => self.cfg.souris = !self.cfg.souris,
                    tray::CMD_GIVRE => self.cfg.givre_bords = !self.cfg.givre_bords,
                    tray::CMD_TRAINEAU => self.cfg.traineau = !self.cfg.traineau,
                    tray::CMD_Q_ECO | tray::CMD_Q_MID | tray::CMD_Q_HIGH => {
                        self.cfg.qualite = match cmd {
                            tray::CMD_Q_ECO => 0.5,
                            tray::CMD_Q_MID => 0.75,
                            _ => 1.0,
                        };
                        rebuild = true;
                    }
                    tray::CMD_FPS_30 => self.cfg.fps = 30,
                    tray::CMD_FPS_45 => self.cfg.fps = 45,
                    tray::CMD_FPS_60 => self.cfg.fps = 60,
                    tray::CMD_AUTOSTART => tray::set_autostart(!tray::autostart_enabled()),
                    tray::CMD_OPEN_CFG => {
                        self.cfg.save();
                        let p = wide(&config::path().display().to_string());
                        unsafe {
                            ShellExecuteW(None, w!("open"), w!("notepad.exe"), PCWSTR(p.as_ptr()), PCWSTR::null(), SW_SHOWNORMAL);
                        }
                    }
                    tray::CMD_RELOAD => {
                        self.cfg = Config::load();
                        rebuild = true;
                    }
                    tray::CMD_QUIT => self.quit = true,
                    _ => {}
                }
                if cmd != tray::CMD_RELOAD && cmd != tray::CMD_QUIT && cmd != tray::CMD_AUTOSTART && cmd != tray::CMD_OPEN_CFG {
                    self.cfg.save();
                }
                if rebuild {
                    self.rebuild();
                } else {
                    // redessine tout de suite l'image figée avec les nouveaux réglages
                    self.scene_valid = false;
                }
            }
        }
    }

    fn check_visibility(&mut self) {
        // L'Explorateur a été relancé ou a recréé le calque du bureau ?
        if let Some(w) = &self.wall {
            let alive = unsafe { IsWindow(w.hwnd).as_bool() && w.parent.map_or(true, |p| IsWindow(p).as_bool()) };
            if !alive {
                log("Calque du bureau perdu, reconstruction");
                self.rebuild_at = Some(Instant::now());
                return;
            }
        }
        if self.windowed || self.cfg.integration == "fenetre" {
            self.vis = Visibility::Free;
            return;
        }
        let mon = self.wall.as_ref().map(|w| w.mon).unwrap_or_else(desktop::primary_monitor);
        self.vis = desktop::desktop_visibility(&mon, &self.cfg.ignorer);
    }

    fn render(&mut self, scene: bool, dt: f32) {
        let Some(wall) = self.wall.as_mut() else { return };
        let (w, h) = (wall.renderer.width as f32, wall.renderer.height as f32);
        let (sw, sh) = (wall.renderer.scene_w as f32, wall.renderer.scene_h as f32);

        // souris : lumière + neige qui s'écarte (lissé pour éviter les à-coups)
        let mut pt = POINT::default();
        unsafe {
            let _ = GetCursorPos(&mut pt);
        }
        let (mx, my) = if self.windowed || self.cfg.integration == "fenetre" {
            let mut p = pt;
            unsafe {
                let _ = ScreenToClientPt(wall.hwnd, &mut p);
            }
            (p.x as f32, p.y as f32)
        } else {
            ((pt.x - wall.mon.rect.left) as f32, (pt.y - wall.mon.rect.top) as f32)
        };
        let inside = mx >= 0.0 && my >= 0.0 && mx < w && my < h;
        let target = if self.cfg.souris && inside { 1.0 } else { 0.0 };
        if scene {
            self.mouse_on += (target - self.mouse_on) * (dt * 3.0).min(1.0);
        }

        let mut p = Params {
            resolution: [sw, sh],
            time: self.anim_time,
            quality: 1.0,
            mouse: [mx * sw / w, my * sh / h],
            mouse_on: self.mouse_on,
            sleigh: if self.cfg.traineau { 1.0 } else { 0.0 },
            out: [w, h],
            pad: [0.0; 2],
            panel_info: [wall.layout.panels.len().min(4) as f32, widgets::RADIUS * wall.layout.scale, if self.cfg.givre_bords { 1.0 } else { 0.0 }, wall.layout.scale],
            panels: [[0.0; 4]; 4],
        };
        for (i, r) in wall.layout.panels.iter().take(4).enumerate() {
            p.panels[i] = *r;
        }
        if wall.renderer.software {
            p.quality = 0.0;
        }

        let now = unsafe { GetLocalTime() };
        let msg = self.cfg.messages.get(self.msg_index % self.cfg.messages.len().max(1)).cloned().unwrap_or_default();
        let data = widgets::WidgetData { now, sys: &self.sys, message: &msg };
        let layout = &wall.layout;
        let r = wall.renderer.frame(&p, scene, &mut |rt, ui| widgets::draw(rt, ui, layout, &data));
        match r {
            Ok(()) => {
                if scene {
                    self.scene_valid = true;
                }
            }
            Err(e) => {
                log(&format!("Erreur de rendu ({e:?}) : reconstruction du moteur graphique"));
                self.wall = None;
                self.scene_valid = false;
                self.rebuild_at = Some(Instant::now() + Duration::from_secs(2));
            }
        }
    }

    /// Un tour de boucle : renvoie l'instant jusqu'auquel on peut dormir.
    fn tick(&mut self) -> Instant {
        let now = Instant::now();
        if let Some(t) = self.rebuild_at {
            if now >= t {
                self.rebuild();
            }
        }
        if now >= self.next_vis {
            self.check_visibility();
            self.next_vis = now + Duration::from_millis(300);
        }
        let mode = self.mode();
        let widgets_visible = mode != Visibility::Covered && self.cfg.widgets;
        if widgets_visible && now >= self.next_sys {
            self.sys.update();
            self.next_sys = now + Duration::from_secs(2);
        }
        if now >= self.next_msg {
            self.msg_index = self.msg_index.wrapping_add(1);
            self.next_msg = now + Duration::from_secs(25);
        }
        self.sync_menu();

        let mut wake = self.next_vis;
        if let Some(t) = self.rebuild_at {
            wake = wake.min(t);
        }
        match mode {
            Visibility::Free => {
                let period = Duration::from_secs_f64(1.0 / self.fps().max(1) as f64);
                if now >= self.next_frame {
                    let dt = (now - self.last_frame).as_secs_f32().min(0.1);
                    self.last_frame = now;
                    self.anim_time += dt;
                    // évite que le temps devienne énorme (précision des sinus dans le shader)
                    if self.anim_time > 3600.0 * 6.0 {
                        self.anim_time -= 3600.0 * 6.0;
                    }
                    self.render(true, dt);
                    self.next_frame += period;
                    if self.next_frame < now {
                        self.next_frame = now + period;
                    }
                }
                wake = wake.min(self.next_frame);
            }
            Visibility::Partial => {
                self.last_frame = now;
                self.next_frame = now;
                if !self.scene_valid || now >= self.next_static {
                    let first = !self.scene_valid;
                    self.render(first, 0.0);
                    // prochain rafraîchissement au changement de seconde (horloge)
                    let ms = unsafe { GetLocalTime() }.wMilliseconds as u64;
                    self.next_static = now + Duration::from_millis(1000 - ms.min(999) + 5);
                }
                wake = wake.min(self.next_static);
            }
            Visibility::Covered => {
                self.last_frame = now;
                self.next_frame = now;
                self.next_static = now;
                // contrôle moins fréquent quand tout est caché
                if self.paused || self.locked || self.display_off {
                    wake = now + Duration::from_millis(500);
                }
            }
        }
        wake
    }
}

// ------------------------------------------------------------------ attente précise et économe

struct Waiter {
    timer: HANDLE,
}

impl Waiter {
    fn new() -> Self {
        unsafe {
            let timer = CreateWaitableTimerExW(None, PCWSTR::null(), CREATE_WAITABLE_TIMER_HIGH_RESOLUTION, TIMER_ALL_ACCESS.0)
                .or_else(|_| CreateWaitableTimerExW(None, PCWSTR::null(), 0, TIMER_ALL_ACCESS.0))
                .unwrap_or_default();
            Self { timer }
        }
    }

    /// Dort jusqu'à `until` ou jusqu'à l'arrivée d'un message Windows.
    fn wait(&self, until: Instant) {
        let now = Instant::now();
        if until <= now {
            return;
        }
        let d = until - now;
        unsafe {
            if !self.timer.is_invalid() {
                let due: i64 = -((d.as_nanos() / 100) as i64).max(1);
                if SetWaitableTimer(self.timer, &due, 0, None, None, false).is_ok() {
                    MsgWaitForMultipleObjects(Some(&[self.timer]), false, INFINITE, QS_ALLINPUT);
                    return;
                }
            }
            MsgWaitForMultipleObjects(None, false, d.as_millis().max(1) as u32, QS_ALLINPUT);
        }
    }
}

#[allow(non_snake_case)]
unsafe fn ScreenToClientPt(h: HWND, p: &mut POINT) -> BOOL {
    windows::Win32::Graphics::Gdi::ScreenToClient(h, p)
}

// ------------------------------------------------------------------ main

fn main() {
    let windowed = std::env::args().any(|a| a == "--fenetre" || a == "--window");
    unsafe {
        // une seule instance
        let _mutex = CreateMutexW(None, true, w!("Local\\GivreNoelWallpaper"));
        if GetLastError() == ERROR_ALREADY_EXISTS {
            return;
        }
        let _ = SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
        let hinst = GetModuleHandleW(None).unwrap_or_default();

        let wc = WNDCLASSW {
            lpfnWndProc: Some(msg_proc),
            hInstance: hinst.into(),
            lpszClassName: w!("GivreMsg"),
            ..Default::default()
        };
        RegisterClassW(&wc);
        let wc2 = WNDCLASSW {
            lpfnWndProc: Some(wall_proc),
            hInstance: hinst.into(),
            lpszClassName: w!("GivreWall"),
            hbrBackground: HBRUSH::default(),
            hCursor: LoadCursorW(None, IDC_ARROW).unwrap_or_default(),
            ..Default::default()
        };
        RegisterClassW(&wc2);

        TASKBAR_CREATED.store(RegisterWindowMessageW(w!("TaskbarCreated")), Ordering::Relaxed);
        let msg_hwnd = match CreateWindowExW(WS_EX_TOOLWINDOW, w!("GivreMsg"), w!("Givre"), WS_OVERLAPPED, 0, 0, 0, 0, None, None, hinst, None) {
            Ok(h) => h,
            Err(e) => {
                log(&format!("Création de la fenêtre de messages impossible : {e:?}"));
                return;
            }
        };
        let _ = WTSRegisterSessionNotification(msg_hwnd, NOTIFY_FOR_THIS_SESSION);
        let _ = RegisterPowerSettingNotification(HANDLE(msg_hwnd.0), &GUID_CONSOLE_DISPLAY_STATE, DEVICE_NOTIFY_WINDOW_HANDLE);

        let icon = tray::make_icon();
        tray::add(msg_hwnd, icon, "Givre");

        let cfg = Config::load();
        log(&format!("Démarrage de Givre {} ({:?})", env!("CARGO_PKG_VERSION"), cfg));
        let now = Instant::now();
        let mut app = App {
            cfg,
            windowed,
            msg_hwnd,
            icon,
            wall: None,
            sys: sysinfo::SysInfo::new(),
            vis: Visibility::Free,
            paused: false,
            locked: false,
            display_off: false,
            anim_time: 8.0,
            last_frame: now,
            next_frame: now,
            next_vis: now,
            next_static: now,
            next_sys: now,
            next_msg: now + Duration::from_secs(25),
            rebuild_at: None,
            scene_valid: false,
            mouse_on: 0.0,
            msg_index: (GetLocalTime().day_seed() as usize) % 7,
            quit: false,
            last_mode: "",
        };
        app.rebuild();
        if app.wall.is_none() {
            let m = wide("Givre n'a pas pu démarrer le rendu Direct3D 11.\nDétails dans %APPDATA%\\Givre\\givre.log");
            MessageBoxW(None, PCWSTR(m.as_ptr()), w!("Givre"), MB_ICONWARNING);
        }

        let waiter = Waiter::new();
        let mut msg = MSG::default();
        'main: loop {
            while PeekMessageW(&mut msg, None, 0, 0, PM_REMOVE).as_bool() {
                if msg.message == WM_QUIT {
                    break 'main;
                }
                let _ = TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }
            let events: Vec<Event> = EVENTS.with(|q| std::mem::take(&mut *q.borrow_mut()));
            for e in events {
                app.handle(e);
            }
            if app.quit {
                break;
            }
            // fenêtre de test fermée
            if app.windowed || app.cfg.integration == "fenetre" {
                if let Some(w) = &app.wall {
                    if !IsWindow(w.hwnd).as_bool() || !IsWindowVisible(w.hwnd).as_bool() {
                        break;
                    }
                }
            }
            let wake = app.tick();
            waiter.wait(wake);
        }

        app.cfg.save();
        app.wall = None;
        tray::remove(msg_hwnd);
        let _ = DestroyIcon(icon);
        if !windowed {
            restore_wallpaper();
        }
        log("Arrêt de Givre");
    }
}

trait DayOfYear {
    fn day_seed(&self) -> u32;
}
impl DayOfYear for SYSTEMTIME {
    fn day_seed(&self) -> u32 {
        self.wMonth as u32 * 31 + self.wDay as u32
    }
}
