//! Widgets givrés : disposition, ressources Direct2D/DirectWrite et dessin du texte.
//! Le verre, la neige accumulée et les stalactites sont dessinés par le shader (composite.hlsli) ;
//! ici on ne dessine que le contenu (texte, barres, calendrier).

use windows::core::{w, PCWSTR};
use windows::Win32::Foundation::SYSTEMTIME;
use windows::Win32::Graphics::Direct2D::Common::*;
use windows::Win32::Graphics::Direct2D::*;
use windows::Win32::Graphics::DirectWrite::*;

use crate::desktop::Monitor;
use crate::sysinfo::SysInfo;

// ------------------------------------------------------------------ disposition

const PANEL_W: f32 = 380.0;
const HEIGHTS: [f32; 4] = [205.0, 252.0, 182.0, 100.0];
const GAP: f32 = 34.0;
const MARGIN: f32 = 48.0;
const TOP: f32 = 70.0;
pub const RADIUS: f32 = 22.0;

#[derive(Clone, Debug, Default)]
pub struct Layout {
    pub scale: f32,
    /// x, y, largeur, hauteur en pixels écran (relatifs à l'écran principal)
    pub panels: Vec<[f32; 4]>,
}

pub fn compute_layout(mon: &Monitor, left: bool, enabled: bool) -> Layout {
    let work_top = (mon.work.top - mon.rect.top) as f32;
    let work_bottom = (mon.work.bottom - mon.rect.top) as f32;
    let work_left = (mon.work.left - mon.rect.left) as f32;
    let work_right = (mon.work.right - mon.rect.left) as f32;
    let avail = work_bottom - work_top;
    let need = TOP + HEIGHTS.iter().sum::<f32>() + GAP * 3.0 + 40.0;
    let mut s = mon.scale.min(avail / need);
    s = s.min(mon.width() as f32 * 0.32 / (PANEL_W + MARGIN));
    let s = s.max(0.5);
    if !enabled {
        return Layout { scale: s, panels: vec![] };
    }
    let x = if left { work_left + MARGIN * s } else { work_right - (MARGIN + PANEL_W) * s };
    let mut y = work_top + TOP * s;
    let mut panels = Vec::new();
    for h in HEIGHTS {
        panels.push([x, y, PANEL_W * s, h * s]);
        y += (h + GAP) * s;
    }
    Layout { scale: s, panels }
}

// ------------------------------------------------------------------ ressources

pub struct UiRes {
    dwrite: IDWriteFactory,
    brush: ID2D1SolidColorBrush,
    bar: ID2D1LinearGradientBrush,
    big: IDWriteTextFormat,
    sec: IDWriteTextFormat,
    date: IDWriteTextFormat,
    accent: IDWriteTextFormat,
    title: IDWriteTextFormat,
    head_c: IDWriteTextFormat,
    day_c: IDWriteTextFormat,
    dayb_c: IDWriteTextFormat,
    label: IDWriteTextFormat,
    value_r: IDWriteTextFormat,
    msg_c: IDWriteTextFormat,
    msg2_c: IDWriteTextFormat,
}

fn rgba(r: f32, g: f32, b: f32, a: f32) -> D2D1_COLOR_F {
    D2D1_COLOR_F { r, g, b, a }
}

fn rect(x: f32, y: f32, w: f32, h: f32) -> D2D_RECT_F {
    D2D_RECT_F { left: x, top: y, right: x + w, bottom: y + h }
}

fn fmt(
    dw: &IDWriteFactory,
    family: PCWSTR,
    weight: DWRITE_FONT_WEIGHT,
    style: DWRITE_FONT_STYLE,
    size: f32,
    align: DWRITE_TEXT_ALIGNMENT,
) -> windows::core::Result<IDWriteTextFormat> {
    unsafe {
        let f = dw.CreateTextFormat(family, None, weight, style, DWRITE_FONT_STRETCH_NORMAL, size, w!("fr-fr"))?;
        f.SetTextAlignment(align)?;
        f.SetWordWrapping(DWRITE_WORD_WRAPPING_NO_WRAP)?;
        Ok(f)
    }
}

