//! Sources HLSL assemblées (prélude + fonctions communes + scène / composition)

const COMMON: &str = include_str!("../shaders/common.hlsli");
const SCENE: &str = include_str!("../shaders/scene.hlsli");
const COMPOSITE: &str = include_str!("../shaders/composite.hlsli");

const HLSL_PRELUDE: &str = r#"
#define F2(x) ((float2)(x))
#define F3(x) ((float3)(x))
#define LOOP [loop]
#define CONST static const
cbuffer Params : register(b0) {
    float2 iResolution; float iTime; float iQuality;
    float2 iMouse; float iMouseOn; float iSleigh;
    float2 iOut; float2 iPad;
    float4 iPanelInfo;
    float4 iPanels[4];
};
Texture2D sceneTex : register(t0);
SamplerState sceneSamp : register(s0);
#define SAMPLE(uv, lod) sceneTex.SampleLevel(sceneSamp, (uv), (lod)).rgb
"#;

pub const VS_SRC: &str = r#"
float4 main(uint id : SV_VertexID) : SV_Position {
    float2 p = float2((id << 1) & 2, id & 2);
    return float4(p * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
}
"#;


pub fn scene_source() -> String {
    format!("{HLSL_PRELUDE}\n{COMMON}\n{SCENE}\nfloat4 main(float4 pos : SV_Position) : SV_Target {{ return float4(renderScene(pos.xy), 1.0); }}\n")
}

pub fn composite_source() -> String {
    format!("{HLSL_PRELUDE}\n{COMMON}\n{COMPOSITE}\nfloat4 main(float4 pos : SV_Position) : SV_Target {{ return float4(composite(pos.xy), 1.0); }}\n")
}
