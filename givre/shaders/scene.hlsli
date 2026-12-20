// =====================================================================
//  Givre — scène de Noël procédurale (nuit enneigée)
//  Écrit dans un sous-ensemble commun HLSL / GLSL :
//   - côté Windows : compilé en HLSL (ps_5_0) par D3DCompile
//   - côté aperçu  : traduit en GLSL ES 3.0 par des #define (preview/)
//  Conventions : float2/float3, lerp, frac, saturate, F2()/F3(), LOOP.
//  Coordonnées : p.x dans [0, aspect], p.y dans [0,1] (bas -> haut).
// =====================================================================

// ---------------------------------------------------------------- relief
// chaîne de montagnes = maximum de pics triangulaires + détail
// renvoie (hauteur, face éclairée par la lune 0..1)
float2 mountainRange(float x, float cw, float base, float amp, float seed, float moonX) {
    float id0 = floor(x / cw);
    float best = -1.0; float lt = 0.0;
    LOOP for (int k = -2; k <= 2; k++) {
        float cid = id0 + float(k);
        float r = hash11(cid * 5.13 + seed);
        float xi = (cid + 0.5 + (hash11(cid * 2.71 + seed) - 0.5) * 0.8) * cw;
        float hi = base + amp * (0.35 + 0.65 * r);
        float dx = x - xi;
        float sl = lerp(1.1, 2.0, hash11(cid * 9.7 + seed)) * (dx > 0.0 ? 1.0 : 1.25);
        float hh = hi - abs(dx) * sl;
        if (hh > best) {
            best = hh;
            lt = smoothstep(-0.004, 0.004, dx * sign(moonX - xi + 1e-4));
        }
    }
    best += 0.010 * (fbm1(x * 28.0 + seed) - 0.5) + 0.004 * (noise1(x * 140.0) - 0.5);
    return float2(best, lt);
}

float3 mountainColor(float2 p, float2 m, float layer) {
    float below = m.x - p.y;
    float lt = m.y;
    // ravines qui descendent le long des pentes
    float gul = noise2(float2(p.x * 26.0 + below * (lt > 0.5 ? 14.0 : -14.0), below * 6.0 + layer * 5.0));
    float rock = smoothstep(0.60, 0.85, gul) * smoothstep(0.015, 0.07, below);
    float3 snowLit = float3(0.70, 0.76, 0.98);
    float3 snowSh = float3(0.22, 0.26, 0.52);
    float3 c = lerp(snowSh, snowLit, lt * (0.85 + 0.15 * noise2(p * 60.0)));
    c = lerp(c, lt > 0.5 ? float3(0.24, 0.27, 0.50) : float3(0.07, 0.08, 0.19), rock * 0.8);
    c = lerp(c, float3(0.13, 0.15, 0.32), smoothstep(0.04, 0.20, below) * 0.55);
    return c;
}
float hillFar(float x)  { return 0.262 + 0.016 * sin(x * 2.1 + 0.5) + 0.014 * fbm1(x * 4.0 + 11.0); }
float hillNear(float x) { return 0.165 + 0.030 * sin(x * 1.4 + 2.2) + 0.016 * sin(x * 3.7 + 0.3) + 0.010 * fbm1(x * 6.0); }

// ---------------------------------------------------------------- ciel
float3 skyColor(float2 p) {
    float3 low = float3(0.20, 0.15, 0.34);
    float3 mid = float3(0.045, 0.065, 0.19);
    float3 top = float3(0.008, 0.012, 0.050);
    float3 c = lerp(low, mid, smoothstep(0.20, 0.55, p.y));
    return lerp(c, top, smoothstep(0.50, 1.05, p.y));
}

float3 stars(float2 p, float t) {
    float3 s = F3(0.0);
    LOOP for (int l = 0; l < 3; l++) {
        float fl = float(l);
        float sc = 55.0 + fl * 45.0;
        float2 g = p * sc + fl * 7.3;
        float2 id = floor(g);
        float2 f = frac(g) - 0.5;
        float h = hash21(id + fl * 19.1);
        if (h > 0.80) {
            float2 o = (hash22(id * 1.3 + fl) - 0.5) * 0.7;
            float d = length(f - o) * sc / 55.0;
            float tw = 0.55 + 0.45 * sin(t * (0.7 + 2.5 * hash11(h * 91.0)) + h * 60.0);
            float b = (h - 0.80) * 5.0;
            float core = exp(-d * d * 1400.0);
            float3 tint = lerp(float3(0.75, 0.85, 1.0), float3(1.0, 0.92, 0.75), hash11(h * 33.0));
            s += tint * core * b * tw * (1.3 - fl * 0.3);
            if (h > 0.985) {                     // grosses étoiles avec aigrettes
                float2 q = f - o;
                float crs = exp(-abs(q.x) * 160.0) * exp(-abs(q.y) * 9.0) + exp(-abs(q.y) * 160.0) * exp(-abs(q.x) * 9.0);
                s += tint * crs * 0.45 * tw;
            }
        }
    }
    return s * smoothstep(0.30, 0.55, p.y);
}