impl UiRes {
    pub fn new(rt: &ID2D1RenderTarget, dw: &IDWriteFactory, s: f32) -> windows::core::Result<Self> {
        let disp = w!("Segoe UI Variable Display");
        let text = w!("Segoe UI Variable Text");
        let n = DWRITE_FONT_STYLE_NORMAL;
        let l = DWRITE_TEXT_ALIGNMENT_LEADING;
        let c = DWRITE_TEXT_ALIGNMENT_CENTER;
        let r = DWRITE_TEXT_ALIGNMENT_TRAILING;
        unsafe {
            let brush = rt.CreateSolidColorBrush(&rgba(1.0, 1.0, 1.0, 1.0), None)?;
            let stops = [
                D2D1_GRADIENT_STOP { position: 0.0, color: rgba(0.50, 0.78, 1.0, 1.0) },
                D2D1_GRADIENT_STOP { position: 1.0, color: rgba(1.0, 1.0, 1.0, 1.0) },
            ];
            let coll = rt.CreateGradientStopCollection(&stops, D2D1_GAMMA_2_2, D2D1_EXTEND_MODE_CLAMP)?;
            let bar = rt.CreateLinearGradientBrush(
                &D2D1_LINEAR_GRADIENT_BRUSH_PROPERTIES { startPoint: D2D_POINT_2F { x: 0.0, y: 0.0 }, endPoint: D2D_POINT_2F { x: 100.0, y: 0.0 } },
                None,
                &coll,
            )?;
            Ok(Self {
                dwrite: dw.clone(),
                brush,
                bar,
                big: fmt(dw, disp, DWRITE_FONT_WEIGHT_EXTRA_LIGHT, n, 92.0 * s, l)?,
                sec: fmt(dw, disp, DWRITE_FONT_WEIGHT_LIGHT, n, 30.0 * s, l)?,
                date: fmt(dw, text, DWRITE_FONT_WEIGHT_NORMAL, n, 22.0 * s, l)?,
                accent: fmt(dw, text, DWRITE_FONT_WEIGHT_SEMI_BOLD, n, 19.0 * s, l)?,
                title: fmt(dw, disp, DWRITE_FONT_WEIGHT_SEMI_BOLD, n, 22.0 * s, l)?,
                head_c: fmt(dw, text, DWRITE_FONT_WEIGHT_SEMI_BOLD, n, 14.0 * s, c)?,
                day_c: fmt(dw, text, DWRITE_FONT_WEIGHT_NORMAL, n, 15.0 * s, c)?,
                dayb_c: fmt(dw, text, DWRITE_FONT_WEIGHT_BOLD, n, 15.0 * s, c)?,
                label: fmt(dw, text, DWRITE_FONT_WEIGHT_NORMAL, n, 14.0 * s, l)?,
                value_r: fmt(dw, text, DWRITE_FONT_WEIGHT_SEMI_BOLD, n, 14.0 * s, r)?,
                msg_c: fmt(dw, text, DWRITE_FONT_WEIGHT_NORMAL, DWRITE_FONT_STYLE_ITALIC, 17.0 * s, c)?,
                msg2_c: fmt(dw, text, DWRITE_FONT_WEIGHT_SEMI_BOLD, n, 15.0 * s, c)?,
            })
        }
    }

    fn text_width(&self, s: &str, f: &IDWriteTextFormat) -> f32 {
        let wide: Vec<u16> = s.encode_utf16().collect();
        unsafe {
            if let Ok(layout) = self.dwrite.CreateTextLayout(&wide, f, 4000.0, 1000.0) {
                let mut m = DWRITE_TEXT_METRICS::default();
                if layout.GetMetrics(&mut m).is_ok() {
                    return m.widthIncludingTrailingWhitespace;
                }
            }
        }
        s.chars().count() as f32 * 40.0
    }
}

// ------------------------------------------------------------------ dates

