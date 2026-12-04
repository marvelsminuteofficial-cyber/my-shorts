import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DRYLY } from "../../components/DrylyMascot";

export const FONT_DISPLAY = "Inter, 'Arial Black', Arial, sans-serif";
export const FONT_MONO = "'FreeMono', 'Courier New', monospace";

/* ------------------------------------------------------------------ paper */

export const PaperBase: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: DRYLY.paper }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.075, mixBlendMode: "multiply" }}>
      <filter id="dryly-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={4} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#dryly-grain)" />
    </svg>
    <div style={{ position: "absolute", inset: 34, border: `2px solid ${DRYLY.ink}`, opacity: 0.28 }} />
    {[
      [34, 34],
      [1046, 34],
      [34, 1886],
      [1046, 1886],
    ].map(([x, y]) => (
      <div key={`${x}-${y}`} style={{ position: "absolute", left: x - 9, top: y - 9, width: 18, height: 18 }}>
        <div style={{ position: "absolute", left: 8, top: 0, width: 2, height: 18, background: DRYLY.ink, opacity: 0.35 }} />
        <div style={{ position: "absolute", left: 0, top: 8, width: 18, height: 2, background: DRYLY.ink, opacity: 0.35 }} />
      </div>
    ))}
    {children}
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ type */

export const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = DRYLY.ink }) => (
  <div
    style={{
      display: "inline-block",
      backgroundColor: color,
      color: DRYLY.paper,
      fontFamily: FONT_DISPLAY,
      fontWeight: 900,
      fontSize: 27,
      letterSpacing: 3.4,
      padding: "8px 16px 7px",
      border: `3px solid ${DRYLY.ink}`,
    }}
  >
    {children}
  </div>
);

export const Headline: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({
  children,
  size = 78,
  color = DRYLY.ink,
}) => (
  <div
    style={{
      fontFamily: FONT_DISPLAY,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 0.98,
      letterSpacing: -1.6,
      color,
      textTransform: "uppercase",
    }}
  >
    {children}
  </div>
);

export const Body: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 32 }) => (
  <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: size, lineHeight: 1.28, color: DRYLY.ink, opacity: 0.88 }}>
    {children}
  </div>
);

export const SourceLine: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      right: 64,
      bottom: 40,
      fontFamily: FONT_MONO,
      fontWeight: 700,
      fontSize: 20,
      letterSpacing: 1.2,
      color: DRYLY.ink,
      opacity: 0.62,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ props */

export const EvidenceCard: React.FC<{
  children: React.ReactNode;
  rotate?: number;
  tone?: "cream" | "manila" | "plum";
  style?: React.CSSProperties;
}> = ({ children, rotate = 0, tone = "cream", style }) => {
  const bg = tone === "plum" ? DRYLY.ink : tone === "manila" ? DRYLY.manila : DRYLY.chalk;
  const fg = tone === "plum" ? DRYLY.paper : DRYLY.ink;
  return (
    <div
      style={{
        backgroundColor: bg,
        color: fg,
        border: `4px solid ${DRYLY.ink}`,
        boxShadow: `10px 12px 0 ${DRYLY.ink}22`,
        transform: `rotate(${rotate}deg)`,
        padding: 26,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Pin: React.FC<{ x: number; y: number; size?: number; color?: string }> = ({ x, y, size = 30, color = DRYLY.red }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: 9 }}>
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: color,
        border: `4px solid ${DRYLY.ink}`,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: size * 0.2,
          top: size * 0.16,
          width: size * 0.18,
          height: size * 0.18,
          borderRadius: "50%",
          backgroundColor: DRYLY.chalk,
          opacity: 0.8,
        }}
      />
    </div>
    <div style={{ position: "absolute", left: size / 2 - 2, top: size - 2, width: 4, height: size * 0.45, backgroundColor: DRYLY.ink, opacity: 0.7 }} />
  </div>
);

export const Stamp: React.FC<{ children: React.ReactNode; x?: number; y?: number; rotate?: number; scale?: number }> = ({
  children,
  x = 720,
  y = 1240,
  rotate = -9,
  scale = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `rotate(${rotate}deg) scale(${scale})`,
      border: `7px solid ${DRYLY.red}`,
      color: DRYLY.red,
      fontFamily: FONT_DISPLAY,
      fontWeight: 900,
      fontSize: 54,
      letterSpacing: 3,
      padding: "8px 20px",
      opacity: 0.9,
      mixBlendMode: "multiply",
    }}
  >
    {children}
  </div>
);