float3 aurora(float2 p, float t) {
    float3 col = F3(0.0);
    LOOP for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float x = p.x * (0.85 + 0.22 * fi) + fi * 3.1;
        float w = fbm1(x * 1.3 + t * 0.025 + fi * 4.0);
        float c = 0.60 + 0.05 * fi + 0.09 * sin(x * 1.7 + t * 0.06 + w * 3.0);
        float dy = p.y - c;
        float band = dy > 0.0 ? exp(-dy * 6.0) : exp(dy * 45.0);
        float streak = 0.45 + 0.55 * noise1(x * 55.0 + t * 0.5 + fi * 10.0 + w * 8.0);
        streak *= 0.55 + 0.45 * noise1(x * 8.0 - t * 0.15);
        float gaps = smoothstep(0.25, 0.65, noise1(x * 0.9 + t * 0.02 + fi * 5.0));
        float3 tint = lerp(float3(0.10, 1.0, 0.55), float3(0.15, 0.75, 1.0), saturate(fi * 0.5));
        tint = lerp(tint, float3(0.70, 0.30, 1.0), saturate(dy * 3.5));
        col += tint * band * streak * gaps * (0.50 - fi * 0.11);
    }
    return col * smoothstep(0.36, 0.56, p.y);
}

float3 moon(float2 p, float2 mc, float r) {
    float d = length(p - mc);
    float3 c = F3(0.0);
    // halo
    c += float3(0.55, 0.65, 1.0) * (0.10 * exp(-d * 4.0) + 0.35 * exp(-max(d - r, 0.0) * 28.0) * step(r, d));
    if (d < r + 0.003) {
        float2 q = (p - mc) / r;
        float mare = fbm2(q * 2.2 + 3.0);
        float crater = smoothstep(0.55, 0.75, noise2(q * 6.0 + 1.0)) * 0.15;
        float limb = sqrt(saturate(1.0 - dot(q, q)));
        float3 surf = float3(1.0, 0.97, 0.88) * (0.78 + 0.22 * limb) * (1.0 - 0.28 * smoothstep(0.45, 0.70, mare) - crater);
        c = lerp(c, surf * 1.1, fill(d - r, 0.0015));
    }
    return c;
}

float3 shootingStar(float2 p, float t, float A) {
    float period = 9.0;
    float k = floor(t / period);
    float tt = t - k * period;
    if (hash11(k * 3.7) < 0.35 || tt > 1.1) return F3(0.0);
    float2 s0 = float2((0.25 + 0.7 * hash11(k * 1.9)) * A, 0.78 + 0.18 * hash11(k * 5.3));
    float2 dir = normalize(float2(-1.0, -0.38 - 0.25 * hash11(k * 8.1)));
    float2 head = s0 + dir * tt * 0.75;
    float2 tail = head - dir * 0.16;
    float d = sdSeg(p, head, tail);
    float along = saturate(dot(p - tail, dir) / 0.16);
    float fade = sin(saturate(tt / 1.1) * PI);
    return float3(0.85, 0.92, 1.0) * exp(-d * 900.0) * along * along * fade * 1.6;
}

