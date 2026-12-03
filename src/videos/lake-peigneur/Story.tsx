import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { DrylyMascot, DRYLY } from "../../components/DrylyMascot";
import { BEATS, FPS, TOTAL, TOPIC, type Beat } from "./beats";
import {
  AtlasPlate,
  Body,
  CutawayPlate,
  DashedRoute,
  EvidenceCard,
  FONT_DISPLAY,
  FONT_MONO,
  Headline,
  Kicker,
  LayersPlate,
  PaperBase,
  Pin,
  Polaroid,
  SourceLine,
  Stamp,
} from "./plates";

loadFont({ family: "Inter", url: staticFile("fonts/Inter-Black.otf"), weight: "900" }).catch(() => undefined);
loadFont({ family: "FreeMono", url: staticFile("fonts/FreeMonoBold.ttf"), weight: "700" }).catch(() => undefined);

/**
 * Layout grid for 1080x1920 (captions are burned in later from words.json at MarginV 620,
 * so the band y=1120..1400 stays clear, and the mascot lives below it in the bottom-left).
 *
 *   y   64 .. 392   kicker + headline (max 3 lines)
 *   y  400 .. 1100  evidence card / atlas plate
 *   y 1120 .. 1400  caption band (empty in the render)
 *   y 1500 .. 1908  mascot (bottom-left) + source line (bottom-right)
 */
const CARD = { left: 64, top: 400, width: 952, height: 700 };
const PLATE = { left: 40, top: 400, width: 1000, height: 700 };

const textSize = (text: string, base = 76) => {
  if (text.length > 78) return base * 0.62;
  if (text.length > 58) return base * 0.74;
  if (text.length > 42) return base * 0.86;
  return base;
};

const Head: React.FC<{ beat: Beat }> = ({ beat }) => {
  const size = textSize(beat.headline);
  const plate = beat.kind === "atlas" || beat.kind === "cutaway" || beat.kind === "layers";
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 64 }}>
      <Kicker color={beat.accent === "red" ? DRYLY.red : beat.accent === "teal" ? DRYLY.teal : DRYLY.ink}>{beat.kicker}</Kicker>
      <div style={{ marginTop: 20 }}>
        <Headline size={size}>{beat.headline}</Headline>
      </div>
      {plate && beat.body ? (
        <div style={{ marginTop: 16, maxWidth: 930 }}>
          <Body size={30}>{beat.body}</Body>
        </div>
      ) : null}
    </div>
  );
};

