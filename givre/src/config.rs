//! Configuration : %APPDATA%\Givre\config.ini (clé=valeur, commentaires avec #)

use std::path::PathBuf;

#[derive(Clone, Debug)]
pub struct Config {
    /// Images par seconde quand le bureau est visible (15..=144)
    pub fps: u32,
    /// Résolution de la scène 3D par rapport à l'écran (0.4..=1.0)
    pub qualite: f32,
    pub widgets: bool,
    /// "droite" ou "gauche"
    pub cote_widgets: String,
    /// Lumière + neige qui s'écarte autour de la souris
    pub souris: bool,
    /// Givre dans les coins de l'écran
    pub givre_bords: bool,
    /// Traîneau du Père Noël
    pub traineau: bool,
    /// Moins d'images par seconde sur batterie
    pub eco_batterie: bool,
    /// Classes de fenêtres à ignorer pour la détection (séparées par des virgules)
    pub ignorer: Vec<String>,
    /// Phrases du widget "message" (séparées par |)
    pub messages: Vec<String>,
    /// Intégration au bureau : auto | progman | independante | fenetre
    pub integration: String,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            fps: 30,
            qualite: 0.75,
            widgets: true,
            cote_widgets: "droite".into(),
            souris: true,
            givre_bords: true,
            traineau: true,
            eco_batterie: true,
            ignorer: vec![],
            messages: default_messages(),
            integration: "auto".into(),
        }
    }
}

fn default_messages() -> Vec<String> {
    [
        "Il neige sur ton bureau…|Ho ho ho ! 🎅",
        "Un chocolat chaud ?|Pause méritée ☕",
        "Les lutins compilent en Rust|Zéro gaspillage de RAM 🦀",
        "Regarde bien la lune…|Le traîneau passe parfois 🦌",
        "Bouge la souris|La neige s'écarte ❄",
        "Les cadeaux sont prêts|Plus que quelques dodos 🎁",
        "Douce nuit, sainte nuit|✨ Joyeuses fêtes ✨",
    ]
    .iter()
    .map(|s| s.to_string())
    .collect()
}

pub fn dir() -> PathBuf {
    let base = std::env::var_os("APPDATA").map(PathBuf::from).unwrap_or_else(|| PathBuf::from("."));
    base.join("Givre")
}

pub fn path() -> PathBuf {
    dir().join("config.ini")
}

fn parse_bool(v: &str) -> Option<bool> {
    match v.trim().to_lowercase().as_str() {
        "1" | "oui" | "true" | "on" | "vrai" => Some(true),
        "0" | "non" | "false" | "off" | "faux" => Some(false),
        _ => None,
    }
}

impl Config {
    pub fn load() -> Self {
        let mut c = Config::default();
        let Ok(text) = std::fs::read_to_string(path()) else {
            c.save();
            return c;
        };
        for line in text.lines() {
            let line = line.trim();
            if line.is_empty() || line.starts_with('#') || line.starts_with(';') {
                continue;
            }
            let Some((k, v)) = line.split_once('=') else { continue };
            let (k, v) = (k.trim().to_lowercase(), v.trim());
            match k.as_str() {
                "fps" => if let Ok(x) = v.parse::<u32>() { c.fps = x.clamp(10, 240) },
                "qualite" | "qualité" => if let Ok(x) = v.replace(',', ".").parse::<f32>() { c.qualite = x.clamp(0.3, 1.0) },
                "widgets" => if let Some(b) = parse_bool(v) { c.widgets = b },
                "cote_widgets" | "côté_widgets" => c.cote_widgets = v.to_lowercase(),
                "souris" => if let Some(b) = parse_bool(v) { c.souris = b },
                "givre_bords" => if let Some(b) = parse_bool(v) { c.givre_bords = b },
                "traineau" | "traîneau" => if let Some(b) = parse_bool(v) { c.traineau = b },
                "eco_batterie" => if let Some(b) = parse_bool(v) { c.eco_batterie = b },
                "ignorer" => c.ignorer = v.split(',').map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect(),
                "messages" => {
                    let m: Vec<String> = v.split(";;").map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect();
                    if !m.is_empty() { c.messages = m; }
                }
                "integration" => c.integration = v.to_lowercase(),
                _ => {}
            }
        }
        c
    }

    pub fn save(&self) {
        let b = |x: bool| if x { "1" } else { "0" };
        let text = format!(
"# Givre — configuration (modifiable à la main, puis menu « Recharger la config »)
#
# Images par seconde quand le bureau est visible (30 = très léger, 60 = très fluide)
fps={}
# Résolution de la scène par rapport à l'écran : 0.5 = économie, 0.75 = équilibré, 1.0 = net
qualite={:.2}
# Widgets givrés (horloge, calendrier, système, message) : 1 ou 0
widgets={}
# Côté des widgets : droite ou gauche
cote_widgets={}
# Lumière et neige qui s'écarte autour de la souris
souris={}
# Givre dans les coins de l'écran
givre_bords={}
# Traîneau du Père Noël qui passe devant la lune
traineau={}
# Moins d'images par seconde quand le PC portable est sur batterie
eco_batterie={}
# Classes de fenêtres à ignorer pour la mise en pause (ex : overlays), séparées par des virgules
ignorer={}
# Messages du dernier widget : « ligne 1|ligne 2 », séparés par ;;
messages={}
# Intégration au bureau (à changer seulement si le fond n'apparaît pas) :
#   auto = derrière les icônes (recommandé) | progman = autre méthode derrière les icônes
#   independante = fenêtre tout en bas sans les icônes | fenetre = fenêtre normale (test)
integration={}
",
            self.fps,
            self.qualite,
            b(self.widgets),
            self.cote_widgets,
            b(self.souris),
            b(self.givre_bords),
            b(self.traineau),
            b(self.eco_batterie),
            self.ignorer.join(","),
            self.messages.join(" ;; "),
            self.integration,
        );
        let _ = std::fs::create_dir_all(dir());
        let _ = std::fs::write(path(), text);
    }
}