// ---------------------------------------------------------------- traîneau
// renvoie (couverture silhouette, lueur nez rouge, étincelles)
float3 sleigh(float2 p, float t, float A) {
    float period = 55.0;
    float k = floor(t / period);
    float tt = t - k * period - 6.0;
    float dur = 17.0;
    if (tt < 0.0 || tt > dur) return F3(0.0);
    float ph = tt / dur;
    float2 pos = float2(lerp(A + 0.35, -0.45, ph), 0.70 + 0.07 * sin(ph * PI) + 0.008 * sin(t * 2.7));
    float sc = 0.85;
    float2 q = (p - pos) / sc;
    float glow = 0.0;
    // traînée d'étincelles derrière le traîneau (côté droit)
    float spark = 0.0;
    if (q.x > 0.10 && q.x < 0.75 && abs(q.y) < 0.12) {
        float2 g = float2(q.x * 90.0, q.y * 90.0);
        float2 id = floor(g);
        float h = hash21(id + k);
        float trail = exp(-(q.x - 0.10) * 5.0) * exp(-pow(abs(q.y - 0.01 + (q.x - 0.1) * 0.08), 1.0) * 60.0);
        float2 f = frac(g) - 0.5;
        spark = step(0.86, h) * exp(-dot(f, f) * 30.0) * trail * (0.6 + 0.4 * sin(t * 12.0 + h * 50.0));
    }
    if (q.x < -0.32 || q.x > 0.16 || abs(q.y) > 0.07) return float3(0.0, 0.0, spark);
    float d = 1e5;
    // traîneau
    d = min(d, sdBox(q, float2(0.10, 0.006), float2(0.028, 0.010)) - 0.003);
    d = min(d, sdBox(q, float2(0.125, 0.018), float2(0.006, 0.018)) - 0.002);
    d = min(d, sdSeg(q, float2(0.065, -0.012), float2(0.135, -0.012)) - 0.0018);
    d = min(d, sdSeg(q, float2(0.065, -0.012), float2(0.058, -0.002)) - 0.0018);
    // Père Noël + hotte
    d = min(d, sdEllipse(q, float2(0.100, 0.026), float2(0.010, 0.014)));
    d = min(d, length(q - float2(0.098, 0.045)) - 0.0065);
    d = min(d, sdSeg(q, float2(0.096, 0.050), float2(0.110, 0.058)) - 0.003);
    d = min(d, sdEllipse(q, float2(0.080, 0.022), float2(0.012, 0.012)));
    // rênes
    d = min(d, sdSeg(q, float2(0.090, 0.028), float2(-0.025, 0.012)) - 0.0006);
    // rennes (au galop)
    LOOP for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float rx = -0.03 - fi * 0.068;
        float bob = 0.004 * sin(t * 11.0 + fi * 1.3);
        float2 b = float2(rx, 0.006 + bob);
        d = min(d, sdEllipse(q, b, float2(0.020, 0.0075)));
        float2 neck = b + float2(-0.017, 0.006);
        float2 head = b + float2(-0.026, 0.017);
        d = min(d, sdSeg(q, neck, head) - 0.0035);
        d = min(d, sdEllipse(q, head + float2(-0.004, 0.0), float2(0.007, 0.0038)));
        // bois
        d = min(d, sdSeg(q, head + float2(0.002, 0.003), head + float2(0.008, 0.016)) - 0.0008);
        d = min(d, sdSeg(q, head + float2(0.006, 0.010), head + float2(0.000, 0.015)) - 0.0008);
        d = min(d, sdSeg(q, head + float2(0.004, 0.003), head + float2(0.013, 0.012)) - 0.0008);
        // pattes
        float g1 = sin(t * 11.0 + fi * 1.3);
        float2 hipF = b + float2(-0.012, -0.004);
        float2 hipB = b + float2(0.013, -0.004);
        d = min(d, sdSeg(q, hipF, hipF + float2(-0.012 - 0.006 * g1, -0.014)) - 0.0013);
        d = min(d, sdSeg(q, hipF, hipF + float2(-0.004 + 0.008 * g1, -0.016)) - 0.0013);
        d = min(d, sdSeg(q, hipB, hipB + float2(0.010 + 0.006 * g1, -0.014)) - 0.0013);
        d = min(d, sdSeg(q, hipB, hipB + float2(0.002 - 0.008 * g1, -0.016)) - 0.0013);
        d = min(d, sdSeg(q, b + float2(0.019, 0.002), b + float2(0.024, 0.006)) - 0.0012);
        if (i < 3) d = min(d, sdSeg(q, head, head + float2(0.045, -0.006)) - 0.0005);
        if (i == 3) {   // Rudolph
            float dn = length(q - (head + float2(-0.0115, 0.0)));
            glow = exp(-dn * dn * 90000.0) * 2.0 + exp(-dn * 140.0) * 0.6 * (0.75 + 0.25 * sin(t * 6.0));
        }
    }
    float cov = fill(d, 0.0012);
    return float3(cov, glow, spark);
}

// ---------------------------------------------------------------- forêts
// (couverture, neige)
float2 forest(float2 p, float cw, float hmin, float hvar, float seed, bool farLayer) {
    float x = p.x / cw;
    float id0 = floor(x);
    float cov = 0.0; float snow = 0.0;
    LOOP for (int k = -1; k <= 1; k++) {
        float cid = id0 + float(k);
        float r = hash11(cid * 7.31 + seed);
        if (r < 0.12) continue;
        float cx = (cid + 0.5 + (hash11(cid * 3.7 + seed) - 0.5) * 0.7) * cw;
        float ground = farLayer ? hillFar(cx) : hillNear(cx) + 0.005;
        float th = hmin + hvar * r;
        float ly = (p.y - ground) / th;
        if (ly < -0.08 || ly > 1.0) continue;
        float dx = abs(p.x - cx);
        if (ly < 0.0) { if (dx < th * 0.035) { cov = 1.0; } continue; }
        float tier = frac(ly * 4.0 + 0.15);
        float w = th * 0.30 * (1.0 - ly) * (0.72 + 0.38 * (1.0 - tier));
        w += th * 0.012 * sin(p.y * 900.0 + cid);
        float a = 1.0 - smoothstep(w - 0.0012, w + 0.0012, dx);
        if (a > 0.0) {
            cov = max(cov, a);
            float edge = smoothstep(0.45, 1.0, dx / max(w, 1e-4));
            float s = edge * smoothstep(0.55, 1.0, 1.0 - tier) * smoothstep(0.30, 0.55, noise2(p * 140.0 + cid));
            snow = max(snow, s * a);
        }
    }
    return float2(cov, snow);
}

