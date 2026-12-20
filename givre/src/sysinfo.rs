//! Infos système ultra légères (aucune dépendance, appels Win32 directs)

use windows::Win32::Foundation::FILETIME;
use windows::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
use windows::Win32::System::SystemInformation::{GetTickCount64, GlobalMemoryStatusEx, MEMORYSTATUSEX};
use windows::Win32::System::Threading::GetSystemTimes;

fn ft(f: FILETIME) -> u64 {
    ((f.dwHighDateTime as u64) << 32) | f.dwLowDateTime as u64
}

pub struct SysInfo {
    last_idle: u64,
    last_total: u64,
    pub cpu: f32,
    pub ram: f32,
    pub ram_used_gb: f32,
    pub ram_total_gb: f32,
    pub uptime_s: u64,
    /// Some(pourcentage, en charge) si une batterie est présente
    pub battery: Option<(u8, bool)>,
    pub on_battery: bool,
}

impl SysInfo {
    pub fn new() -> Self {
        let mut s = Self {
            last_idle: 0,
            last_total: 0,
            cpu: 0.0,
            ram: 0.0,
            ram_used_gb: 0.0,
            ram_total_gb: 0.0,
            uptime_s: 0,
            battery: None,
            on_battery: false,
        };
        s.update();
        s
    }

    pub fn update(&mut self) {
        unsafe {
            let (mut idle, mut kernel, mut user) = (FILETIME::default(), FILETIME::default(), FILETIME::default());
            if GetSystemTimes(Some(&mut idle), Some(&mut kernel), Some(&mut user)).is_ok() {
                let idle = ft(idle);
                let total = ft(kernel) + ft(user); // le temps noyau inclut l'inactivité
                let (di, dt) = (idle.wrapping_sub(self.last_idle), total.wrapping_sub(self.last_total));
                if self.last_total != 0 && dt > 0 {
                    let v = 1.0 - di as f32 / dt as f32;
                    // léger lissage pour éviter que la barre saute
                    self.cpu = self.cpu * 0.4 + v.clamp(0.0, 1.0) * 0.6;
                }
                self.last_idle = idle;
                self.last_total = total;
            }
            let mut m = MEMORYSTATUSEX { dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32, ..Default::default() };
            if GlobalMemoryStatusEx(&mut m).is_ok() {
                let total = m.ullTotalPhys as f64;
                let used = total - m.ullAvailPhys as f64;
                self.ram = (used / total.max(1.0)) as f32;
                self.ram_used_gb = (used / 1073741824.0) as f32;
                self.ram_total_gb = (total / 1073741824.0) as f32;
            }
            self.uptime_s = GetTickCount64() / 1000;
            let mut p = SYSTEM_POWER_STATUS::default();
            if GetSystemPowerStatus(&mut p).is_ok() {
                self.on_battery = p.ACLineStatus == 0;
                // BatteryFlag 128 = pas de batterie, 255 = inconnu
                self.battery = if p.BatteryFlag & 128 == 0 && p.BatteryFlag != 255 && p.BatteryLifePercent <= 100 {
                    Some((p.BatteryLifePercent, p.ACLineStatus == 1))
                } else {
                    None
                };
            }
        }
    }
}
