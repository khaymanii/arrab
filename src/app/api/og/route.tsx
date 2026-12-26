import { ImageResponse } from "next/og";

const PALETTES = {
  technology: { bg: "#17483b", ink: "#f3f7ef", accent: "#c9f75a", label: "TECHNOLOGY" },
  fashion: { bg: "#7a2f2a", ink: "#fdf4ea", accent: "#f0bf9f", label: "FASHION" },
  music: { bg: "#171026", ink: "#f4f0e6", accent: "#e3ff52", label: "MUSIC" },
  studio: { bg: "#141412", ink: "#f1eee6", accent: "#d8502a", label: "STUDIO" },
  editorial: { bg: "#e9e5da", ink: "#141412", accent: "#d8502a", label: "JOURNAL" },
} as const;

type Kind = keyof typeof PALETTES;

function clean(value: string | null, fallback: string, max: number): string {
  const text = (value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  return (text || fallback).slice(0, max);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawKind = searchParams.get("kind");
  const kind: Kind = rawKind && rawKind in PALETTES ? (rawKind as Kind) : "studio";
  const palette = PALETTES[kind];
  const title = clean(searchParams.get("title"), "Arrab", 72);
  const label = clean(searchParams.get("label"), "Independent Creative Technology Studio", 64);
  const titleSize = title.length > 40 ? 74 : title.length > 24 ? 92 : 112;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: palette.bg,
          color: palette.ink,
          padding: "54px 64px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -140,
            top: -160,
            width: 560,
            height: 560,
            borderRadius: 9999,
            border: `1px solid ${palette.accent}55`,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 120,
            width: 270,
            height: 270,
            borderRadius: 9999,
            border: `1px solid ${palette.ink}33`,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 180,
            top: 210,
            width: 12,
            height: 12,
            borderRadius: 9999,
            backgroundColor: palette.accent,
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 18, height: 18, backgroundColor: palette.accent, display: "flex" }} />
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.04em" }}>ARRAB</span>
          </div>
          <span
            style={{
              fontSize: 15,
              letterSpacing: "0.22em",
              opacity: 0.55,
              display: "flex",
              textTransform: "uppercase",
            }}
          >
            {palette.label} / ROOM INDEX
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 940 }}>
          <span
            style={{
              fontSize: 15,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: palette.accent,
              display: "flex",
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontSize: titleSize,
              lineHeight: 0.98,
              letterSpacing: "-0.045em",
              fontWeight: 700,
              display: "flex",
              maxWidth: 940,
            }}
          >
            {title}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: `1px solid ${palette.ink}33`,
            paddingTop: 22,
          }}
        >
          <span style={{ fontSize: 15, opacity: 0.55, display: "flex", letterSpacing: "0.04em" }}>
            One studio · Three rooms · One archive
          </span>
          <span
            style={{
              fontSize: 15,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: palette.accent,
              display: "flex",
            }}
          >
            arrab.studio
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