// ---------------------------------------------------------------- sapin décoré
// renvoie la couleur prémultipliée (rgb) et la couverture dans a
float4 christmasTree(float2 p, float t, float cx, float base, float H, float q) {
    float4 res = float4(0.0, 0.0, 0.0, 0.0);
    float W = H * 0.36;
    float lx = p.x - cx;
    float ly = (p.y - base) / H;
    // tronc
    if (ly > -0.065 && ly < 0.02 && abs(lx) < H * 0.032) {
        res = float4(0.10, 0.055, 0.03, 1.0);
    }
    // feuillage
    if (ly >= 0.0 && ly <= 0.97) {
        float tier = frac(ly * 5.0);
        float w = W * (1.0 - ly * 0.95) * (0.66 + 0.40 * (1.0 - tier));
        w += H * 0.006 * sin(lx * 700.0 + ly * 40.0) * (1.0 - tier);
        float a = 1.0 - smoothstep(w - 0.0015, w + 0.0015, abs(lx));
        if (a > 0.0) {
            float shade = 0.55 + 0.45 * saturate(lx / max(w, 1e-4) * 0.5 + 0.5);
            float needles = 0.75 + 0.25 * noise2(float2(lx * 400.0, ly * 160.0));
            float3 green = float3(0.025, 0.16, 0.08) * shade * needles * (0.75 + 0.35 * (1.0 - tier));
            // neige sur les branches
            float edge = smoothstep(0.55, 1.0, abs(lx) / max(w, 1e-4));
            float sn = edge * smoothstep(0.55, 1.0, 1.0 - tier) * smoothstep(0.35, 0.60, noise2(float2(lx * 140.0, ly * 60.0)));
            green = lerp(green, float3(0.80, 0.86, 1.0) * (0.6 + 0.4 * shade), sn * 0.9);
            res = float4(green, 1.0) * a + res * (1.0 - a);
        }
    }
    float3 glow = F3(0.0);
    // guirlande lumineuse en spirale
    float nb = lerp(26.0, 46.0, q);
    int N = int(nb);
    LOOP for (int i = 0; i < 46; i++) {
        if (i >= N) break;
        float fi = float(i);
        float s = (fi + 0.5) / nb;
        float ly2 = 0.05 + 0.88 * s;
        float tierB = frac(ly2 * 5.0);
        float wB = W * (1.0 - ly2 * 0.95) * (0.66 + 0.40 * (1.0 - tierB));
        float ang = fi * 2.39996 + t * 0.15;
        float front = sin(ang);
        float2 bp = float2(cx + cos(ang) * wB * 0.82, base + ly2 * H);
        float d = length(p - bp);
        if (d > 0.06) continue;
        float ci = frac(fi * 0.2) * 5.0;
        float3 lc = float3(1.0, 0.18, 0.12);
        if (ci > 0.5) lc = float3(1.0, 0.78, 0.25);
        if (ci > 1.5) lc = float3(0.25, 0.55, 1.0);
        if (ci > 2.5) lc = float3(0.25, 1.0, 0.45);
        if (ci > 3.5) lc = float3(1.0, 0.35, 0.80);
        float chase = 0.5 + 0.5 * sin(t * 3.0 - s * 18.0);
        float tw = 0.35 + 0.65 * chase * (0.7 + 0.3 * sin(t * 7.0 + fi * 4.1));
        float vis = front > -0.35 ? 1.0 : 0.25;
        float r = H * 0.010;
        glow += lc * (exp(-d * d / (r * r)) * 1.6 + exp(-d / (r * 2.2)) * 0.22) * tw * vis;
    }
    // boules
    LOOP for (int j = 0; j < 14; j++) {
        float fj = float(j);
        float ly3 = 0.08 + 0.80 * hash11(fj * 4.7 + 1.0);
        float tierC = frac(ly3 * 5.0);
        float wC = W * (1.0 - ly3 * 0.95) * (0.66 + 0.40 * (1.0 - tierC));
        float2 bc = float2(cx + (hash11(fj * 9.1) * 2.0 - 1.0) * wC * 0.75, base + ly3 * H);
        float br = H * (0.020 + 0.010 * hash11(fj * 2.3));
        float d = length(p - bc) - br;
        if (d < 0.002) {
            float3 bcol = hash11(fj * 6.6) > 0.5 ? float3(0.75, 0.05, 0.08) : float3(0.85, 0.62, 0.12);
            if (hash11(fj * 1.7) > 0.75) bcol = float3(0.10, 0.25, 0.75);
            float2 n = (p - bc) / br;
            float spec = exp(-dot(n - float2(0.35, 0.40), n - float2(0.35, 0.40)) * 18.0);
            float3 c = bcol * (0.35 + 0.65 * saturate(1.0 - length(n + float2(-0.3, -0.3)) * 0.6)) + spec * 0.9;
            float a = fill(d, 0.0012);
            res = float4(c, 1.0) * a + res * (1.0 - a);
        }
    }
    // étoile au sommet
    float2 sp = p - float2(cx, base + H * 0.985);
    float ang = t * 0.4;
    float2 spr = float2(cos(ang) * sp.x - sin(ang) * sp.y, sin(ang) * sp.x + cos(ang) * sp.y);
    float ds = sdStar5(spr, H * 0.055, 0.45);
    float pulse = 0.85 + 0.15 * sin(t * 2.0);
    if (ds < 0.003) {
        float a = fill(ds, 0.0012);
        res = float4(float3(1.0, 0.85, 0.35) * 1.4, 1.0) * a + res * (1.0 - a);
    }
    float sd = length(sp);
    float rays = pow(abs(sin(atan2(sp.y, sp.x) * 4.0 + t * 0.6)), 24.0);
    glow += float3(1.0, 0.80, 0.40) * (exp(-sd * 20.0) * 0.40 + rays * exp(-sd * 16.0) * 0.16) * pulse;
    res.rgb += glow;
    return res;
}

