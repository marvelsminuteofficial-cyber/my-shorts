import React from "react";
import { clamp01, easeInOutCubic } from "../textures";
import { STUDIO } from "../palette";

/**
 * BLUEPRINT — pale technical line work on a fine grid, dimension lines with
 * arrowheads, a dashed amber reference line, mono callouts and a title block,
 * with the mechanism actually moving: gears mesh, the piston strokes, the valve
 * turns, and the whole sheet drifts under a slow camera push.
 */

const MONO = "'FreeMono', 'Courier New', monospace";

const LINE = "#BFE9FF";
const GRID = "#1E4A6E";
const SHEET = "#06182B";

const polar = (cx: number, cy: number, radius: number, angle: number): [number, number] => [
  cx + Math.cos(angle) * radius,
  cy + Math.sin(angle) * radius,
];

const gearPath = (
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  teeth: number,
  phase = 0,
): string => {
  const points: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const base = phase + i * step;
    const a = polar(cx, cy, inner, base);
    const b = polar(cx, cy, inner, base + step * 0.42);
    const c = polar(cx, cy, outer, base + step * 0.5);
    const d = polar(cx, cy, outer, base + step * 0.92);
    points.push(`${a[0]} ${a[1]}`, `${b[0]} ${b[1]}`, `${c[0]} ${c[1]}`, `${d[0]} ${d[1]}`);
  }
  return `M ${points.join(" L ")} Z`;
};

const arrow = (x: number, y: number, angle: number, color: string) => (
  <path
    d={`M ${x} ${y} l ${Math.cos(angle - 0.34) * 22} ${Math.sin(angle - 0.34) * 22} M ${x} ${y} l ${Math.cos(angle + 0.34) * 22} ${Math.sin(angle + 0.34) * 22}`}
    stroke={color}
    strokeWidth={3}
    fill="none"
    strokeLinecap="round"
  />
);

const Callout: React.FC<{
  x: number;
  y: number;
  label: string;
  targetX: number;
  targetY: number;
  color: string;
}> = ({ x, y, label, targetX, targetY, color }) => (
  <g>
    <path d={`M ${x + 8} ${y + 12} L ${targetX} ${targetY}`} stroke={color} strokeWidth={2} opacity={0.75} />
    <circle cx={targetX} cy={targetY} r={6} fill={color} />
    <circle cx={targetX} cy={targetY} r={13} fill="none" stroke={color} strokeWidth={1.4} opacity={0.5} />
    <rect x={x - 14} y={y - 24} width={Math.max(196, label.length * 15 + 30)} height={40} fill={SHEET} stroke={color} strokeWidth={2} />
    <text x={x} y={y + 4} fontFamily={MONO} fontSize={19} fill={color} letterSpacing={1.2}>
      {label}
    </text>
  </g>
);

export type BlueprintSceneProps = {
  local: number;
  duration: number;
  accent: "cyan" | "amber" | "coral";
  mechanism: "gears" | "piston";
};

