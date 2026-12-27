import Image from "next/image";

import type { Visual } from "@/lib/content/schema";
import { cn, hashString, mulberry32 } from "@/lib/utils";

type Palette = {
  bg: string;
  bgAlt: string;
  accent: string;
  secondary: string;
  ink: string;
  line: string;
};

const PALETTES: Record<string, Palette> = {
  technology: {
    bg: "#0a0a0a",
    bgAlt: "#1a1a1a",
    accent: "#ffd60a",
    secondary: "#ffffff",
    ink: "#ffffff",
    line: "rgba(255,214,10,0.18)",
  },
  fashion: {
    bg: "#ffd60a",
    bgAlt: "#f0c400",
    accent: "#0a0a0a",
    secondary: "#ffffff",
    ink: "#0a0a0a",
    line: "rgba(10,10,10,0.18)",
  },
  music: {
    bg: "#0a0a0a",
    bgAlt: "#202020",
    accent: "#ffffff",
    secondary: "#ffd60a",
    ink: "#ffffff",
    line: "rgba(255,255,255,0.16)",
  },
  studio: {
    bg: "#0a0a0a",
    bgAlt: "#1c1c1c",
    accent: "#ffd60a",
    secondary: "#ffffff",
    ink: "#ffffff",
    line: "rgba(255,255,255,0.14)",
  },
  editorial: {
    bg: "#ffffff",
    bgAlt: "#f4f4ef",
    accent: "#8a6d00",
    secondary: "#0a0a0a",
    ink: "#0a0a0a",
    line: "rgba(10,10,10,0.14)",
  },
};

type ArtProps = { seed: string; palette: Palette };