export const DashedRoute: React.FC<{ d: string; color?: string; width?: number; progress?: number }> = ({
  d,
  color = DRYLY.red,
  width = 8,
  progress = 1,
}) => {
  const len = 1200;
  return (
    <svg
      viewBox="0 0 952 700"
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray="18 14"
        strokeDashoffset={len * (1 - progress)}
        opacity={0.95}
      />
    </svg>
  );
};

export const Polaroid: React.FC<{
  children: React.ReactNode;
  caption: string;
  rotate?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({ children, caption, rotate = -4, width = 430, style }) => (
  <div
    style={{
      width,
      backgroundColor: DRYLY.chalk,
      border: `4px solid ${DRYLY.ink}`,
      padding: "18px 18px 0",
      boxShadow: `8px 10px 0 ${DRYLY.ink}22`,
      transform: `rotate(${rotate}deg)`,
      ...style,
    }}
  >
    <div style={{ height: width * 0.78, border: `3px solid ${DRYLY.ink}`, overflow: "hidden", position: "relative", backgroundColor: DRYLY.manila }}>
      {children}
    </div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 27, padding: "12px 4px 20px", color: DRYLY.ink }}>{caption}</div>
  </div>
);

/* ------------------------------------------------------------------ atlas */

type Tile = { x: number; y: number; h: number; water?: boolean };

const GRID: Tile[] = [
  { x: 0, y: 0, h: 2 }, { x: 1, y: 0, h: 2 }, { x: 2, y: 0, h: 3 }, { x: 3, y: 0, h: 4 }, { x: 4, y: 0, h: 3 }, { x: 5, y: 0, h: 2 }, { x: 6, y: 0, h: 1 },
  { x: 0, y: 1, h: 1 }, { x: 1, y: 1, h: 2 }, { x: 2, y: 1, h: 3 }, { x: 3, y: 1, h: 5 }, { x: 4, y: 1, h: 4 }, { x: 5, y: 1, h: 2 }, { x: 6, y: 1, h: 1 },
  { x: 0, y: 2, h: 0, water: true }, { x: 1, y: 2, h: 1 }, { x: 2, y: 2, h: 2 }, { x: 3, y: 2, h: 3 }, { x: 4, y: 2, h: 3 }, { x: 5, y: 2, h: 2 }, { x: 6, y: 2, h: 1 },
  { x: 0, y: 3, h: 0, water: true }, { x: 1, y: 3, h: 0, water: true }, { x: 2, y: 3, h: 1 }, { x: 3, y: 3, h: 2 }, { x: 4, y: 3, h: 2 }, { x: 5, y: 3, h: 1 }, { x: 6, y: 3, h: 1 },
  { x: 0, y: 4, h: 0, water: true }, { x: 1, y: 4, h: 0, water: true }, { x: 2, y: 4, h: 0, water: true }, { x: 3, y: 4, h: 1 }, { x: 4, y: 4, h: 1 }, { x: 5, y: 4, h: 1 }, { x: 6, y: 4, h: 0, water: true },
];

const TW = 116;
const TH = 58;
const CX = 390;
const CY = 160;
const HH = 26;

const iso = (x: number, y: number, z: number) => ({
  X: CX + (x - y) * (TW / 2),
  Y: CY + (x + y) * (TH / 2) - z * HH,
});

const diamond = (x: number, y: number, z: number) => {
  const a = iso(x, y, z);
  const b = iso(x + 1, y, z);
  const c = iso(x + 1, y + 1, z);
  const d = iso(x, y + 1, z);
  return `M ${a.X} ${a.Y} L ${b.X} ${b.Y} L ${c.X} ${c.Y} L ${d.X} ${d.Y} Z`;
};

const PLINTH_Z = -1.15;
const PLINTH_OVERHANG = 0.22;

/**
 * Solid base slab under the low-poly terrain. The tiles extrude from z=0, so
 * without this they read as floating diamonds; the plinth gives the atlas the
 * look of a physical model sitting on the evidence board.
 */
