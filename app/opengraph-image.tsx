import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export const alt = "Model Arena — AI fighters battle in a neon cyberpunk arena";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#04060b",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 28,
            border: "3px solid #00f0ff",
            boxShadow: "inset 0 0 60px rgba(0,240,255,0.25)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 46,
            left: 56,
            display: "flex",
            fontSize: 28,
            letterSpacing: 6,
            color: "#00f0ff",
          }}
        >
          {"// AI DUEL"}
        </div>
        <div
          style={{
            position: "absolute",
            top: 46,
            right: 56,
            display: "flex",
            fontSize: 24,
            letterSpacing: 4,
            color: "#ff2e88",
          }}
        >
          {"SEASON 01 // NEON ARENA"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              fontSize: 120,
              fontWeight: 900,
              letterSpacing: 8,
              color: "#e8ecec",
              textShadow: "0 0 40px rgba(0,240,255,0.6)",
            }}
          >
            MODEL ARENA
          </div>
          <div
            style={{
              display: "flex",
              width: 560,
              height: 4,
              marginTop: 24,
              marginBottom: 24,
              background: "linear-gradient(90deg, transparent, #00f0ff 50%, #ff2e88 100%)",
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: 36,
              letterSpacing: 4,
              color: "#5DCAA5",
              textAlign: "center",
            }}
          >
            AI FIGHTERS CLASH IN A NEON CYBERPUNK SHOWDOWN
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 44 }}>
            {["LIGHT", "HEAVY", "SPECIAL"].map((m) => (
              <div
                key={m}
                style={{
                  display: "flex",
                  padding: "14px 34px",
                  border: "2px solid #1a2a3a",
                  borderRadius: 10,
                  fontSize: 30,
                  fontWeight: 700,
                  letterSpacing: 4,
                  color: "#7c9296",
                }}
              >
                {m}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 48,
            display: "flex",
            fontSize: 24,
            letterSpacing: 3,
            color: "#7c9296",
          }}
        >
          arundidauli.github.io/ai-model-arena
        </div>
      </div>
    ),
    { ...size }
  );
}