function TechArt({ seed, palette }: ArtProps) {
  const random = mulberry32(hashString(seed));
  const id = `t${hashString(`${seed}-tech`).toString(36)}`;
  const variant = hashString(`${seed}-composition`) % 3;
  const cx =
    variant === 1
      ? 250 + random() * 80
      : variant === 2
        ? 540 + random() * 80
        : 480 + random() * 90;
  const cy =
    variant === 1
      ? 300 + random() * 60
      : variant === 2
        ? 430 + random() * 60
        : 350 + random() * 80;
  const radius = 150 + variant * 22 + random() * 60;
  const bars = Array.from({ length: 26 }, () => 12 + random() * 90);
  const ticks = Array.from({ length: 8 }, (_, index) => ({
    x: 70 + index * 92,
    h: 8 + random() * 22,
  }));

  return (
    <svg
      viewBox="0 0 800 1000"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.9" />
          <stop offset="55%" stopColor={palette.accent} stopOpacity="0.24" />
          <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.bg} stopOpacity="0" />
          <stop offset="100%" stopColor={palette.bg} stopOpacity="1" />
        </linearGradient>
        <pattern
          id={`${id}-grid`}
          width="50"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 50 0 L 0 0 0 50"
            fill="none"
            stroke={palette.line}
            strokeWidth="1"
          />
        </pattern>
      </defs>

      <rect width="800" height="1000" fill={palette.bg} />
      <rect width="800" height="1000" fill={`url(#${id}-grid)`} />
      <circle
        cx={cx}
        cy={cy}
        r={radius * 2.1}
        fill={`url(#${id}-glow)`}
        opacity="0.85"
      />
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke={palette.accent}
        strokeWidth="1.2"
        opacity="0.9"
      />
      <circle
        cx={cx}
        cy={cy}
        r={radius * 0.72}
        fill="none"
        stroke={palette.accent}
        strokeWidth="0.8"
        opacity="0.45"
      />
      <circle
        cx={cx}
        cy={cy}
        r={radius * 0.4}
        fill={palette.accent}
        opacity="0.16"
      />
      <circle cx={cx} cy={cy} r="3" fill={palette.accent} />

      {variant === 1 ? (
        <g fill="none" stroke={palette.accent} opacity="0.42">
          <rect
            x={cx - radius * 1.45}
            y={cy - radius * 1.45}
            width={radius * 2.9}
            height={radius * 2.9}
            transform={`rotate(18 ${cx} ${cy})`}
          />
          <rect
            x={cx - radius * 1.7}
            y={cy - radius * 1.7}
            width={radius * 3.4}
            height={radius * 3.4}
            transform={`rotate(18 ${cx} ${cy})`}
            strokeDasharray="2 10"
            opacity="0.5"
          />
        </g>
      ) : null}

      {variant === 2 ? (
        <g>
          <rect
            x="60"
            y="250"
            width="250"
            height="330"
            fill={palette.bgAlt}
            opacity="0.55"
          />
          <rect
            x="60"
            y="250"
            width="250"
            height="330"
            fill="none"
            stroke={palette.line}
          />
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <rect
              key={index}
              x="60"
              y={290 + index * 44}
              width={index % 2 === 0 ? 250 : 170}
              height="1"
              fill={palette.secondary}
              opacity="0.35"
            />
          ))}
          <text
            x="78"
            y="540"
            fill={palette.accent}
            style={{ font: "400 9px var(--font-mono)", letterSpacing: "2px" }}
          >
            READ / WRITE / REPEAT
          </text>
        </g>
      ) : null}

      <path
        d={`M 40 ${cy + radius * 0.55} L 800 ${cy - radius * 0.35}`}
        stroke={palette.secondary}
        strokeWidth="0.8"
        opacity="0.5"
      />
      <path
        d={`M ${cx - radius * 1.35} 780 Q ${cx} ${640 + random() * 100} ${cx + radius * 1.5} 820`}
        fill="none"
        stroke={palette.secondary}
        strokeWidth="1"
        opacity="0.35"
      />

      <g transform="translate(0 690)">
        {bars.map((height, index) => (
          <rect
            key={index}
            x={60 + index * 26}
            y={90 - height}
            width={index % 5 === 0 ? 9 : 3}
            height={height}
            fill={index % 5 === 0 ? palette.accent : palette.secondary}
            opacity={index % 5 === 0 ? 0.9 : 0.45}
          />
        ))}
        <rect x="60" y="94" width="668" height="1" fill={palette.line} />
      </g>

      <g transform="translate(60 60)">
        {ticks.map((tick, index) => (
          <rect
            key={index}
            x={tick.x}
            y="0"
            width="1"
            height={tick.h}
            fill={palette.accent}
            opacity="0.5"
          />
        ))}
        <text
          x="0"
          y="34"
          fill={palette.ink}
          opacity="0.66"
          style={{ font: "500 10px var(--font-mono)", letterSpacing: "2px" }}
        >
          arrab / TECHNOLOGY
        </text>
        <text
          x="0"
          y="52"
          fill={palette.accent}
          opacity="0.7"
          style={{ font: "400 9px var(--font-mono)", letterSpacing: "1.6px" }}
        >
          {`SIGNAL ${String(Math.round(random() * 99)).padStart(2, "0")} — ROOM 01`}
        </text>
      </g>

      <text
        x="60"
        y="955"
        fill={palette.ink}
        opacity="0.32"
        style={{ font: "400 10px var(--font-mono)", letterSpacing: "2.4px" }}
      >
        {seed.replaceAll("-", " ").toUpperCase()}
      </text>
      <rect
        x="0"
        y="0"
        width="800"
        height="1000"
        fill={`url(#${id}-fade)`}
        opacity="0.18"
      />
    </svg>
  );
}