const JOURS: [&str; 7] = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS: [&str; 12] = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/// Nombre de jours depuis le 1er janvier 1970 (algorithme de H. Hinnant)
fn days_from_civil(y: i64, m: i64, d: i64) -> i64 {
    let y = if m <= 2 { y - 1 } else { y };
    let era = if y >= 0 { y } else { y - 399 } / 400;
    let yoe = y - era * 400;
    let mp = (m + 9) % 12;
    let doy = (153 * mp + 2) / 5 + d - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146097 + doe - 719468
}

/// 0 = lundi … 6 = dimanche
fn weekday_mon0(y: i64, m: i64, d: i64) -> i64 {
    (days_from_civil(y, m, d) + 3).rem_euclid(7)
}

fn days_in_month(y: i64, m: i64) -> i64 {
    days_from_civil(if m == 12 { y + 1 } else { y }, if m == 12 { 1 } else { m + 1 }, 1) - days_from_civil(y, m, 1)
}

fn plural(n: i64, one: &str, many: &str) -> String {
    format!("{n} {}", if n > 1 { many } else { one })
}

/// Ligne festive du widget horloge (compte à rebours, vœux…)
pub fn festive_line(t: &SYSTEMTIME) -> String {
    let (y, m, d) = (t.wYear as i64, t.wMonth as i64, t.wDay as i64);
    let (h, mi) = (t.wHour as i64, t.wMinute as i64);
    let now = days_from_civil(y, m, d) * 1440 + h * 60 + mi;
    let fmt_left = |mins: i64| -> String {
        let (j, hh, mm) = (mins / 1440, (mins % 1440) / 60, mins % 60);
        if j >= 2 {
            format!("{j} j {hh} h")
        } else if j == 1 {
            format!("1 j {hh} h {mm} min")
        } else if hh > 0 {
            format!("{hh} h {mm} min")
        } else {
            plural(mm.max(1), "minute", "minutes")
        }
    };
    if m == 12 && d == 24 && h >= 18 {
        return "🎄  C'est ce soir ! Joyeux réveillon".into();
    }
    if m == 12 && d == 25 {
        return "🎄  Joyeux Noël !".into();
    }
    if m == 12 && d == 31 && h >= 20 {
        let left = days_from_civil(y + 1, 1, 1) * 1440 - now;
        return format!("🥂  Bonne année dans {}", fmt_left(left));
    }
    if m == 1 && d == 1 {
        return format!("🎆  Bonne année {y} !");
    }
    if m == 12 && d > 25 {
        let left = days_from_civil(y + 1, 1, 1) * 1440 - now;
        return format!("🥂  Nouvel an dans {}", fmt_left(left));
    }
    let mut xmas = days_from_civil(y, 12, 25) * 1440;
    if now >= xmas {
        xmas = days_from_civil(y + 1, 12, 25) * 1440;
    }
    format!("❄  Noël dans {}", fmt_left(xmas - now))
}

fn uptime_text(s: u64) -> String {
    let (j, h, m) = (s / 86400, (s % 86400) / 3600, (s % 3600) / 60);
    if j > 0 {
        format!("Allumé depuis {j} j {h} h")
    } else {
        format!("Allumé depuis {h} h {m:02} min")
    }
}

fn capitalize(s: &str) -> String {
    let mut c = s.chars();
    match c.next() {
        Some(f) => f.to_uppercase().collect::<String>() + c.as_str(),
        None => String::new(),
    }
}

// ------------------------------------------------------------------ dessin

pub struct WidgetData<'a> {
    pub now: SYSTEMTIME,
    pub sys: &'a SysInfo,
    pub message: &'a str,
}

struct Painter<'a> {
    rt: &'a ID2D1RenderTarget,
    ui: &'a UiRes,
    s: f32,
}