// ---------------------------------------------------------------- chalet
float4 cabin(float2 p, float t, float cx, float ground) {
    float4 res = float4(0.0, 0.0, 0.0, 0.0);
    float w = 0.060; float h = 0.050;
    float2 c = float2(cx, ground + h * 0.5 - 0.004);
    // murs en rondins
    float dw = sdBox(p, c, float2(w, h * 0.5));
    if (dw < 0.002) {
        float logs = 0.75 + 0.25 * smoothstep(0.0, 0.25, abs(frac((p.y - ground) * 120.0) - 0.5));
        float3 wood = float3(0.13, 0.065, 0.035) * logs;
        // fenêtres chaudes
        float flick = 0.9 + 0.1 * noise1(t * 6.0);
        float win1 = sdBox(p, c + float2(-0.030, 0.002), float2(0.012, 0.011));
        float win2 = sdBox(p, c + float2(0.030, 0.002), float2(0.012, 0.011));
        float dwin = min(win1, win2);
        float crs = min(abs(p.x - (c.x - 0.030)), abs(p.x - (c.x + 0.030)));
        crs = min(crs, abs(p.y - (c.y + 0.002)));
        float3 warm = float3(1.0, 0.62, 0.22) * 1.5 * flick;
        if (crs < 0.0012) warm *= 0.25;
        wood = lerp(wood, warm, fill(dwin, 0.001));
        // porte
        wood = lerp(wood, float3(0.07, 0.035, 0.02), fill(sdBox(p, c + float2(0.0, -0.010), float2(0.009, 0.016)), 0.001));
        res = float4(wood, 1.0) * fill(dw, 0.001);
    }
    // toit (triangle) + neige
    float2 rp = p - float2(cx, ground + h - 0.004);
    float roofH = 0.045;
    float rw = (w + 0.014) * (1.0 - rp.y / roofH);
    if (rp.y > -0.006 && rp.y < roofH && abs(rp.x) < rw) {
        float snowT = 0.010 + 0.003 * sin(rp.x * 150.0);
        float3 rc = float3(0.10, 0.05, 0.04);
        float sn = smoothstep(rw - snowT * 2.2, rw - snowT * 1.4, abs(rp.x)) + step(roofH - 0.012, rp.y) + step(rp.y, -0.001);
        rc = lerp(rc, float3(0.82, 0.88, 1.0) * (0.75 + 0.25 * step(0.0, rp.x)), saturate(sn));
        float a = 1.0 - smoothstep(rw - 0.001, rw + 0.001, abs(rp.x));
        res = float4(rc, 1.0) * a + res * (1.0 - a);
    }
    // cheminée + fumée
    float dc = sdBox(p, float2(cx + 0.030, ground + h + 0.030), float2(0.007, 0.016));
    if (dc < 0.002) {
        float3 cc = float3(0.20, 0.10, 0.08);
        if (p.y > ground + h + 0.042) cc = float3(0.85, 0.90, 1.0);
        float a = fill(dc, 0.001);
        res = float4(cc, 1.0) * a + res * (1.0 - a);
    }
    float2 sm = p - float2(cx + 0.030, ground + h + 0.048);
    if (sm.y > 0.0 && sm.y < 0.30 && abs(sm.x) < 0.20) {
        float drift = sm.y * sm.y * 2.5 + sm.y * 0.15;
        float width = 0.008 + sm.y * 0.12;
        float n = fbm2(float2(sm.x * 25.0 - drift * 25.0, sm.y * 12.0 - t * 0.55));
        float body = exp(-pow(abs(sm.x - drift) / width, 2.0));
        float smoke = body * smoothstep(0.30, 0.75, n + 0.25) * (1.0 - smoothstep(0.05, 0.30, sm.y)) * 0.45;
        res.rgb = res.rgb + float3(0.55, 0.58, 0.72) * smoke * (1.0 - res.a);
        res.a = max(res.a, smoke * 0.8);
    }
    return res;
}

