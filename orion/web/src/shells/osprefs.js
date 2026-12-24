// Préférences du poste Orion OS (stockées localement dans le navigateur du poste / du site).
import { useState, useEffect } from '../ui/kit.js';

const KEY = 'orion.os.prefs';
export const DEFAULT_PREFS = { wallpaper: 'seal', lockMin: 10, iconSize: 'md', hiddenIcons: [], sounds: true, clock24: true, tabDock: [], tabRecent: [], tabSize: 'md', tabDim: 0 };
const listeners = new Set();
let cache = null;

export function getPrefs() {
  if (!cache) {
    try { cache = { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { cache = { ...DEFAULT_PREFS }; }
  }
  return cache;
}
export function setPrefs(patch) {
  cache = { ...getPrefs(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* stockage indisponible */ }
  for (const l of listeners) l(cache);
}
export function usePrefs() {
  const [p, setP] = useState(getPrefs());
  useEffect(() => { listeners.add(setP); return () => listeners.delete(setP); }, []);
  return [p, setPrefs];
}

export const WALLPAPERS = {
  seal: { label: 'Sceau officiel', css: 'radial-gradient(1200px 700px at 50% 40%, #13243F 0%, var(--navy-950) 70%)' },
  night: { label: 'Nuit', css: 'linear-gradient(160deg, #05080F 0%, #0B1628 60%, #101A2E 100%)' },
  gold: { label: 'Or impérial', css: 'radial-gradient(900px 600px at 70% 20%, rgba(212,175,55,.22) 0%, transparent 60%), linear-gradient(160deg, #0B1628, #111C30)' },
  grid: { label: 'Grille tactique', css: 'linear-gradient(rgba(212,175,55,.06) 1px, transparent 1px) 0 0/40px 40px, linear-gradient(90deg, rgba(212,175,55,.06) 1px, transparent 1px) 0 0/40px 40px, #0A1322' },
  slate: { label: 'Ardoise', css: 'linear-gradient(180deg, #1E293B, #0F172A)' },
};

/** Petit bip d'interface (WebAudio), désactivable dans les paramètres. */
export function beep(freq = 880, ms = 120) {
  if (!getPrefs().sounds) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = beep.ctx || (beep.ctx = new C());
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.value = freq; g.gain.value = 0.06; o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + ms / 1000);
  } catch { /* audio indisponible */ }
}