impl Painter<'_> {
    fn text(&self, txt: &str, f: &IDWriteTextFormat, x: f32, y: f32, w: f32, h: f32, c: D2D1_COLOR_F) {
        let wide: Vec<u16> = txt.encode_utf16().collect();
        unsafe {
            self.ui.brush.SetColor(&rgba(0.0, 0.04, 0.12, 0.50 * c.a));
            self.rt.DrawText(&wide, f, &rect(x + 1.2 * self.s, y + 1.8 * self.s, w, h), &self.ui.brush, D2D1_DRAW_TEXT_OPTIONS_NONE, DWRITE_MEASURING_MODE_NATURAL);
            self.ui.brush.SetColor(&c);
            self.rt.DrawText(&wide, f, &rect(x, y, w, h), &self.ui.brush, D2D1_DRAW_TEXT_OPTIONS_ENABLE_COLOR_FONT, DWRITE_MEASURING_MODE_NATURAL);
        }
    }
    fn circle(&self, cx: f32, cy: f32, r: f32, fill: D2D1_COLOR_F, stroke: Option<D2D1_COLOR_F>) {
        let e = D2D1_ELLIPSE { point: D2D_POINT_2F { x: cx, y: cy }, radiusX: r, radiusY: r };
        unsafe {
            self.ui.brush.SetColor(&fill);
            self.rt.FillEllipse(&e, &self.ui.brush);
            if let Some(sc) = stroke {
                self.ui.brush.SetColor(&sc);
                self.rt.DrawEllipse(&e, &self.ui.brush, 1.5 * self.s, None);
            }
        }
    }
    fn bar(&self, x: f32, y: f32, w: f32, h: f32, v: f32) {
        let s = self.s;
        unsafe {
            self.ui.brush.SetColor(&rgba(1.0, 1.0, 1.0, 0.12));
            self.rt.FillRoundedRectangle(&D2D1_ROUNDED_RECT { rect: rect(x, y, w, h), radiusX: h / 2.0, radiusY: h / 2.0 }, &self.ui.brush);
            let fw = (w * v.clamp(0.0, 1.0)).max(h);
            self.ui.bar.SetStartPoint(D2D_POINT_2F { x: x, y: y });
            self.ui.bar.SetEndPoint(D2D_POINT_2F { x: x + w, y: y });
            self.rt.FillRoundedRectangle(&D2D1_ROUNDED_RECT { rect: rect(x, y, fw, h), radiusX: h / 2.0, radiusY: h / 2.0 }, &self.ui.bar);
            // petit éclat glacé au bout de la barre
            self.ui.brush.SetColor(&rgba(1.0, 1.0, 1.0, 0.35));
            let e = D2D1_ELLIPSE { point: D2D_POINT_2F { x: x + fw - h / 2.0, y: y + h / 2.0 }, radiusX: h * 0.9 + s, radiusY: h * 0.9 + s };
            self.rt.FillEllipse(&e, &self.ui.brush);
        }
    }
}