const AtlasPlinth: React.FC = () => {
  const x0 = -PLINTH_OVERHANG;
  const y0 = -PLINTH_OVERHANG;
  const x1 = 7 + PLINTH_OVERHANG;
  const y1 = 5 + PLINTH_OVERHANG;
  const a = iso(x0, y0, 0);
  const b = iso(x1, y0, 0);
  const c = iso(x1, y1, 0);
  const d = iso(x0, y1, 0);
  const b0 = iso(x1, y0, PLINTH_Z);
  const c0 = iso(x1, y1, PLINTH_Z);
  const d0 = iso(x0, y1, PLINTH_Z);
  return (
    <g>
      {/* top face: a thin manila lip shows around the terrain */}
      <path
        d={`M ${a.X} ${a.Y} L ${b.X} ${b.Y} L ${c.X} ${c.Y} L ${d.X} ${d.Y} Z`}
        fill={DRYLY.manila}
        stroke={DRYLY.ink}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* right face */}
      <path
        d={`M ${b.X} ${b.Y} L ${c.X} ${c.Y} L ${c0.X} ${c0.Y} L ${b0.X} ${b0.Y} Z`}
        fill={DRYLY.cork}
        stroke={DRYLY.ink}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* left face, one shade darker so the slab reads as solid */}
      <path
        d={`M ${d.X} ${d.Y} L ${c.X} ${c.Y} L ${c0.X} ${c0.Y} L ${d0.X} ${d0.Y} Z`}
        fill={DRYLY.manila}
        stroke={DRYLY.ink}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d={`M ${d.X} ${d.Y} L ${c.X} ${c.Y} L ${c0.X} ${c0.Y} L ${d0.X} ${d0.Y} Z`}
        fill={DRYLY.ink}
        opacity={0.12}
      />
    </g>
  );
};

