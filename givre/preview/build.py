#!/usr/bin/env python3
"""Génère preview/apercu.html : la même scène que l'app Windows, en WebGL2,
à partir des mêmes fichiers shaders (traduits HLSL -> GLSL par #define)."""
import pathlib, json
root = pathlib.Path(__file__).resolve().parent.parent
sh = root / "shaders"
common = (sh / "common.hlsli").read_text(encoding="utf-8")
scene = (sh / "scene.hlsli").read_text(encoding="utf-8")
comp = (sh / "composite.hlsli").read_text(encoding="utf-8")

PRELUDE = """#version 300 es
precision highp float;
precision highp int;
#define float2 vec2
#define float3 vec3
#define float4 vec4
#define frac fract
#define lerp mix
#define saturate(x) clamp((x), 0.0, 1.0)
#define atan2(y, x) atan((y), (x))
#define F2(x) vec2(x)
#define F3(x) vec3(x)
#define LOOP
#define CONST const
uniform vec2 iResolution; uniform float iTime; uniform float iQuality;
uniform vec2 iMouse; uniform float iMouseOn; uniform float iSleigh;
uniform vec2 iOut; uniform vec4 iPanelInfo; uniform vec4 iPanels[4];
uniform sampler2D sceneTex;
#define SAMPLE(uv, lod) textureLod(sceneTex, vec2((uv).x, 1.0 - (uv).y), (lod)).rgb
out vec4 outColor;
"""
scene_fs = PRELUDE + common + scene + """
void main() { vec2 fc = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y); outColor = vec4(renderScene(fc), 1.0); }
"""
comp_fs = PRELUDE + common + comp + """
void main() { vec2 fc = vec2(gl_FragCoord.x, iOut.y - gl_FragCoord.y); outColor = vec4(composite(fc), 1.0); }
"""
html = (pathlib.Path(__file__).parent / "template.html").read_text(encoding="utf-8")
html = html.replace("/*SCENE_FS*/", json.dumps(scene_fs)).replace("/*COMP_FS*/", json.dumps(comp_fs))
(pathlib.Path(__file__).parent / "apercu.html").write_text(html, encoding="utf-8")
print("ok -> preview/apercu.html")