// ---------------------------------------------------------------- bonhomme de neige
float4 snowman(float2 p, float t, float cx, float ground) {
    float4 res = float4(0.0, 0.0, 0.0, 0.0);
    float2 c1 = float2(cx, ground + 0.030);
    float2 c2 = float2(cx, ground + 0.071);
    float2 c3 = float2(cx, ground + 0.103);
    if (abs(p.x - cx) > 0.09 || p.y > ground + 0.16 || p.y < ground - 0.01) return res;
    float d = min(length(p - c1) - 0.034, min(length(p - c2) - 0.025, length(p - c3) - 0.018));
    if (d < 0.002) {
        float2 n = normalize(p - (p.y > c2.y + 0.012 ? c3 : (p.y > c1.y + 0.018 ? c2 : c1)) + float2(1e-5, 0.0));
        float lt = 0.55 + 0.45 * saturate(dot(n, normalize(float2(0.6, 0.8))));
        float3 c = float3(0.80, 0.86, 1.0) * lt;
        // yeux, boutons
        float dots = min(length(p - (c3 + float2(-0.006, 0.004))), length(p - (c3 + float2(0.006, 0.004))));
        dots = min(dots, min(length(p - (c2 + float2(0.0, 0.008))), length(p - (c2 + float2(0.0, -0.006)))));
        c = lerp(c, float3(0.03, 0.03, 0.05), fill(dots - 0.0022, 0.0008));
        // carotte
        float car = sdSeg(p, c3 + float2(0.000, -0.001), c3 + float2(0.022, -0.004)) - 0.0028 * (1.0 - saturate((p.x - c3.x) / 0.022));
        c = lerp(c, float3(1.0, 0.45, 0.08), fill(car, 0.0008));
        res = float4(c, 1.0) * fill(d, 0.001);
    }
    // écharpe rouge
    float sc = min(sdBox(p, c2 + float2(0.0, 0.020), float2(0.021, 0.0035)), sdSeg(p, c2 + float2(0.010, 0.018), c2 + float2(0.018, 0.0 + 0.002 * sin(t * 2.0))) - 0.003);
    if (sc < 0.002) {
        float a = fill(sc, 0.001);
        float stripes = step(0.5, frac(p.x * 180.0));
        res = float4(lerp(float3(0.75, 0.06, 0.08), float3(0.95, 0.90, 0.90), stripes * 0.25), 1.0) * a + res * (1.0 - a);
    }
    // chapeau
    float hat = min(sdBox(p, c3 + float2(0.0, 0.016), float2(0.017, 0.0025)), sdBox(p, c3 + float2(0.0, 0.029), float2(0.011, 0.013)));
    if (hat < 0.002) {
        float a = fill(hat, 0.001);
        float3 hc = float3(0.04, 0.04, 0.06);
        if (abs(p.y - (c3.y + 0.021)) < 0.0025) hc = float3(0.70, 0.08, 0.10);
        res = float4(hc, 1.0) * a + res * (1.0 - a);
    }
    // bras (branches)
    float arms = min(sdSeg(p, c2 + float2(-0.020, 0.004), c2 + float2(-0.050, 0.024)), sdSeg(p, c2 + float2(0.020, 0.004), c2 + float2(0.048, 0.028)));
    arms = min(arms, sdSeg(p, c2 + float2(-0.040, 0.018), c2 + float2(-0.046, 0.030)));
    if (arms < 0.003) {
        float a = fill(arms - 0.0014, 0.0008);
        res = float4(0.12, 0.07, 0.04, 1.0) * a + res * (1.0 - a);
    }
    return res;
}