export const BlueprintScene: React.FC<BlueprintSceneProps> = ({ local, duration, accent, mechanism }) => {
  const t = local / 30;
  const progress = clamp01(local / Math.max(1, duration));
  const accentHex = STUDIO[accent];
  const hotPart = mechanism === "gears" ? accentHex : STUDIO.cyan;
  const hotPiston = mechanism === "piston" ? accentHex : STUDIO.cyan;

  const angleA = t * 1.35;
  const angleB = -angleA * 1.5 + 0.18;
  const gearA = gearPath(430, 880, 176, 142, 18, angleA);
  const gearB = gearPath(692, 806, 118, 94, 12, angleB);
  const crank = polar(692, 806, 66, angleB + Math.PI / 2);
  const stroke = Math.sin(angleB + Math.PI / 2) * 34;
  const pistonPin: [number, number] = [846, 1082 + stroke];

  const zoom = 1.04 + 0.075 * easeInOutCubic(progress);
  const panX = Math.sin(t * 0.55) * 14;
  const panY = -34 * progress;
  const scanY = (t * 130) % 1920;

  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ display: "block" }}>
      <defs>
        <pattern id="bp-fine" width={30} height={30} patternUnits="userSpaceOnUse">
          <path d="M 30 0 L 0 0 0 30" fill="none" stroke={GRID} strokeWidth={1} opacity={0.34} />
        </pattern>
        <pattern id="bp-major" width={150} height={150} patternUnits="userSpaceOnUse">
          <rect width={150} height={150} fill="url(#bp-fine)" />
          <path d="M 150 0 L 0 0 0 150" fill="none" stroke={GRID} strokeWidth={1.6} opacity={0.55} />
        </pattern>
        <radialGradient id="bp-vignette" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="#0B2A45" stopOpacity={0.55} />
          <stop offset="62%" stopColor={SHEET} stopOpacity={0.15} />
          <stop offset="100%" stopColor="#02080F" stopOpacity={0.85} />
        </radialGradient>
        <linearGradient id="bp-scan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={STUDIO.cyan} stopOpacity={0} />
          <stop offset="50%" stopColor={STUDIO.cyan} stopOpacity={0.09} />
          <stop offset="100%" stopColor={STUDIO.cyan} stopOpacity={0} />
        </linearGradient>
      </defs>

      <rect width={1080} height={1920} fill={SHEET} />
      <rect width={1080} height={1920} fill="url(#bp-major)" />
      <rect width={1080} height={1920} fill="url(#bp-vignette)" />

      <g transform={`translate(${540 + panX} ${960 + panY}) scale(${zoom}) translate(-540 -960)`}>
        {/* frame + registration marks */}
        <rect x={36} y={36} width={1008} height={1848} fill="none" stroke={LINE} strokeWidth={2} opacity={0.22} />
        {[
          [36, 36, 1, 1],
          [1044, 36, -1, 1],
          [36, 1884, 1, -1],
          [1044, 1884, -1, -1],
        ].map(([x, y, sx, sy], index) => (
          <g key={index} stroke={LINE} strokeWidth={2} opacity={0.5}>
            <line x1={x} y1={y} x2={x + 26 * sx} y2={y} />
            <line x1={x} y1={y} x2={x} y2={y + 26 * sy} />
          </g>
        ))}

        {/* header */}
        <g fontFamily={MONO} fill={LINE} letterSpacing={2.4}>
          <text x={76} y={104} fontSize={22} opacity={0.85}>DRYLY TOLD / SCHEMATIC 04</text>
          <text x={76} y={134} fontSize={15} opacity={0.45}>DARK STUDIO EXPLAINER · REV A · SCALE 1:100</text>
        </g>
        <g stroke={LINE} strokeWidth={1.6} opacity={0.6}>
          <circle cx={960} cy={104} r={22} fill="none" />
          <line x1={960} y1={72} x2={960} y2={136} />
          <line x1={928} y1={104} x2={992} y2={104} />
        </g>

        {/* pipes */}
        <g fill="none" stroke={LINE} strokeWidth={5} opacity={0.55} strokeLinecap="round">
          <path d="M 250 1080 L 250 1010 L 340 1010" />
          <path d="M 846 1240 L 846 1320 L 930 1320 L 930 1430" />
          <path d="M 430 1056 L 430 1110 L 360 1110" />
        </g>

        {/* gear A */}
        <g style={{ filter: `drop-shadow(0 0 10px ${hotPart}55)` }}>
          <path d={gearA} fill="rgba(56,189,248,0.06)" stroke={hotPart} strokeWidth={4} />
          <circle cx={430} cy={880} r={142} fill="none" stroke={hotPart} strokeWidth={2} opacity={0.55} />
          <circle cx={430} cy={880} r={62} fill="none" stroke={LINE} strokeWidth={2.5} opacity={0.8} />
          <circle cx={430} cy={880} r={18} fill={SHEET} stroke={hotPart} strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5].map((index) => {
            const angle = angleA + (index / 6) * Math.PI * 2;
            const a = polar(430, 880, 66, angle);
            const b = polar(430, 880, 132, angle);
            return <line key={index} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE} strokeWidth={2} opacity={0.5} />;
          })}
        </g>

        {/* gear B */}
        <g style={{ filter: `drop-shadow(0 0 8px ${STUDIO.cyan}44)` }}>
          <path d={gearB} fill="rgba(56,189,248,0.05)" stroke={LINE} strokeWidth={3.5} opacity={0.95} />
          <circle cx={692} cy={806} r={94} fill="none" stroke={LINE} strokeWidth={2} opacity={0.6} />
          <circle cx={692} cy={806} r={46} fill="none" stroke={LINE} strokeWidth={2} opacity={0.75} />
          <circle cx={692} cy={806} r={13} fill={SHEET} stroke={LINE} strokeWidth={2.5} />
          {[0, 1, 2, 3, 4].map((index) => {
            const angle = angleB + (index / 5) * Math.PI * 2;
            const a = polar(692, 806, 48, angle);
            const b = polar(692, 806, 88, angle);
            return <line key={index} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE} strokeWidth={1.8} opacity={0.5} />;
          })}
          <line x1={692} y1={806} x2={crank[0]} y2={crank[1]} stroke={hotPiston} strokeWidth={4} />
          <circle cx={crank[0]} cy={crank[1]} r={9} fill={hotPiston} />
        </g>

        {/* piston */}
        <g>
          <line x1={crank[0]} y1={crank[1]} x2={pistonPin[0]} y2={pistonPin[1]} stroke={hotPiston} strokeWidth={5} strokeLinecap="round" />
          <circle cx={pistonPin[0]} cy={pistonPin[1]} r={8} fill={hotPiston} />
          <rect x={806} y={1030} width={80} height={230} fill="rgba(56,189,248,0.05)" stroke={hotPiston} strokeWidth={3.5} />
          <rect x={830} y={1030 + stroke} width={32} height={60} fill="none" stroke={LINE} strokeWidth={2.5} opacity={0.8} />
          <line x1={806} y1={1145} x2={886} y2={1145} stroke={LINE} strokeWidth={2} opacity={0.45} />
          <line x1={806} y1={1210} x2={886} y2={1210} stroke={LINE} strokeWidth={2} opacity={0.45} />
        </g>

        {/* valve wheel */}
        <g transform={`rotate(${t * -70} 250 1180)`}>
          <circle cx={250} cy={1180} r={62} fill="none" stroke={hotPart} strokeWidth={4} />
          <circle cx={250} cy={1180} r={14} fill="none" stroke={LINE} strokeWidth={2.5} />
          {[0, 1, 2, 3, 4, 5].map((index) => {
            const a = (index / 6) * Math.PI * 2;
            const p = polar(250, 1180, 58, a);
            return <line key={index} x1={250} y1={1180} x2={p[0]} y2={p[1]} stroke={LINE} strokeWidth={2.4} opacity={0.7} />;
          })}
        </g>

        {/* dimension lines */}
        <g stroke={LINE} strokeWidth={2} opacity={0.7}>
          <line x1={140} y1={690} x2={140} y2={1080} />
          <line x1={122} y1={690} x2={158} y2={690} />
          <line x1={122} y1={1080} x2={158} y2={1080} />
          {arrow(140, 690, Math.PI / 2, LINE)}
          {arrow(140, 1080, -Math.PI / 2, LINE)}
          <text x={104} y={900} fontFamily={MONO} fontSize={20} fill={LINE} stroke="none" transform="rotate(-90 104 900)">
            24 IN
          </text>

          <line x1={170} y1={1490} x2={910} y2={1490} />
          <line x1={170} y1={1472} x2={170} y2={1508} />
          <line x1={910} y1={1472} x2={910} y2={1508} />
          {arrow(170, 1490, 0, LINE)}
          {arrow(910, 1490, Math.PI, LINE)}
          <text x={470} y={1476} fontFamily={MONO} fontSize={20} fill={LINE} stroke="none">
            96 FT
          </text>
        </g>

        {/* dashed amber reference line */}
        <g stroke={STUDIO.amber} strokeWidth={3} opacity={0.85} strokeDasharray="22 14" strokeDashoffset={-t * 40}>
          <line x1={120} y1={1360} x2={960} y2={1360} />
        </g>
        <g fill={STUDIO.amber}>
          <path d="M 120 1360 l 26 -9 l 0 18 Z" />
          <path d="M 960 1360 l -26 -9 l 0 18 Z" />
          <text x={438} y={1340} fontFamily={MONO} fontSize={18} fill={STUDIO.amber} letterSpacing={1.4}>
            REFERENCE AXIS
          </text>
        </g>

        {/* callouts */}
        <Callout x={96} y={620} label="DRIVE GEAR · 18T" targetX={352} targetY={752} color={hotPart} />
        <Callout x={700} y={560} label="IDLER · 12T" targetX={760} targetY={716} color={STUDIO.cyan} />
        <Callout x={700} y={1160} label="PISTON · 4 IN" targetX={886} targetY={1128} color={hotPiston} />
        <Callout x={96} y={1080} label="VALVE · OPEN" targetX={192} targetY={1148} color={LINE} />

        {/* title block */}
        <g fontFamily={MONO} fill={LINE}>
          <rect x={690} y={1580} width={320} height={186} fill="rgba(4,16,28,0.9)" stroke={LINE} strokeWidth={2} opacity={0.9} />
          <text x={710} y={1618} fontSize={21} letterSpacing={2}>DRYLY TOLD</text>
          <text x={710} y={1648} fontSize={14} opacity={0.6}>MECHANISM / SHEET 04</text>
          <line x1={690} y1={1666} x2={1010} y2={1666} stroke={LINE} strokeWidth={1.5} opacity={0.5} />
          <text x={710} y={1696} fontSize={14} opacity={0.65}>DRAWN 1904 · REDRAWN 2026</text>
          <text x={710} y={1724} fontSize={14} opacity={0.65}>UNITS: US · TOLERANCE: NONE</text>
          <text x={710} y={1752} fontSize={14} opacity={0.65}>REV A · APPROVED</text>
          <circle cx={980} cy={1730} r={16} fill="none" stroke={STUDIO.amber} strokeWidth={2} opacity={0.8} />
          <text x={972} y={1736} fontSize={13} fill={STUDIO.amber}>A</text>
        </g>

        {/* live readout */}
        <g fontFamily={MONO} fill={STUDIO.cyan} opacity={0.8}>
          <text x={76} y={1800} fontSize={16} letterSpacing={1.6}>
            {`CYCLE ${(t * 1.35).toFixed(2)} RAD · PISTON ${stroke >= 0 ? "+" : ""}${stroke.toFixed(1)} IN`}
          </text>
        </g>
      </g>

      {/* scan + grain lines */}
      <rect x={0} y={scanY - 80} width={1080} height={160} fill="url(#bp-scan)" />
      <line x1={0} y1={scanY} x2={1080} y2={scanY} stroke={STUDIO.cyan} strokeWidth={1.5} opacity={0.22} />
      <g stroke={LINE} strokeWidth={1} opacity={0.05}>
        {Array.from({ length: 60 }).map((_, index) => (
          <line key={index} x1={0} y1={index * 32} x2={1080} y2={index * 32} />
        ))}
      </g>
    </svg>
  );
};