const LabelRow: React.FC<{ labels: string[] }> = ({ labels }) => {
  if (!labels.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      {labels.map((label) => (
        <div
          key={label}
          style={{
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 1.1,
            border: `3px solid ${DRYLY.ink}`,
            backgroundColor: DRYLY.paper,
            padding: "7px 11px",
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
};

const MonoLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 21, letterSpacing: 2.2, opacity: 0.68 }}>
    {children}
  </div>
);

const CornerMascot: React.FC<{ beat: Beat }> = ({ beat }) => {
  const local = useCurrentFrame();
  const plate = beat.kind === "atlas" || beat.kind === "cutaway" || beat.kind === "layers";
  if (plate) return null;
  const inX = interpolate(local, [0, 9], [-46, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: -40 + inX, bottom: 6, zIndex: 20 }}>
      <DrylyMascot expression={beat.mascot} width={310} tilt={beat.tilt ?? 0} hold={beat.hold ?? "none"} blink />
    </div>
  );
};

const Plate: React.FC<{ beat: Beat; many?: boolean }> = ({ beat, many }) => (
  <div style={{ position: "absolute", ...PLATE }}>
    <div
      style={{
        border: `4px solid ${DRYLY.ink}`,
        backgroundColor: DRYLY.chalk,
        height: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {beat.kind === "atlas" ? <AtlasPlate labels={beat.labels} /> : null}
      {beat.kind === "cutaway" ? <CutawayPlate labels={beat.labels} /> : null}
      {beat.kind === "layers" ? <LayersPlate labels={beat.labels} /> : null}
      <Pin x={30} y={28} color={many ? DRYLY.teal : DRYLY.red} />
      <Pin x={968} y={28} color={DRYLY.teal} />
    </div>
  </div>
);

const Card: React.FC<{ beat: Beat; tone?: "cream" | "manila" | "plum"; rotate?: number }> = ({
  beat,
  tone = "cream",
  rotate = -0.8,
}) => {
  const labels = beat.labels ?? [];
  // Main block floats in the free space so a short beat never looks like a rendering mistake.
  const Main: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingBottom: 22 }}>
      {children}
    </div>
  );
  return (
    <div style={{ position: "absolute", ...CARD }}>
      <EvidenceCard
        tone={tone}
        rotate={rotate}
        style={{ height: "100%", display: "flex", flexDirection: "column" }}
      >
        {beat.kind === "hook" ? (
          <>
            <Main>
              <MonoLabel>THE NUMBER</MonoLabel>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 26, marginTop: 6 }}>
                <div
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 900,
                    fontSize: 196,
                    lineHeight: 0.84,
                    letterSpacing: -8,
                    color: DRYLY.red,
                  }}
                >
                  {beat.number ?? "1904"}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 27, letterSpacing: 3, paddingBottom: 14 }}>
                  {beat.unit ?? "ST. LOUIS"}
                </div>
              </div>
              <div style={{ marginTop: 28, maxWidth: 860 }}>
                <Body size={34}>{beat.body}</Body>
              </div>
            </Main>
            <LabelRow labels={labels.length ? labels : ["LAKE PEIGNEUR", "NOVEMBER 20, 1980"]} />
          </>
        ) : beat.kind === "quote" ? (
          <>
            <Main>
              <MonoLabel>THE EVIDENCE</MonoLabel>
              <div
                style={{
                  marginTop: 18,
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 900,
                  fontSize: 46,
                  lineHeight: 1.12,
                  letterSpacing: -0.6,
                }}
              >
                {beat.body ?? "THE EVIDENCE GOES HERE."}
              </div>
            </Main>
            <MonoLabel>{labels[0] ?? "ATTRIBUTION, 1904"}</MonoLabel>
          </>
        ) : beat.kind === "receipt" ? (
          <>
            <Main>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 24 }}>
                <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 44, lineHeight: 1 }}>CASE FILE</div>
                <MonoLabel>EXHIBIT A · VERIFIED</MonoLabel>
              </div>
              <div style={{ marginTop: 34 }}>
                <Body size={35}>{beat.body}</Body>
              </div>
            </Main>
            <LabelRow labels={labels} />
          </>
        ) : beat.kind === "callback" ? (
          <>
            <Main>
              <MonoLabel>THE PUNCHLINE</MonoLabel>
              <div style={{ marginTop: 18 }}>
                <Body size={35}>{beat.body}</Body>
              </div>
              <div style={{ marginTop: 30, fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 70, lineHeight: 0.94, letterSpacing: -2 }}>
                1,300 FEET. ONE HOLE.
              </div>
            </Main>
            <LabelRow labels={labels} />
          </>
        ) : (
          <>
            <Main>
            <div style={{ display: "flex", gap: 30, alignItems: "center", width: "100%" }}>
              {beat.number ? (
                <div style={{ flex: "0 0 258px", borderRight: `3px solid ${DRYLY.ink}`, paddingRight: 26 }}>
                  <div
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontWeight: 900,
                      fontSize: 138,
                      lineHeight: 0.84,
                      letterSpacing: -6,
                      color: beat.accent === "teal" ? DRYLY.teal : DRYLY.red,
                    }}
                  >
                    {beat.number}
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 22, letterSpacing: 2, marginTop: 8 }}>
                    {beat.unit}
                  </div>
                </div>
              ) : null}
              <div style={{ flex: 1, paddingTop: beat.number ? 6 : 0 }}>
                <Body size={36}>{beat.body}</Body>
              </div>
            </div>
            </Main>
            <LabelRow labels={labels} />
          </>
        )}
      </EvidenceCard>
      <Pin x={24} y={16} color={beat.accent === "teal" ? DRYLY.teal : DRYLY.red} />
    </div>
  );
};