function FashionArt({ seed, palette }: ArtProps) {
  const random = mulberry32(hashString(seed));
  const id = `f${hashString(`${seed}-fashion`).toString(36)}`;
  const variant = hashString(`${seed}-composition`) % 3;
  const folds = Array.from({ length: 7 }, (_, index) => {
    const y = 130 + index * 110 + random() * 40;
    const bend = 100 + random() * 160;
    return `M 60 ${y} C 240 ${y - bend * 0.4}, 540 ${y + bend * 0.4}, 760 ${y - 30}`;
  });
  const ellipses = Array.from({ length: variant === 0 ? 3 : 2 }, () => ({
    x: 280 + random() * 240,
    y: 260 + random() * 260,
    rx: 150 + random() * 120,
    ry: 260 + random() * 160,
    rotation: -24 + random() * 48,
  }));

  return (
    <svg
      viewBox="0 0 800 1000"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-soft`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.95" />
          <stop
            offset="100%"
            stopColor={palette.secondary}
            stopOpacity="0.28"
          />
        </linearGradient>
        <radialGradient id={`${id}-shade`} cx="35%" cy="20%" r="80%">
          <stop offset="0%" stopColor={palette.secondary} stopOpacity="0.35" />
          <stop offset="100%" stopColor={palette.bgAlt} stopOpacity="0.95" />
        </radialGradient>
      </defs>

      <rect width="800" height="1000" fill={palette.bg} />
      <rect width="800" height="1000" fill={`url(#${id}-shade)`} />

      <g>
        {ellipses.map((item, index) => (
          <ellipse
            key={index}
            cx={item.x}
            cy={item.y}
            rx={item.rx}
            ry={item.ry}
            transform={`rotate(${item.rotation} ${item.x} ${item.y})`}
            fill={`url(#${id}-soft)`}
            opacity={0.34 + index * 0.12}
            style={{ mixBlendMode: "screen" }}
          />
        ))}
      </g>

      <rect
        x="520"
        y="120"
        width="120"
        height="760"
        fill={palette.bgAlt}
        opacity="0.5"
      />
      {variant === 0 ? (
        <line
          x1="580"
          y1="120"
          x2="580"
          y2="880"
          stroke={palette.accent}
          strokeWidth="1"
          strokeDasharray="3 9"
          opacity="0.75"
        />
      ) : null}

      {variant === 1 ? (
        <g>
          {[70, 270, 470].map((x, index) => (
            <g key={x}>
              <rect
                x={x}
                y={180 + index * 26}
                width="190"
                height={620 - index * 40}
                fill={palette.bgAlt}
                opacity={0.45 + index * 0.08}
              />
              <rect
                x={x}
                y={180 + index * 26}
                width="190"
                height={620 - index * 40}
                fill="none"
                stroke={palette.accent}
                opacity="0.3"
              />
              <line
                x1={x + 20}
                y1={200 + index * 26}
                x2={x + 20}
                y2={790 - index * 40}
                stroke={palette.accent}
                strokeDasharray="2 10"
                opacity="0.55"
              />
            </g>
          ))}
        </g>
      ) : null}

      {variant === 2 ? (
        <g>
          <circle
            cx="560"
            cy="300"
            r="230"
            fill={palette.accent}
            opacity="0.16"
          />
          <circle
            cx="560"
            cy="300"
            r="230"
            fill="none"
            stroke={palette.accent}
            opacity="0.4"
          />
          {[0, 1, 2, 3, 4].map((index) => (
            <line
              key={index}
              x1="60"
              y1={650 + index * 26}
              x2={740 - index * 30}
              y2={650 + index * 26}
              stroke={palette.accent}
              opacity={0.28 - index * 0.04}
            />
          ))}
        </g>
      ) : null}

      <g fill="none" stroke={palette.secondary} strokeWidth="0.8" opacity="0.4">
        {folds.map((path, index) => (
          <path key={index} d={path} />
        ))}
      </g>

      <g transform="translate(60 60)">
        <text
          x="0"
          y="30"
          fill={palette.ink}
          opacity="0.7"
          style={{ font: "500 10px var(--font-mono)", letterSpacing: "2px" }}
        >
          arrab / FASHION
        </text>
        <text
          x="0"
          y="48"
          fill={palette.accent}
          opacity="0.85"
          style={{ font: "400 9px var(--font-mono)", letterSpacing: "1.6px" }}
        >
          STUDY — ROOM 02
        </text>
      </g>

      <g transform="translate(60 930)">
        <text
          x="0"
          y="0"
          fill={palette.ink}
          opacity="0.4"
          style={{ font: "400 10px var(--font-mono)", letterSpacing: "2.4px" }}
        >
          {seed.replaceAll("-", " ").toUpperCase()}
        </text>
        <line
          x1="0"
          y1="14"
          x2="220"
          y2="14"
          stroke={palette.accent}
          strokeWidth="1"
          opacity="0.5"
        />
      </g>
    </svg>
  );
}

function MusicArt({ seed, palette }: ArtProps) {
  const random = mulberry32(hashString(seed));
  const id = `m${hashString(`${seed}-music`).toString(36)}`;
  const variant = hashString(`${seed}-composition`) % 3;
  const cx = variant === 1 ? 440 + random() * 90 : 430 + random() * 120;
  const cy = variant === 1 ? 400 + random() * 60 : 360 + random() * 80;
  const bars = Array.from({ length: 52 }, () => 6 + random() * 84);
  const rings = [0.2, 0.34, 0.48, 0.62, 0.78, 0.95];
  const wave = Array.from({ length: 58 }, (_, index) => {
    const envelope = Math.sin((index / 57) * Math.PI);
    return 8 + envelope * (40 + random() * 190);
  });

  return (
    <svg
      viewBox="0 0 800 1000"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.34" />
          <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.bg} stopOpacity="0" />
          <stop offset="100%" stopColor={palette.bg} stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <rect width="800" height="1000" fill={palette.bg} />
      <rect
        x="0"
        y="0"
        width="800"
        height={variant === 2 ? 1000 : 560}
        fill={palette.bgAlt}
        opacity={variant === 2 ? 0.22 : 0.55}
      />
      <circle cx={cx} cy={cy} r="430" fill={`url(#${id}-glow)`} />

      {variant === 0 ? (
        <g fill="none" stroke={palette.secondary} strokeWidth="1">
          {rings.map((scale, index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={120 + scale * 260}
              opacity={0.5 - index * 0.055}
              strokeDasharray={index % 2 === 0 ? "0" : "2 10"}
            />
          ))}
        </g>
      ) : null}

      {variant === 1 ? (
        <g>
          <circle cx={cx} cy={cy} r="300" fill={palette.bg} opacity="0.85" />
          <circle
            cx={cx}
            cy={cy}
            r="300"
            fill="none"
            stroke={palette.secondary}
            strokeWidth="1"
            opacity="0.45"
          />
          {Array.from({ length: 9 }, (_, index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={110 + index * 20 + random() * 6}
              fill="none"
              stroke={palette.secondary}
              strokeWidth={index === 7 ? 1.4 : 0.7}
              opacity={0.34 - index * 0.02}
              strokeDasharray={index % 3 === 0 ? "1 7" : undefined}
            />
          ))}
          <circle cx={cx} cy={cy} r="64" fill={palette.accent} opacity="0.9" />
          <circle cx={cx} cy={cy} r="7" fill={palette.bg} />
          <g
            transform={`translate(${cx + 330} ${cy - 210})`}
            fill="none"
            stroke={palette.accent}
            strokeWidth="1"
            opacity="0.6"
          >
            {Array.from({ length: 12 }, (_, index) => (
              <line
                key={index}
                x1="0"
                y1={index * 18}
                x2={26 + (index % 3) * 14}
                y2={index * 18}
              />
            ))}
          </g>
        </g>
      ) : null}

      {variant === 2 ? (
        <g>
          <line
            x1="30"
            y1={cy}
            x2="770"
            y2={cy}
            stroke={palette.accent}
            strokeWidth="0.8"
            opacity="0.5"
          />
          {wave.map((height, index) => (
            <rect
              key={index}
              x={38 + index * 12.6}
              y={cy - height}
              width={index % 6 === 0 ? 5 : 2}
              height={height * 2}
              fill={index % 6 === 0 ? palette.accent : palette.secondary}
              opacity={index % 6 === 0 ? 0.85 : 0.3}
            />
          ))}
          {[0, 1, 2, 3].map((index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={26 + index * 34}
              fill="none"
              stroke={palette.accent}
              opacity={0.22 - index * 0.04}
            />
          ))}
        </g>
      ) : null}

      <circle cx={cx} cy={cy} r="9" fill={palette.accent} />
      <circle
        cx={cx}
        cy={cy}
        r="42"
        fill="none"
        stroke={palette.accent}
        strokeWidth="1.4"
        opacity="0.8"
      />
      <path
        d={`M ${cx} ${cy} L ${cx + 250} ${cy - 150}`}
        stroke={palette.accent}
        strokeWidth="1.2"
        opacity="0.7"
      />

      <g transform="translate(0 720)">
        {bars.map((height, index) => (
          <rect
            key={index}
            x={50 + index * 13.6}
            y={(index % 2 === 0 ? 70 : 92) - height}
            width={index % 4 === 0 ? 5 : 2}
            height={height}
            fill={index % 4 === 0 ? palette.accent : palette.secondary}
            opacity={index % 4 === 0 ? 0.92 : 0.42}
          />
        ))}
        <line
          x1="50"
          y1="96"
          x2="750"
          y2="96"
          stroke={palette.line}
          strokeWidth="1"
        />
      </g>

      <g transform="translate(60 60)">
        <text
          x="0"
          y="30"
          fill={palette.ink}
          opacity="0.7"
          style={{ font: "500 10px var(--font-mono)", letterSpacing: "2px" }}
        >
          arrab / MUSIC
        </text>
        <text
          x="0"
          y="48"
          fill={palette.accent}
          opacity="0.85"
          style={{ font: "400 9px var(--font-mono)", letterSpacing: "1.6px" }}
        >
          {`LISTEN — ROOM 03 — ${String(Math.round(60 + random() * 80))} BPM`}
        </text>
      </g>

      <text
        x="60"
        y="955"
        fill={palette.ink}
        opacity="0.36"
        style={{ font: "400 10px var(--font-mono)", letterSpacing: "2.4px" }}
      >
        {seed.replaceAll("-", " ").toUpperCase()}
      </text>
      <rect
        x="0"
        y="620"
        width="800"
        height="380"
        fill={`url(#${id}-fade)`}
        opacity="0.25"
      />
    </svg>
  );
}

