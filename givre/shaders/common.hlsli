// Givre — fonctions communes (bruit, formes) — sous-ensemble HLSL/GLSL

CONST float PI = 3.14159265;

// ---------------------------------------------------------------- bruit
float hash11(float p) { p = frac(p * 0.1031); p *= p + 33.33; p *= p + p; return frac(p); }
float hash21(float2 p) {
    float3 p3 = frac(float3(p.x, p.y, p.x) * 0.1031);
    p3 += dot(p3, float3(p3.y, p3.z, p3.x) + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}
float2 hash22(float2 p) {
    float3 p3 = frac(float3(p.x, p.y, p.x) * float3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, float3(p3.y, p3.z, p3.x) + 33.33);
    return frac(float2((p3.x + p3.y) * p3.z, (p3.x + p3.z) * p3.y));
}
float noise1(float x) {
    float i = floor(x); float f = frac(x);
    f = f * f * (3.0 - 2.0 * f);
    return lerp(hash11(i), hash11(i + 1.0), f);
}
float noise2(float2 p) {
    float2 i = floor(p); float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + float2(1.0, 0.0));
    float c = hash21(i + float2(0.0, 1.0));
    float d = hash21(i + float2(1.0, 1.0));
    return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
float fbm1(float x) {
    float v = 0.0; float a = 0.5;
    LOOP for (int i = 0; i < 4; i++) { v += a * noise1(x); x = x * 2.07 + 13.1; a *= 0.5; }
    return v;
}
float fbm2(float2 p) {
    float v = 0.0; float a = 0.5;
    LOOP for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + float2(17.1, 9.3); a *= 0.5; }
    return v;
}

// ---------------------------------------------------------------- formes
float sdSeg(float2 p, float2 a, float2 b) {
    float2 pa = p - a; float2 ba = b - a;
    float h = saturate(dot(pa, ba) / dot(ba, ba));
    return length(pa - ba * h);
}
float sdBox(float2 p, float2 c, float2 h) {
    float2 d = abs(p - c) - h;
    return length(max(d, F2(0.0))) + min(max(d.x, d.y), 0.0);
}
float sdEllipse(float2 p, float2 c, float2 r) {   // approximation suffisante pour des silhouettes
    float2 q = (p - c) / r;
    return (length(q) - 1.0) * min(r.x, r.y);
}
float sdStar5(float2 p, float r, float rf) {      // étoile à 5 branches (iq)
    float2 k1 = float2(0.809016994, -0.587785252);
    float2 k2 = float2(-k1.x, k1.y);
    p.x = abs(p.x);
    p -= 2.0 * max(dot(k1, p), 0.0) * k1;
    p -= 2.0 * max(dot(k2, p), 0.0) * k2;
    p.x = abs(p.x);
    p.y -= r;
    float2 ba = rf * float2(-k1.y, k1.x) - float2(0.0, 1.0);
    float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
    return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
float fill(float d, float aa) { return 1.0 - smoothstep(-aa, aa, d); }