const Evidence: React.FC<{ beat: Beat }> = ({ beat }) => {
  const local = useCurrentFrame();
  const rise = interpolate(local, [0, 10], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opacity = interpolate(local, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const labels = beat.labels ?? [];

  if (beat.kind === "atlas" || beat.kind === "cutaway" || beat.kind === "layers") {
    return (
      <div style={{ opacity, transform: `translateY(${rise}px)` }}>
        <Plate beat={beat} many={beat.kind === "layers"} />
      </div>
    );
  }

  if (beat.kind === "polaroid") {
    return (
      <div
        style={{
          position: "absolute",
          ...CARD,
          opacity,
          transform: `translateY(${rise}px)`,
          display: "flex",
          gap: 30,
          alignItems: "flex-start",
        }}
      >
        <Polaroid caption={labels[0] ?? "NOV. 20, 1980"} rotate={-4} width={392}>
          <svg viewBox="0 0 400 312" width="100%" height="100%">
            <rect width={400} height={312} fill={DRYLY.manila} />
            <rect y={104} width={400} height={208} fill={DRYLY.teal} stroke={DRYLY.ink} strokeWidth={4} />
            <path d="M0 104 L400 104" stroke={DRYLY.ink} strokeWidth={4} />
            {/* the vortex: broken concentric arcs draining to a point */}
            {[104, 76, 52, 32, 16].map((r, i) => (
              <path
                key={r}
                d={`M ${210 - r} 208 A ${r} ${r * 0.62} 0 0 1 ${210 + r * 0.6} ${208 - r * 0.5}`}
                fill="none"
                stroke={DRYLY.ink}
                strokeWidth={3.5 - i * 0.4}
                opacity={0.85 - i * 0.08}
                strokeLinecap="round"
              />
            ))}
            <ellipse cx={210} cy={208} rx={12} ry={7} fill={DRYLY.ink} />
            {/* derrick tipping into the drain */}
            <g transform="rotate(24 210 208)">
              <path d="M168 44 L188 108 M236 44 L216 108 M168 44 L236 44" fill="none" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />
              <path d="M176 66 L228 66 M182 86 L222 86" stroke={DRYLY.ink} strokeWidth={3.5} strokeLinecap="round" />
              <rect x={190} y={16} width={24} height={28} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={4} />
              <path d="M186 16 L218 16" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />
            </g>
            {/* one barge going under, one drifting */}
            <path d="M84 236 L136 236 L128 254 L94 254 Z" fill={DRYLY.paper} stroke={DRYLY.ink} strokeWidth={4} transform="rotate(-14 110 245)" />
            <path d="M318 262 L376 262 L368 280 L328 280 Z" fill={DRYLY.paper} stroke={DRYLY.ink} strokeWidth={4} transform="rotate(9 347 271)" />
            <path d="M40 128 q 26 -10 52 0 M268 132 q 30 -11 60 0" fill="none" stroke={DRYLY.paper} strokeWidth={3} opacity={0.55} />
          </svg>
        </Polaroid>
        <EvidenceCard
          tone="manila"
          rotate={1.2}
          style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column" }}
        >
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingBottom: 20 }}>
            <MonoLabel>FIELD NOTE</MonoLabel>
            <div style={{ marginTop: 16 }}>
              <Body size={31}>{beat.body}</Body>
            </div>
          </div>
          <LabelRow labels={labels.slice(1)} />
        </EvidenceCard>
        <Pin x={382} y={4} />
      </div>
    );
  }

  return (
    <div style={{ opacity, transform: `translateY(${rise}px)` }}>
      <Card beat={beat} tone={beat.kind === "receipt" ? "manila" : "cream"} rotate={beat.kind === "receipt" ? -0.7 : -0.8} />
      {beat.kind === "callback" ? <Stamp x={610} y={556} rotate={6}>TRUE</Stamp> : null}
      {beat.kind === "callback" || beat.kind === "quote" ? (
        <DashedRoute d="M 80 640 C 320 690 640 640 900 670" color={DRYLY.teal} width={5} />
      ) : null}
    </div>
  );
};

const BeatFrame: React.FC<{ beat: Beat }> = ({ beat }) => {
  return (
    <AbsoluteFill>
      <Head beat={beat} />
      <Evidence beat={beat} />
      <CornerMascot beat={beat} />
      {beat.source ? <SourceLine>{beat.source}</SourceLine> : null}
      <div
        style={{
          position: "absolute",
          right: 64,
          bottom: 92,
          fontFamily: FONT_MONO,
          fontWeight: 700,
          fontSize: 16,
          letterSpacing: 2,
          opacity: 0.28,
        }}
      >
        DRYLY TOLD · {beat.id.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

export const DrylyStory: React.FC = () => {
  return (
    <AbsoluteFill>
      <PaperBase>
        {BEATS.map((beat) => (
          <Sequence key={beat.id} from={beat.from} durationInFrames={beat.to - beat.from} name={beat.id}>
            <BeatFrame beat={beat} />
          </Sequence>
        ))}
      </PaperBase>
    </AbsoluteFill>
  );
};

export const DRYLY_VIDEO = { ...TOPIC, fps: FPS, durationInFrames: TOTAL, width: 1080, height: 1920 };
