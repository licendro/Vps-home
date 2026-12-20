// =====================================================================
//  Givre — passe de composition (pleine résolution)
//  - agrandit la scène (rendue en résolution réduite)
//  - panneaux en verre givré : flou réel (mipmaps), réfraction glacée,
//    cristaux de givre, liseré lumineux, neige accumulée, stalactites
//  - givre optionnel dans les coins de l'écran
//  Le texte des widgets est dessiné ensuite par Direct2D.
// =====================================================================

float sdRoundRect(float2 p, float2 c, float2 h, float r) {
    float2 d = abs(p - c) - h + r;
    return length(max(d, F2(0.0))) + min(max(d.x, d.y), 0.0) - r;
}

// cristaux de givre : fougères de glace + bruit
float frostPattern(float2 p) {
    float n = fbm2(p * 0.018);
    float v = 0.0;
    LOOP for (int k = 0; k < 3; k++) {
        float a = float(k) * 1.0472 + n * 1.2;
        float2 dir = float2(cos(a), sin(a));
        float proj = dot(p, dir) * 0.09 + n * 7.0;
        float l = 1.0 - abs(frac(proj) - 0.5) * 2.0;
        v += pow(l, 14.0) * (0.5 + 0.5 * noise2(p * 0.05 + float(k) * 3.1));
    }
    float speck = step(0.97, hash21(floor(p * 0.5))) * 0.4;
    return saturate(v * 0.8 + smoothstep(0.45, 0.85, n) * 0.35 + speck * smoothstep(0.4, 0.7, n));
}

float3 blurAt(float2 uv, float s) {
    float2 o = s * 7.0 / iOut;
    float3 b = SAMPLE(uv, 4.2) * 0.30;
    b += SAMPLE(uv + float2(o.x, o.y), 3.6) * 0.175;
    b += SAMPLE(uv + float2(-o.x, o.y), 3.6) * 0.175;
    b += SAMPLE(uv + float2(o.x, -o.y), 3.6) * 0.175;
    b += SAMPLE(uv + float2(-o.x, -o.y), 3.6) * 0.175;
    return b;
}