// ---------------------------------------------------------------- cadeaux
float4 gifts(float2 p, float cx, float ground) {
    float4 res = float4(0.0, 0.0, 0.0, 0.0);
    LOOP for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float ox = (fi - 1.5) * 0.050 + (hash11(fi * 3.3) - 0.5) * 0.02;
        float bw = 0.016 + 0.008 * hash11(fi * 5.1);
        float bh = 0.014 + 0.010 * hash11(fi * 7.7);
        float2 bc = float2(cx + ox, ground + bh - 0.002);
        float d = sdBox(p, bc, float2(bw, bh));
        if (d < 0.002) {
            float3 col = float3(0.70, 0.08, 0.12);
            if (i == 1) col = float3(0.10, 0.35, 0.75);
            if (i == 2) col = float3(0.85, 0.68, 0.15);
            if (i == 3) col = float3(0.12, 0.50, 0.25);
            col *= 0.6 + 0.4 * step(bc.x, p.x);
            float rib = min(abs(p.x - bc.x), abs(p.y - bc.y));
            col = lerp(col, float3(1.0, 0.92, 0.70), fill(rib - 0.0022, 0.0007));
            float a = fill(d, 0.0009);
            res = float4(col, 1.0) * a + res * (1.0 - a);
        }
        // nœud
        float bow = min(length(p - (bc + float2(-0.005, bh + 0.003))), length(p - (bc + float2(0.005, bh + 0.003)))) - 0.004;
        if (bow < 0.002) {
            float a = fill(bow, 0.0008);
            res = float4(1.0, 0.90, 0.65, 1.0) * a + res * (1.0 - a);
        }
    }
    return res;
}

// ---------------------------------------------------------------- neige qui tombe
float snowfall(float2 p, float t, float2 m, float mOn, float q, float A) {
    float acc = 0.0;
    int layers = q > 0.6 ? 5 : 4;
    LOOP for (int i = 0; i < 5; i++) {
        if (i >= layers) break;
        float fi = float(i);
        float sc = 26.0 - fi * 4.6;             // loin -> près
        float speed = 0.035 + fi * 0.035;
        float2 qq = p;
        // la neige s'écarte autour de la souris
        float2 dm = qq - m;
        float dd = dot(dm, dm);
        qq -= dm * (0.55 + fi * 0.08) * exp(-dd * 70.0) * mOn;
        qq.x += sin(qq.y * 2.3 + t * 0.35 + fi * 1.7) * 0.035 + t * (0.012 + fi * 0.006);
        qq.y += t * speed;
        float2 g = qq * sc;
        float2 id = floor(g);
        float2 f = frac(g);
        float h = hash21(id + fi * 31.7);
        if (h > 0.62 - fi * 0.04) {
            float2 r = hash22(id * 1.7 + fi);
            float2 pos = 0.2 + 0.6 * r + 0.12 * float2(sin(t * (0.6 + r.y) + r.x * 6.0), cos(t * (0.5 + r.x) + r.y * 6.0));
            float d = length(f - pos);
            float size = (0.028 + 0.045 * hash21(id + 7.0)) * (1.0 + fi * 0.45);
            float blur = 0.35 + fi * 0.22;
            float a = 1.0 - smoothstep(size * (1.0 - blur), size, d);
            acc += a * (0.30 + fi * 0.16);
        }
    }
    return acc;
}

