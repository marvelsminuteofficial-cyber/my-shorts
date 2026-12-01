import React from "react";
import { AbsoluteFill } from "remotion";
import { DRYLY, DrylyMascot, type MascotExpression } from "./DrylyMascot";

const SHEET: { expression: MascotExpression; label: string; note: string }[] = [
  { expression: "deadpan", label: "DEADPAN", note: "default / watching" },
  { expression: "skeptical", label: "SKEPTICAL", note: "“sure it did”" },
  { expression: "alarmed", label: "ALARMED", note: "the turn" },
  { expression: "explaining", label: "EXPLAINING", note: "one hand up" },
  { expression: "sipping", label: "SIPPING", note: "punchline" },
  { expression: "smug", label: "SMUG", note: "receipt" },
  { expression: "exhausted", label: "EXHAUSTED", note: "callback" },
];

const Paper: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: DRYLY.paper }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "multiply" }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
    <div
      style={{
        position: "absolute",
        inset: 32,
        border: `2px solid ${DRYLY.ink}`,
        opacity: 0.35,
      }}
    />
  </AbsoluteFill>
);

export const MascotSheet: React.FC = () => {
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", inset: 64, fontFamily: "Inter, Arial, sans-serif", color: DRYLY.ink }}>
        <div style={{ fontSize: 24, letterSpacing: 6, fontWeight: 800, opacity: 0.8 }}>DRYLY TOLD — CHARACTER SHEET</div>
        <div style={{ fontSize: 64, fontWeight: 900, letterSpacing: -1, marginTop: 8 }}>THE FACT-CHECKER</div>
        <div style={{ fontSize: 24, fontWeight: 600, opacity: 0.7, marginTop: 6 }}>
          navy cap · cream bean head · heavy lids · one-line mouth
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px 24px", marginTop: 28 }}>
          {SHEET.map(({ expression, label, note }) => (
            <div
              key={expression}
              style={{
                height: 398,
                border: `3px solid ${DRYLY.ink}`,
                backgroundColor: "#FFFDF8",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div style={{ position: "absolute", left: 18, top: 12, fontSize: 22, fontWeight: 900, letterSpacing: 2 }}>
                {label}
              </div>
              <div style={{ position: "absolute", right: 14, top: 14, fontSize: 16, fontWeight: 600, opacity: 0.65 }}>
                {note}
              </div>
              <div style={{ position: "absolute", left: "50%", top: 52, transform: "translateX(-50%)" }}>
                <DrylyMascot expression={expression} width={238} blink={false} />
              </div>
            </div>
          ))}
          <div style={{ height: 398, border: `3px dashed ${DRYLY.ink}`, padding: 20, fontSize: 20, lineHeight: 1.35, opacity: 0.85 }}>
            <b>RULES</b>
            <br />
            5+ reactions per short.
            <br />
            Change 0–3 frames before the word.
            <br />
            Blink every 4.6 s.
            <br />
            Never lip-sync.
            <br />
            Face never cropped.
            <br />
            Palette only:
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              {[DRYLY.ink, DRYLY.red, DRYLY.teal, DRYLY.gold, DRYLY.cork].map((c) => (
                <div key={c} style={{ width: 38, height: 38, backgroundColor: c, border: `2px solid ${DRYLY.ink}` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