function EditorialArt({ seed, palette }: ArtProps) {
  const random = mulberry32(hashString(seed));
  const id = `e${hashString(`${seed}-editorial`).toString(36)}`;
  const cx = 520 + random() * 80;
  const cy = 300 + random() * 120;

  return (
    <svg
      viewBox="0 0 800 1000"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`${id}-grid`}
          width="80"
          height="80"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 80 0 L 0 0 0 80"
            fill="none"
            stroke={palette.line}
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="800" height="1000" fill={palette.bg} />
      <rect width="800" height="1000" fill={`url(#${id}-grid)`} />
      <rect x="60" y="200" width="330" height="440" fill={palette.secondary} />
      <circle cx={cx} cy={cy} r="170" fill={palette.accent} />
      <line
        x1="60"
        y1="760"
        x2="740"
        y2="760"
        stroke={palette.secondary}
        strokeWidth="1.4"
      />
      <line
        x1="60"
        y1="80"
        x2="740"
        y2="80"
        stroke={palette.secondary}
        strokeWidth="1.4"
      />
      <rect x="60" y="740" width="8" height="8" fill={palette.secondary} />
      <rect x="732" y="740" width="8" height="8" fill={palette.accent} />

      <text
        x="60"
        y="172"
        fill={palette.secondary}
        style={{ font: "400 120px var(--font-serif)", letterSpacing: "-6px" }}
      >
        A
      </text>
      <text
        x="62"
        y="130"
        fill={palette.secondary}
        style={{ font: "500 10px var(--font-mono)", letterSpacing: "2px" }}
      >
        arrab / JOURNAL
      </text>
      <text
        x="60"
        y="860"
        fill={palette.secondary}
        style={{ font: "400 24px var(--font-serif)", letterSpacing: "-0.5px" }}
      >
        {seed.replaceAll("-", " ")}
      </text>
      <text
        x="60"
        y="892"
        fill={palette.secondary}
        opacity="0.55"
        style={{ font: "400 9px var(--font-mono)", letterSpacing: "2px" }}
      >
        STUDIO NOTES — VOL. 01
      </text>
    </svg>
  );
}