// =====================================================================
float3 renderScene(float2 fc) {
    float A = iResolution.x / iResolution.y;
    float2 p = float2(fc.x / iResolution.y, 1.0 - fc.y / iResolution.y);
    float t = iTime;
    float q = iQuality;
    float2 m = float2(iMouse.x / iResolution.y, 1.0 - iMouse.y / iResolution.y);
    float mOn = iMouseOn;

    // ---- ciel
    float3 col = skyColor(p);
    col += stars(p, t);
    col += aurora(p, t);
    float2 mc = float2(A * 0.60, 0.80);
    col += moon(p, mc, 0.055);
    col += shootingStar(p, t, A);

    // ---- traîneau du Père Noël (devant la lune)
    if (iSleigh > 0.5) {
        float3 sl = sleigh(p, t, A);
        col = lerp(col, float3(0.012, 0.012, 0.030), sl.x);
        col += float3(1.0, 0.12, 0.08) * sl.y;
        col += float3(1.0, 0.85, 0.55) * sl.z;
    }

    // ---- montagnes lointaines
    float2 mF = mountainRange(p.x, 0.30, 0.34, 0.20, 1.7, mc.x);
    if (p.y < mF.x + 0.002) {
        float3 mcol = lerp(mountainColor(p, mF, 0.0), float3(0.17, 0.18, 0.38), 0.42);
        col = lerp(col, mcol, 1.0 - smoothstep(mF.x - 0.0015, mF.x + 0.0015, p.y));
    }
    float2 mM = mountainRange(p.x + 3.0, 0.22, 0.27, 0.14, 7.3, mc.x + 3.0);
    if (p.y < mM.x + 0.002) {
        float3 mcol = lerp(mountainColor(p, mM, 1.0), float3(0.15, 0.16, 0.34), 0.15);
        col = lerp(col, mcol, 1.0 - smoothstep(mM.x - 0.0015, mM.x + 0.0015, p.y));
    }
    // brume au pied des montagnes
    col += float3(0.30, 0.32, 0.58) * 0.22 * exp(-abs(p.y - 0.265) * 22.0);

    // ---- forêt lointaine + colline
    float2 ff = forest(p, 0.022, 0.035, 0.045, 3.0, true);
    col = lerp(col, lerp(float3(0.05, 0.08, 0.16), float3(0.45, 0.52, 0.78), ff.y), ff.x);
    float hfar = hillFar(p.x);
    if (p.y < hfar) {
        float a = 1.0 - smoothstep(hfar - 0.0015, hfar + 0.0015, p.y);
        float3 sc = lerp(float3(0.36, 0.42, 0.70), float3(0.55, 0.62, 0.90), smoothstep(hfar - 0.06, hfar, p.y));
        col = lerp(col, sc, a);
    }
    // forêt proche
    float2 fn = forest(p + float2(0.37, 0.0), 0.045, 0.07, 0.08, 9.0, false);
    float sideMask = 1.0 - smoothstep(0.18, 0.30, abs(p.x / A - 0.42));     // dégage le centre pour le sapin
    fn.x *= 1.0 - sideMask * 0.999;
    col = lerp(col, lerp(float3(0.015, 0.035, 0.05), float3(0.60, 0.68, 0.95), fn.y), fn.x);

    // ---- colline de premier plan (neige)
    float hn = hillNear(p.x);
    float treeX = A * 0.43;
    float cabX = A * 0.20;
    float snowX = A * 0.315;
    if (p.y < hn) {
        float a = 1.0 - smoothstep(hn - 0.0015, hn + 0.0015, p.y);
        float depth = saturate((hn - p.y) / 0.17);
        float3 sc = lerp(float3(0.72, 0.78, 1.0), float3(0.34, 0.40, 0.72), depth);
        float ripples = fbm2(float2(p.x * 9.0, p.y * 40.0));
        sc *= 0.88 + 0.18 * ripples;
        // lumière chaude du chalet et du sapin sur la neige
        sc += float3(1.0, 0.55, 0.20) * 0.30 * exp(-length((p - float2(cabX, hillNear(cabX))) * float2(1.0, 2.5)) * 9.0);
        sc += float3(1.0, 0.75, 0.45) * 0.18 * exp(-length((p - float2(treeX, hillNear(treeX))) * float2(1.0, 2.0)) * 7.0);
        // paillettes
        float2 g = p * float2(320.0, 520.0);
        float2 id = floor(g);
        float h = hash21(id);
        if (h > 0.985) {
            float2 f = frac(g) - 0.5;
            float glint = pow(saturate(sin(t * (1.5 + 3.0 * hash11(h * 77.0)) + h * 100.0)), 16.0);
            sc += float3(0.9, 0.95, 1.0) * glint * exp(-dot(f, f) * 18.0) * 1.4;
        }
        col = lerp(col, sc, a);
    }

    // ---- chalet, bonhomme, sapin, cadeaux
    float4 cb = cabin(p, t, cabX, hillNear(cabX));
    col = col * (1.0 - cb.a) + cb.rgb;
    float4 sm = snowman(p, t, snowX, hillNear(snowX));
    col = col * (1.0 - sm.a) + sm.rgb;
    float tb = hillNear(treeX) + 0.022;
    float TH = 0.50;
    if (abs(p.x - treeX) < TH * 0.55 && p.y > tb - 0.06 && p.y < tb + TH * 1.25) {
        float4 tr = christmasTree(p, t, treeX, tb, TH, q);
        col = col * (1.0 - tr.a) + tr.rgb;
        float4 gf = gifts(p, treeX, hillNear(treeX) - 0.004);
        col = col * (1.0 - gf.a) + gf.rgb;
    }

    // ---- lumière de la souris (lanterne)
    float dmo = length(p - m);
    col += float3(1.0, 0.72, 0.40) * 0.12 * exp(-dmo * 9.0) * mOn;

    // ---- neige qui tombe
    float sf = snowfall(p, t, m, mOn, q, A);
    float3 flakeC = float3(0.92, 0.95, 1.0) + float3(1.0, 0.7, 0.4) * 0.5 * exp(-dmo * 12.0) * mOn;
    col = lerp(col, flakeC, saturate(sf));

    // ---- étalonnage
    float2 uv = fc / iResolution;
    float vig = 1.0 - 0.35 * pow(length((uv - 0.5) * float2(1.0, 1.15)) * 1.25, 2.2);
    col *= vig;
    col = col / (1.0 + col * 0.15);
    col = pow(max(col, F3(0.0)), F3(0.95));
    col += (hash21(fc + frac(t) * 17.0) - 0.5) * 0.012;
    return col;
}