float3 composite(float2 fc) {
    float2 uv = fc / iOut;
    float3 col = SAMPLE(uv, 0.0);
    float s = iPanelInfo.w;       // échelle DPI
    float t = iTime;
    int n = int(iPanelInfo.x);
    float R = iPanelInfo.y;

    // ---- givre dans les coins de l'écran
    if (iPanelInfo.z > 0.5) {
        float2 e = min(fc, iOut - fc);
        float cd = length(e * float2(1.0, 1.25));
        float edge = min(e.x, e.y);
        float irregular = fbm2(fc * 0.008 / s) * 160.0 * s;
        float amt = (1.0 - smoothstep(40.0 * s, 230.0 * s, cd - irregular)) * 0.85 + (1.0 - smoothstep(0.0, 18.0 * s, edge - irregular * 0.10)) * 0.35;
        amt = saturate(amt);
        if (amt > 0.001) {
            float fp = frostPattern(fc / s);
            float3 fb = blurAt(uv, s);
            float3 ice = lerp(fb, fb * 0.6 + float3(0.55, 0.70, 0.95) * 0.45, 0.6);
            ice += float3(0.75, 0.88, 1.0) * fp * 0.55;
            col = lerp(col, ice, amt * (0.35 + 0.65 * fp));
        }
    }

    LOOP for (int i = 0; i < 4; i++) {
        if (i >= n) break;
        float4 P = iPanels[i];
        float2 c = P.xy + P.zw * 0.5;
        float2 h = P.zw * 0.5;
        float fi = float(i);

        // ombre portée douce
        float dsh = sdRoundRect(fc - float2(0.0, 10.0 * s), c, h, R);
        if (dsh > 0.0 && dsh < 60.0 * s) col *= 1.0 - 0.40 * exp(-dsh / (16.0 * s));

        float d = sdRoundRect(fc, c, h, R);
        if (d < 1.5) {
            float2 lp = (fc - P.xy) / s;
            // réfraction glacée
            float2 nrm = float2(noise2(lp * 0.045 + fi * 9.0), noise2(lp * 0.045 + 7.7 + fi * 9.0)) - 0.5;
            nrm += (float2(noise2(lp * 0.22), noise2(lp * 0.22 + 3.3)) - 0.5) * 0.25;
            float2 buv = uv + nrm * 22.0 * s / iOut;
            float3 glass = blurAt(buv, s);
            glass = lerp(glass, float3(0.05, 0.08, 0.17), 0.42);               // teinte nuit glacée (lisibilité du texte)
            glass += float3(0.55, 0.70, 1.0) * 0.07 * (1.0 - lp.y / max(P.w / s, 1.0));   // reflet vertical
            // reflet diagonal
            float diag = (lp.x + lp.y * 0.6) / max(P.z / s, 1.0);
            glass += float3(0.8, 0.9, 1.0) * 0.05 * smoothstep(0.30, 0.34, diag) * (1.0 - smoothstep(0.34, 0.52, diag));
            // givre sur les bords intérieurs
            float fp = frostPattern(lp + fi * 137.0);
            float edgeF = 1.0 - smoothstep(0.0, 46.0 * s, -d);
            float cornerF = 1.0 - smoothstep(0.0, 120.0 * s, length(min(fc - P.xy, P.xy + P.zw - fc)));
            glass += float3(0.70, 0.84, 1.0) * fp * saturate(edgeF * 0.55 + cornerF * 0.7) * 0.38;
            // grain du verre dépoli
            glass += (hash21(floor(fc)) - 0.5) * 0.025;
            // liseré lumineux
            float rim = exp(-abs(d) / (1.1 * s));
            float topW = 1.0 - saturate((fc.y - P.y) / P.w);
            glass += float3(0.70, 0.86, 1.0) * rim * (0.30 + 0.45 * topW);
            col = lerp(col, glass, fill(d, 0.8));
        }

        // stalactites sous le panneau
        float bottom = P.y + P.w;
        if (fc.y > bottom - 3.0 * s && fc.y < bottom + 46.0 * s && fc.x > P.x + R * 0.6 && fc.x < P.x + P.z - R * 0.6) {
            float cw = 13.0 * s;
            float cell = floor((fc.x - P.x) / cw);
            float hh = hash11(cell * 3.17 + fi * 41.0);
            float cx = P.x + (cell + 0.5 + (hash11(cell * 7.3 + fi) - 0.5) * 0.5) * cw;
            float L = (5.0 + 36.0 * hh * hh * hh) * s;
            float yy = (fc.y - bottom) / L;
            if (hh > 0.25 && yy > -0.2 && yy < 1.0) {
                float wv = 3.6 * s * (1.0 - saturate(yy)) * (1.0 - saturate(yy)) + 0.6 * s;
                float dx = abs(fc.x - cx);
                float a = 1.0 - smoothstep(wv - 0.8, wv + 0.8, dx);
                float3 ice = lerp(col, float3(0.72, 0.86, 1.0), 0.45) + float3(0.9, 0.96, 1.0) * exp(-abs(fc.x - cx + wv * 0.45) / (0.8 * s)) * 0.5;
                // goutte qui brille au bout
                float dropT = frac(t * 0.13 + hh * 7.0);
                ice += float3(1.0, 1.0, 1.0) * exp(-length(float2(dx, fc.y - (bottom + L))) / (1.6 * s)) * 0.6 * step(0.6, hh) * smoothstep(0.6, 1.0, dropT);
                col = lerp(col, ice, a);
            }
        }

        // neige accumulée sur le dessus
        float topY = P.y;
        float x0 = P.x + 2.0 * s; float x1 = P.x + P.z - 2.0 * s;
        if (fc.x > x0 && fc.x < x1 && fc.y > topY - 26.0 * s && fc.y < topY + 10.0 * s) {
            float ends = smoothstep(0.0, 1.0, min(fc.x - x0, x1 - fc.x) / (26.0 * s));
            float lx = (fc.x - P.x) / s;
            float capH = (8.0 + 7.0 * noise1(lx * 0.030 + fi * 7.0) + 3.0 * noise1(lx * 0.11 + fi * 3.0) + 1.2 * noise1(lx * 0.5)) * s * ends;
            float under = topY + (3.0 + 2.0 * noise1(lx * 0.07 + fi)) * s * ends;
            float dTop = (topY - capH) - fc.y;     // > 0 au-dessus de la neige
            float dBot = fc.y - under;              // > 0 sous la neige
            float a = (1.0 - smoothstep(-0.8, 0.8, dTop)) * (1.0 - smoothstep(-0.8, 0.8, dBot)) * step(0.01, ends);
            if (a > 0.0) {
                float vy = saturate((fc.y - (topY - capH)) / max(capH + under - topY, 1.0));
                float3 snowc = lerp(float3(0.97, 0.98, 1.0), float3(0.62, 0.72, 0.95), vy * vy);
                snowc *= 0.92 + 0.08 * noise2(fc * 0.25 / s);
                float2 g = floor(fc / (3.0 * s));
                float hs = hash21(g + fi * 13.0);
                snowc += float3(1.0, 1.0, 1.0) * step(0.965, hs) * pow(saturate(sin(t * (2.0 + 3.0 * hash11(hs * 50.0)) + hs * 90.0)), 10.0) * 0.9;
                col = lerp(col, snowc, a);
            }
        }
    }
    return col;
}