pub fn draw(rt: &ID2D1RenderTarget, ui: &UiRes, layout: &Layout, d: &WidgetData) {
    if layout.panels.len() < 4 {
        return;
    }
    let s = layout.scale;
    let p = Painter { rt, ui, s };
    let white = rgba(1.0, 1.0, 1.0, 1.0);
    let soft = rgba(0.88, 0.93, 1.0, 0.95);
    let gold = rgba(1.0, 0.85, 0.54, 1.0);
    let ice = rgba(0.67, 0.78, 1.0, 0.85);
    let t = &d.now;

    // ---- horloge
    let [x, y, w, _h] = layout.panels[0];
    let hm = format!("{:02}:{:02}", t.wHour, t.wMinute);
    p.text(&hm, &ui.big, x + 26.0 * s, y + 8.0 * s, w, 120.0 * s, white);
    let tw = ui.text_width(&hm, &ui.big);
    p.text(&format!("{:02}", t.wSecond), &ui.sec, x + 32.0 * s + tw, y + 66.0 * s, 80.0 * s, 40.0 * s, rgba(0.78, 0.88, 1.0, 0.8));
    let date = format!("{} {} {}", JOURS[t.wDayOfWeek as usize % 7], t.wDay, MOIS[(t.wMonth as usize + 11) % 12]);
    p.text(&date, &ui.date, x + 28.0 * s, y + 118.0 * s, w - 40.0 * s, 32.0 * s, soft);
    p.text(&festive_line(t), &ui.accent, x + 28.0 * s, y + 155.0 * s, w - 40.0 * s, 30.0 * s, gold);

    // ---- calendrier
    let [x, y, w, _h] = layout.panels[1];
    let (yy, mm) = (t.wYear as i64, t.wMonth as i64);
    p.text(&format!("{} {}", capitalize(MOIS[(mm as usize + 11) % 12]), yy), &ui.title, x + 26.0 * s, y + 16.0 * s, w, 32.0 * s, white);
    let cw = (w - 44.0 * s) / 7.0;
    for (i, j) in ["L", "M", "M", "J", "V", "S", "D"].iter().enumerate() {
        p.text(j, &ui.head_c, x + 22.0 * s + cw * i as f32, y + 56.0 * s, cw, 20.0 * s, ice);
    }
    let first = weekday_mon0(yy, mm, 1);
    let dim = days_in_month(yy, mm);
    let row_h = 29.0 * s;
    for day in 1..=dim {
        let k = first + day - 1;
        let (col, row) = ((k % 7) as f32, (k / 7) as f32);
        let cx = x + 22.0 * s + cw * col;
        let cy = y + 82.0 * s + row * row_h;
        let today = day == t.wDay as i64;
        let noel = mm == 12 && day == 25;
        if noel {
            p.circle(cx + cw / 2.0, cy + 10.0 * s, 12.5 * s, rgba(0.80, 0.12, 0.18, 0.70), Some(rgba(1.0, 0.85, 0.55, 0.8)));
        }
        if today {
            p.circle(cx + cw / 2.0, cy + 10.0 * s, 13.0 * s, rgba(0.55, 0.78, 1.0, 0.30), Some(rgba(0.85, 0.95, 1.0, 0.95)));
        }
        let (f, c) = if noel {
            (&ui.dayb_c, rgba(1.0, 0.92, 0.65, 1.0))
        } else if today {
            (&ui.dayb_c, white)
        } else if col >= 5.0 {
            (&ui.day_c, rgba(0.75, 0.85, 1.0, 0.85))
        } else {
            (&ui.day_c, rgba(0.92, 0.95, 1.0, 0.92))
        };
        p.text(&day.to_string(), f, cx, cy, cw, 22.0 * s, c);
    }

    // ---- système
    let [x, y, w, _h] = layout.panels[2];
    let sys = d.sys;
    p.text("Système", &ui.title, x + 26.0 * s, y + 14.0 * s, w, 30.0 * s, white);
    let rows = [
        ("Processeur".to_string(), format!("{:.0} %", sys.cpu * 100.0), sys.cpu),
        (format!("Mémoire  ·  {:.1} / {:.0} Go", sys.ram_used_gb, sys.ram_total_gb).replace('.', ","), format!("{:.0} %", sys.ram * 100.0), sys.ram),
    ];
    for (i, (name, val, v)) in rows.iter().enumerate() {
        let by = y + 52.0 * s + i as f32 * 44.0 * s;
        p.text(name, &ui.label, x + 26.0 * s, by, w - 100.0 * s, 20.0 * s, rgba(0.82, 0.89, 1.0, 0.9));
        p.text(val, &ui.value_r, x + 26.0 * s, by, w - 52.0 * s, 20.0 * s, white);
        p.bar(x + 26.0 * s, by + 23.0 * s, w - 52.0 * s, 8.0 * s, *v);
    }
    let mut foot = uptime_text(sys.uptime_s);
    if let Some((pct, charging)) = sys.battery {
        foot = format!("{foot}   ·   {} {pct} %", if charging { "⚡" } else { "🔋" });
    }
    p.text(&foot, &ui.label, x + 26.0 * s, y + 144.0 * s, w - 40.0 * s, 20.0 * s, rgba(0.75, 0.84, 1.0, 0.8));

    // ---- message
    let [x, y, w, _h] = layout.panels[3];
    let (l1, l2) = d.message.split_once('|').unwrap_or((d.message, ""));
    p.text(&format!("« {} »", l1.trim()), &ui.msg_c, x, y + 24.0 * s, w, 26.0 * s, rgba(0.94, 0.96, 1.0, 0.95));
    p.text(l2.trim(), &ui.msg2_c, x, y + 55.0 * s, w, 24.0 * s, gold);
}
