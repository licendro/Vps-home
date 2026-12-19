"""Sons des appareils, synthese "physique" (numpy) -> web/sounds/dev_*.ogg (libres de droits).
Principes : impacts = somme de modes amortis (frequences inharmoniques du metal / plastique / verre),
mecanismes = trains de clics + bruit filtre, moteurs = harmoniques modulees, grincements = stick-slip,
le tout passe dans une petite reverb de piece (reponse impulsionnelle synthetique).
Usage : python3 tools/make_device_sounds.py   (numpy + ffmpeg)"""
import numpy as np, os, subprocess, tempfile, wave

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'sounds')
rng = np.random.default_rng(7)


class Snd(np.ndarray):
    """tableau audio : l'addition de deux sons de longueurs differentes complete le plus court par du silence"""
    def _mix(self, o):
        if isinstance(o, np.ndarray) and o.ndim == 1 and len(o) != len(self):
            n = max(len(self), len(o))
            a = np.pad(np.asarray(self), (0, n - len(self))); b = np.pad(np.asarray(o), (0, n - len(o)))
            return (a + b).view(Snd)
        return np.add(np.asarray(self), np.asarray(o)).view(Snd)
    __add__ = __radd__ = _mix


def snd(fn):
    return lambda *a, **k: np.asarray(fn(*a, **k)).view(Snd)


def t_(d):
    return np.arange(int(d * SR)) / SR


@snd
def silence(d):
    return np.zeros(int(d * SR))


def place(buf, snd, at, gain=1.0):
    i = int(at * SR)
    end = min(len(buf), i + len(snd))
    buf[i:end] += snd[:end - i] * gain
    return buf


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x):
        s = (1 - a) * v + a * s; y[i] = s
    return y


def bandpass(x, f, q=2.0):
    """biquad passe-bande (RBJ)"""
    w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b0, b1, b2 = al, 0, -al
    a0, a1, a2 = 1 + al, -2 * np.cos(w), 1 - al
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(x):
        o = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1, y2, y1 = x1, v, y1, o; y[i] = o
    return y


def highpass(x, fc):
    return x - onepole_lp(x, fc)


@snd
def noise(d):
    return rng.standard_normal(int(d * SR))


@snd
def modal(freqs, decays, amps, d, jitter=0.0):
    """impact : modes amortis + petit transitoire de bruit"""
    t = t_(d); s = np.zeros_like(t)
    for f, dc, a in zip(freqs, decays, amps):
        f = f * (1 + rng.uniform(-jitter, jitter))
        s += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t * dc)
    click = noise(d) * np.exp(-t * 900) * 0.6
    return s + highpass(click, 1500)


@snd
def metal_hit(base, d=0.6, bright=1.0, damp=1.0):
    r = [1, 2.32, 4.25, 6.63, 9.38, 12.1]
    return modal([base * k for k in r], [x * damp for x in [9, 14, 20, 28, 36, 48]],
                 [1, .7 * bright, .45 * bright, .3 * bright, .18 * bright, .1 * bright], d, .02)