export const AtlasPlate: React.FC<{ labels?: string[]; progress?: number }> = ({ labels = [], progress = 1 }) => {
  const frame = useCurrentFrame();
  const routeP = Math.min(1, Math.max(0, progress));
  return (
    <svg viewBox="0 0 900 640" width="100%" height="100%" style={{ display: "block" }}>
      <rect x={0} y={0} width={900} height={640} fill={DRYLY.paper} />
      <g opacity={0.55} stroke={DRYLY.ink} strokeWidth={1}>
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`a${i}`} x1={410 + i * 56} y1={120 - i * 28} x2={410 - 160 + i * 56} y2={440 - i * 28} />
        ))}
      </g>
      <AtlasPlinth />
      {GRID.filter((t) => !t.water).map((t) => {
        const top = diamond(t.x, t.y, t.h);
        const a = iso(t.x, t.y, t.h);
        const b = iso(t.x + 1, t.y, t.h);
        const c = iso(t.x + 1, t.y + 1, t.h);
        const d = iso(t.x, t.y + 1, t.h);
        const a0 = iso(t.x, t.y, 0);
        const b0 = iso(t.x + 1, t.y, 0);
        const d0 = iso(t.x, t.y + 1, 0);
        return (
          <g key={`t${t.x}-${t.y}`}>
            <path d={`M ${a.X} ${a.Y} L ${b.X} ${b.Y} L ${b0.X} ${b0.Y} L ${a0.X} ${a0.Y} Z`} fill={DRYLY.cork} stroke={DRYLY.ink} strokeWidth={2.5} />
            <path d={`M ${a.X} ${a.Y} L ${d.X} ${d.Y} L ${d0.X} ${d0.Y} L ${a0.X} ${a0.Y} Z`} fill={DRYLY.manila} stroke={DRYLY.ink} strokeWidth={2.5} />
            <path d={top} fill={t.h >= 4 ? DRYLY.paper : DRYLY.manila} stroke={DRYLY.ink} strokeWidth={2.5} />
            {t.h >= 4 && <path d={`M ${a.X} ${a.Y} L ${c.X} ${c.Y}`} stroke={DRYLY.ink} strokeWidth={1.2} opacity={0.35} />}
          </g>
        );
      })}
      {GRID.filter((t) => t.water).map((t) => (
        <g key={`w${t.x}-${t.y}`}>
          <path d={diamond(t.x, t.y, 0)} fill={DRYLY.teal} stroke={DRYLY.ink} strokeWidth={2.5} opacity={0.9} />
          <path d={`M ${iso(t.x + 0.2, t.y + 0.5, 0).X} ${iso(t.x + 0.2, t.y + 0.5, 0).Y} q 24 -8 48 0`} fill="none" stroke={DRYLY.paper} strokeWidth={2} opacity={0.5} />
        </g>
      ))}
      <path
        d={`M ${iso(0.5, 0.5, 2).X} ${iso(0.5, 0.5, 2).Y} L ${iso(2.5, 1.5, 4).X} ${iso(2.5, 1.5, 4).Y} L ${iso(4.2, 2.4, 3).X} ${iso(4.2, 2.4, 3).Y} L ${iso(5.6, 3.6, 1).X} ${iso(5.6, 3.6, 1).Y}`}
        fill="none"
        stroke={DRYLY.red}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray="20 14"
        strokeDashoffset={420 * (1 - routeP)}
      />
      <g transform={`translate(${iso(0.5, 0.5, 2).X - 14} ${iso(0.5, 0.5, 2).Y - 26})`}>
        <circle cx={14} cy={14} r={14} fill={DRYLY.red} stroke={DRYLY.ink} strokeWidth={4} />
        <circle cx={9} cy={9} r={3} fill={DRYLY.chalk} opacity={0.8} />
      </g>
      <g transform={`translate(${iso(5.6, 3.6, 1).X - 10} ${iso(5.6, 3.6, 1).Y - 32})`}>
        <path d="M0 20 L12 0 L24 20 Z" fill={DRYLY.red} stroke={DRYLY.ink} strokeWidth={3} />
      </g>
      {labels.slice(0, 3).map((label, i) => {
        const p = [
          { x: 86, y: 96 },
          { x: 560, y: 150 },
          { x: 470, y: 470 },
        ][i];
        return (
          <g key={label}>
            <line x1={p.x + 18} y1={p.y + 12} x2={p.x + 104} y2={p.y + 52} stroke={DRYLY.ink} strokeWidth={2} />
            <circle cx={p.x + 104} cy={p.y + 52} r={5} fill={DRYLY.red} stroke={DRYLY.ink} strokeWidth={2} />
            <rect x={p.x - 12} y={p.y - 16} width={Math.max(150, label.length * 15 + 24)} height={40} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={3} />
            <text x={p.x} y={p.y + 11} fontFamily={FONT_MONO} fontWeight={700} fontSize={20} fill={DRYLY.ink}>
              {label}
            </text>
          </g>
        );
      })}
      <g opacity={0.7 + 0.05 * Math.sin(frame / 14)}>
        <rect x={744} y={542} width={110} height={54} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={3} />
        <line x1={758} y1={570} x2={840} y2={570} stroke={DRYLY.ink} strokeWidth={4} />
        <text x={758} y={560} fontFamily={FONT_MONO} fontWeight={700} fontSize={17} fill={DRYLY.ink}>10 MI</text>
      </g>
      <g transform="translate(806 78)">
        <path d="M0 34 L18 0 L36 34 Z" fill={DRYLY.ink} />
        <text x={11} y={56} fontFamily={FONT_MONO} fontWeight={700} fontSize={20} fill={DRYLY.ink}>N</text>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ cutaway */