function StudioArt({ seed, palette }: ArtProps) {
  const random = mulberry32(hashString(seed));
  const id = `s${hashString(`${seed}-studio`).toString(36)}`;

  return (
    <svg
      viewBox="0 0 800 1000"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.5" />
          <stop offset="100%" stopColor={palette.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="1000" fill={palette.bg} />
      <circle cx="400" cy="420" r="360" fill={`url(#${id}-glow)`} />
      <circle
        cx="400"
        cy="420"
        r="250"
        fill="none"
        stroke={palette.accent}
        strokeWidth="1.2"
        opacity="0.6"
      />
      <circle
        cx="400"
        cy="420"
        r="180"
        fill="none"
        stroke={palette.secondary}
        strokeWidth="1"
        opacity="0.25"
      />
      <line
        x1="0"
        y1="420"
        x2="800"
        y2="420"
        stroke={palette.secondary}
        strokeWidth="0.8"
        opacity="0.3"
      />
      <line
        x1="400"
        y1="0"
        x2="400"
        y2="1000"
        stroke={palette.secondary}
        strokeWidth="0.8"
        opacity="0.3"
      />
      <text
        x="60"
        y="80"
        fill={palette.ink}
        opacity="0.7"
        style={{ font: "500 10px var(--font-mono)", letterSpacing: "2px" }}
      >
        arrab / STUDIO
      </text>
      <text
        x="60"
        y="900"
        fill={palette.ink}
        style={{ font: "400 120px var(--font-serif)", letterSpacing: "-6px" }}
      >
        Arrab
      </text>
      <text
        x="62"
        y="936"
        fill={palette.accent}
        opacity="0.8"
        style={{ font: "400 9px var(--font-mono)", letterSpacing: "2.4px" }}
      >
        {`THREE ROOMS — ${String(Math.round(random() * 9) + 1).padStart(2, "0")} FILES OPEN`}
      </text>
    </svg>
  );
}

function StudioArtwork({ visual }: { visual: Visual }) {
  const palette = PALETTES[visual.art] ?? PALETTES.studio;
  const props = { seed: visual.seed || "arrab", palette };

  switch (visual.art) {
    case "technology":
      return <TechArt {...props} />;
    case "fashion":
      return <FashionArt {...props} />;
    case "music":
      return <MusicArt {...props} />;
    case "editorial":
      return <EditorialArt {...props} />;
    default:
      return <StudioArt {...props} />;
  }
}

export function VisualFrame({
  visual,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  imageClassName,
}: {
  visual: Visual;
  className?: string;
  sizes?: string;
  priority?: boolean;
  imageClassName?: string;
}) {
  if (visual.image) {
    const isLocal = visual.image.startsWith("/");
    return (
      <div className={cn("relative overflow-hidden bg-paper-2", className)}>
        {isLocal ? (
          <Image
            src={visual.image}
            alt={visual.alt || ""}
            fill
            sizes={sizes}
            priority={priority}
            className={cn("object-cover", imageClassName)}
          />
        ) : (
          // External uploads are owner-provided; next/image needs a configured host.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={visual.image}
            alt={visual.alt || ""}
            loading={priority ? "eager" : "lazy"}
            className={cn(
              "absolute inset-0 h-full w-full object-cover",
              imageClassName,
            )}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={cn("relative overflow-hidden bg-ink", className)}
      role={visual.alt ? "img" : undefined}
      aria-label={visual.alt || undefined}
      aria-hidden={visual.alt ? undefined : true}
    >
      <div className="absolute inset-0 transition-transform duration-900 ease-studio group-hover:scale-[1.025]">
        <StudioArtwork visual={visual} />
      </div>
    </div>
  );
}