@snd
def thud(f=90, d=0.35, body=1.0):
    t = t_(d)
    s = np.sin(2 * np.pi * (f + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * body
    s += onepole_lp(noise(d), 400) * np.exp(-t * 25) * 2.5
    return s


@snd
def click(d=0.02, f=3500, sharp=1.0):
    t = t_(d)
    return bandpass(noise(d), f, 1.5) * np.exp(-t * 400 * sharp) * 3


@snd
def piezo(f, d, a=0.35):
    t = t_(d)
    sq = np.sign(np.sin(2 * np.pi * f * t))
    env = np.minimum(1, t * 400) * np.minimum(1, (d - t) * 300)
    return bandpass(sq, f, 3) * env * a * 3


@snd
def motor(d, f0=110, wobble=6, start=0.08, stop=0.12, a=0.3):
    t = t_(d)
    ramp = np.minimum(1, t / start) * np.minimum(1, (d - t) / stop)
    f = f0 * (0.6 + 0.4 * ramp) * (1 + 0.02 * np.sin(2 * np.pi * wobble * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k ** 1.2 for k in range(1, 9))
    gear = bandpass(noise(d), 2200, 4) * (0.5 + 0.5 * np.sin(ph * 6) ** 2) * 0.6
    return (s * 0.5 + gear) * ramp * a


@snd
def creak(d, f0=180, f1=260, rough=0.6, a=0.4):
    """grincement de charniere : stick-slip (impulsions quasi periodiques) filtre par des resonances"""
    t = t_(d); s = np.zeros_like(t)
    f = f0 + (f1 - f0) * (t / d) + 30 * np.sin(2 * np.pi * 1.3 * t)
    ph = np.cumsum(f) / SR
    idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    for i in idx:
        s[i] += 1 + rough * rng.standard_normal()
    out = bandpass(s, 900, 6) + bandpass(s, 1800, 8) * .6 + bandpass(s, 3100, 10) * .3
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** .6
    return out * env * a * 4


@snd
def ratchet(d, n0=8, n1=30, a=0.5, f=4200):
    """volant / cliquet : clics qui accelerent puis ralentissent"""
    buf = silence(d + .05); tt = 0.0
    while tt < d:
        x = tt / d
        rate = n0 + (n1 - n0) * np.sin(np.pi * x)
        place(buf, click(0.03, f * rng.uniform(.85, 1.15)) + metal_hit(1700, .05, .5, 3) * .15, tt, a * rng.uniform(.7, 1))
        tt += 1 / rate
    return buf


def room(x, size=0.35, mix=0.18):
    """reverb : bruit decroissant (IR synthetique) -> convolution FFT"""
    d = size * 1.6; t = t_(d)
    ir = rng.standard_normal(len(t)) * np.exp(-t * 6.9 / size)
    ir = onepole_lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    n = len(x) + len(ir)
    wet = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:n]
    y = np.concatenate([x, np.zeros(len(ir))]) * (1 - mix) + wet * mix
    return y


def save(name, x, rev=(0.35, 0.18), peak=0.85):
    if rev:
        x = room(x, *rev)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    nz = np.where(np.abs(x) > 1e-3)[0]
    x = x[:nz[-1] + int(0.02 * SR)] if len(nz) else x
    fade = min(len(x), int(0.01 * SR)); x[-fade:] *= np.linspace(1, 0, fade)
    tmp = tempfile.mktemp(suffix='.wav')
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'libvorbis', '-q:a', '5',
                    os.path.join(OUT, f'dev_{name}.ogg')], check=True)
    os.remove(tmp)
    print(f'dev_{name}.ogg  {len(x) / SR:.2f}s')


# ---------------------------------------------------------------- touches / bips
k = silence(0.22)
place(k, click(0.02, 3800) + metal_hit(2900, .06, .6, 4) * .25, 0)        # enfoncement
place(k, piezo(2730, 0.07, .25), 0.004)                                   # bip piezo du digicode
place(k, click(0.02, 3000) * .6, 0.095)                                   # remontee
save('key', k, (0.2, 0.08))
ok = silence(0.5); place(ok, piezo(2400, .09), 0); place(ok, piezo(3200, .16), .12)
save('ok', ok, (0.25, 0.1))
er = silence(0.7)
for i in range(3):
    place(er, piezo(620, .12, .4), i * .17)
save('err', er, (0.25, 0.1))

# ---------------------------------------------------------------- coffre
b = silence(1.1)
place(b, motor(0.42, 140, a=.5), 0)                                        # servomoteur de la serrure
for i, at in enumerate((0.38, 0.45, 0.52)):                                # trois pennes qui rentrent
    place(b, metal_hit(310 + i * 23, .5, .8) * .5 + thud(70, .3) * .6, at)
save('safe_unlock', b, (0.3, 0.15))
save('safe_wheel', ratchet(0.9, 10, 34, .6) + np.pad(metal_hit(520, .9, .4, .5) * .05, (0, int(.05 * SR))), (0.3, 0.12))
o = silence(2.0)
place(o, creak(1.5, 150, 230, .5, .35), 0.05)
place(o, onepole_lp(noise(1.6), 180) * np.exp(-t_(1.6) * 1.5) * .25, 0)    # inertie de la porte lourde
save('safe_open', o, (0.4, 0.2))
c = silence(1.9)
place(c, creak(1.2, 230, 160, .5, .3), 0)
place(c, thud(55, .6, 1.4) + metal_hit(180, 1.0, .9, .6) * .9, 1.25)        # porte blindee qui claque
place(c, click(.03, 2500) * .8, 1.45)
save('safe_close', c, (0.45, 0.22))