export const CutawayPlate: React.FC<{ labels?: string[] }> = ({ labels = [] }) => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame % 150, [0, 40, 110, 150], [0, 16, 16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 900 620" width="100%" height="100%" style={{ display: "block" }}>
      <rect width={900} height={620} fill={DRYLY.paper} />
      <g transform={`translate(120 ${170 - lift})`}>
        {[0, 1, 2].map((floor) => {
          const y = floor * 110;
          return (
            <g key={floor}>
              <path d={`M 0 ${y} L 260 ${y} L 430 ${y - 96} L 170 ${y - 96} Z`} fill={DRYLY.manila} stroke={DRYLY.ink} strokeWidth={4} />
              <path d={`M 0 ${y} L 260 ${y} L 260 ${y + 78} L 0 ${y + 78} Z`} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={4} />
              <path d={`M 260 ${y} L 430 ${y - 96} L 430 ${y - 18} L 260 ${y + 78} Z`} fill={DRYLY.cork} stroke={DRYLY.ink} strokeWidth={4} />
              {/* rooms */}
              <path d={`M 34 ${y + 22} L 110 ${y + 22} L 110 ${y + 64} L 34 ${y + 64} Z`} fill={DRYLY.paper} stroke={DRYLY.ink} strokeWidth={2.5} />
              <path d={`M 136 ${y + 22} L 226 ${y + 22} L 226 ${y + 64} L 136 ${y + 64} Z`} fill={DRYLY.paper} stroke={DRYLY.ink} strokeWidth={2.5} />
              <path d={`M 296 ${y - 62} L 360 ${y - 86} L 360 ${y - 50} L 296 ${y - 26} Z`} fill={DRYLY.paper} stroke={DRYLY.ink} strokeWidth={2.5} />
            </g>
          );
        })}
        <path d="M 0 298 L 260 298 L 260 376 L 0 376 Z" fill={DRYLY.ink} opacity={0.9} />
        <text x={26} y={348} fontFamily={FONT_MONO} fontWeight={700} fontSize={22} fill={DRYLY.paper}>SECTION A–A</text>
      </g>
      {labels.slice(0, 3).map((label, i) => {
        const p = [
          { x: 90, y: 84 },
          { x: 610, y: 210 },
          { x: 560, y: 420 },
        ][i];
        return (
          <g key={label}>
            <line x1={p.x + 8} y1={p.y + 10} x2={p.x + 96} y2={p.y + 46} stroke={DRYLY.ink} strokeWidth={2} />
            <circle cx={p.x + 96} cy={p.y + 46} r={5} fill={DRYLY.red} stroke={DRYLY.ink} strokeWidth={2} />
            <rect x={p.x - 14} y={p.y - 18} width={Math.max(160, label.length * 16 + 28)} height={42} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={3} />
            <text x={p.x} y={p.y + 11} fontFamily={FONT_MONO} fontWeight={700} fontSize={20} fill={DRYLY.ink}>{label}</text>
          </g>
        );
      })}
      <g transform="translate(744 520)" opacity={0.75 + 0.05 * Math.sin(frame / 12)}>
        <rect width={118} height={48} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={3} />
        <line x1={14} y1={26} x2={104} y2={26} stroke={DRYLY.ink} strokeWidth={4} />
        <text x={14} y={18} fontFamily={FONT_MONO} fontWeight={700} fontSize={16} fill={DRYLY.ink}>40 FT</text>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ layers */

export const LayersPlate: React.FC<{ labels?: string[] }> = ({ labels = [] }) => {
  const frame = useCurrentFrame();
  const spread = interpolate(frame % 160, [0, 35, 120, 160], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const strata = [
    { d: "M 110 170 L 720 170 L 790 230 L 180 230 Z", c: DRYLY.manila, label: labels[0] ?? "TOPSOIL" },
    { d: "M 110 270 L 790 270 L 820 334 L 140 334 Z", c: DRYLY.cork, label: labels[1] ?? "CLAY" },
    { d: "M 110 374 L 820 374 L 790 438 L 150 438 Z", c: DRYLY.teal, label: labels[2] ?? "AQUIFER" },
    { d: "M 120 478 L 790 478 L 760 548 L 170 548 Z", c: DRYLY.ink, label: labels[3] ?? "BEDROCK" },
  ];
  return (
    <svg viewBox="0 0 900 640" width="100%" height="100%" style={{ display: "block" }}>
      <rect width={900} height={640} fill={DRYLY.paper} />
      {strata.map((s, i) => (
        <g key={s.label} transform={`translate(0 ${-i * 18 * spread})`}>
          <path d={s.d} fill={s.c} stroke={DRYLY.ink} strokeWidth={4} opacity={i === 2 ? 0.85 : 1} />
          <path d={s.d} fill="none" stroke={DRYLY.ink} strokeWidth={1.5} opacity={0.35} transform="translate(0 8)" />
          <text x={150} y={i === 3 ? 520 : 208 + i * 104} fontFamily={FONT_MONO} fontWeight={700} fontSize={22} fill={i === 3 ? DRYLY.paper : DRYLY.ink}>
            {s.label}
          </text>
        </g>
      ))}
      <g transform="translate(760 92)">
        <line x1={0} y1={0} x2={0} y2={460} stroke={DRYLY.red} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-10} y1={i * 110} x2={10} y2={i * 110} stroke={DRYLY.red} strokeWidth={4} />
        ))}
        <text x={18} y={16} fontFamily={FONT_MONO} fontWeight={700} fontSize={18} fill={DRYLY.red}>0 FT</text>
        <text x={18} y={446} fontFamily={FONT_MONO} fontWeight={700} fontSize={18} fill={DRYLY.red}>120 FT</text>
      </g>
    </svg>
  );
};
