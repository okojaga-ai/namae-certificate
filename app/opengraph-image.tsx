import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "名前の証明書 — 自分の名前が、もっと好きになる";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OGImage() {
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
          background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* 装飾フレーム */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid rgba(212, 175, 55, 0.4)",
            borderRadius: "24px",
            padding: "60px 80px",
            background: "rgba(255, 255, 255, 0.03)",
          }}
        >
          {/* タイトル */}
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              color: "#d4af37",
              letterSpacing: "0.1em",
              marginBottom: 24,
            }}
          >
            名前の証明書
          </div>

          {/* サブタイトル */}
          <div
            style={{
              fontSize: 28,
              color: "rgba(255, 255, 255, 0.7)",
              letterSpacing: "0.15em",
            }}
          >
            自分の名前が、もっと好きになる
          </div>

          {/* 区切り線 */}
          <div
            style={{
              width: 120,
              height: 1,
              background: "rgba(212, 175, 55, 0.5)",
              margin: "32px 0",
            }}
          />

          {/* 説明 */}
          <div
            style={{
              fontSize: 20,
              color: "rgba(255, 255, 255, 0.5)",
              letterSpacing: "0.05em",
            }}
          >
            AIがあなたの名前に込められた物語を紐解きます
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