# ---------------------------------------------------------------- distributeur
save('vend_motor', motor(0.75, 95, wobble=9, a=.6) + np.pad(ratchet(0.6, 12, 14, .08, 2600), (0, int(.2 * SR))), (0.4, 0.2))
can = silence(1.3)
alu = lambda g: metal_hit(rng.uniform(820, 900), .35, 1.3, 2.2) * g          # canette alu (creuse, aigue)
place(can, alu(1.0) + thud(130, .2, .5), 0.0)
place(can, alu(.55), 0.16); place(can, alu(.3), 0.25); place(can, alu(.15), 0.31)
place(can, onepole_lp(noise(.35), 1400) * np.exp(-t_(.35) * 9) * .25, .33)  # roule dans le bac
save('can_drop', can, (0.5, 0.25))
f = silence(0.6)
place(f, click(.03, 1800, .7) * .6, 0); place(f, thud(160, .25, .5) * .7 + modal([620, 1490, 2600], [40, 55, 70], [1, .5, .3], .2) * .3, .18)
save('flap', f, (0.3, 0.15))
al = t_(6.0)
siren = np.sign(np.sin(2 * np.pi * (900 + 500 * (np.sin(2 * np.pi * 1.6 * al) > 0)) * al))
save('alarm', bandpass(siren, 1100, 1.2) * .6 + siren * .15, (0.6, 0.25))
force = silence(0.5); place(force, metal_hit(240, .45, 1.1, .8) + thud(85, .3), 0)
save('force_hit', force, (0.45, 0.2))

# ---------------------------------------------------------------- armoire
u = silence(0.6)
place(u, piezo(2600, .08, .3), 0)
place(u, thud(120, .15, .6) + click(.02, 2200), .1)                         # gache electromagnetique
place(u, metal_hit(900, .3, .6, 1.5) * .3, .1)
save('rack_unlock', u, (0.3, 0.12))
ro = silence(1.6)
place(ro, click(.03, 2000) * .7, 0)
place(ro, creak(1.0, 300, 420, .3, .12), .05)
place(ro, modal([2850, 4120, 6300, 7900], [18, 22, 30, 40], [1, .6, .4, .2], .7) * .12, .08)   # vitre qui vibre
save('rack_open', ro, (0.4, 0.2))
rc = silence(1.4)
place(rc, creak(.8, 420, 300, .3, .1), 0)
place(rc, metal_hit(430, .6, 1, 1) * .6 + thud(95, .3) * .6, .82)
place(rc, modal([2850, 4120, 6300], [12, 16, 22], [1, .6, .4], .9) * .25, .82)
place(rc, click(.02, 2600), .9)
save('rack_close', rc, (0.4, 0.2))
wt = silence(0.8)
place(wt, onepole_lp(noise(.25), 900) * np.sin(np.pi * np.clip(t_(.25) / .25, 0, 1)) * .3, 0)   # glisse hors de la mousse
place(wt, metal_hit(1350, .2, .7, 2.5) * .35 + click(.02, 2800) * .6, .22)                      # pince qui relache
place(wt, click(.04, 1600, .5) * .5 + metal_hit(760, .3, .8, 2) * .3, .42)                       # prise en main
save('weapon_take', wt, (0.3, 0.12))
wp = silence(0.7)
place(wp, thud(140, .2, .4) + onepole_lp(noise(.12), 700) * .3, 0)
place(wp, metal_hit(1250, .25, .7, 2.5) * .4 + click(.02, 3000) * .8, .16)                      # pince qui verrouille
save('weapon_place', wp, (0.3, 0.12))
sc = silence(0.9)
for i in range(6):
    place(sc, piezo(1800 + i * 180, .05, .18), i * .08)
place(sc, piezo(3000, .2, .3), .55)
save('scan', sc, (0.25, 0.1))
