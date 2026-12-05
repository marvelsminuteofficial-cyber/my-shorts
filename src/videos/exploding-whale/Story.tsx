import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { BEATS, FPS, TOTAL, TOPIC, type Beat } from "./beats";
import { STUDIO, accentColor, withAlpha } from "./palette";
import { BeachScene } from "./scenes/beach";
import { CarcassScene } from "./scenes/carcass";
import { SwellScene } from "./scenes/swell";
import { DivisionScene } from "./scenes/division";
import { DynamiteScene } from "./scenes/dynamite";
import { WarningScene } from "./scenes/warning";
import { BlastScene } from "./scenes/blast";
import { FalloutScene } from "./scenes/fallout";
import { GullsScene } from "./scenes/gulls";
import { ShovelsScene } from "./scenes/shovels";
import { BurialScene } from "./scenes/burial";

loadFont({ family: "Inter", url: staticFile("fonts/Inter-Black.otf"), weight: "900" }).catch(() => undefined);
loadFont({ family: "FreeMono", url: staticFile("fonts/FreeMonoBold.ttf"), weight: "700" }).catch(() => undefined);

const FONT_DISPLAY = "Inter, 'Arial Black', Arial, sans-serif";
const FONT_MONO = "'FreeMono', 'Courier New', monospace";

/** Crossfade length between beats. 8 frames each side = a 16-frame blend. */
const OVERLAP = 8;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* --------------------------------------------------------------- backdrop */

type Star = { x: number; y: number; size: number; opacity: number; phase: number; speed: number };

const STARS: Star[] = Array.from({ length: 78 }, (_, index) => {
  const r = (salt: number): number => {
    const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };
  return {
    x: r(1) * 1080,
    y: r(2) * 1920,
    size: 1 + r(3) * 1.9,
    opacity: 0.1 + r(4) * 0.34,
    phase: r(5) * Math.PI * 2,
    speed: 0.02 + r(6) * 0.035,
  };
});

const Grain: React.FC = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "overlay" }}>
    <filter id="whale-grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#whale-grain)" />
  </svg>
);

const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(135% 95% at 50% 10%, #0E1B30 0%, ${STUDIO.bg} 54%, ${STUDIO.bgDeep} 100%)`,
      }}
    >
      {STARS.map((star, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: star.x,
            top: star.y,
            width: star.size,
            height: star.size,
            borderRadius: "50%",
            backgroundColor: "#CFE8FF",
            opacity: star.opacity * (0.55 + 0.45 * Math.sin(frame * star.speed + star.phase)),
            boxShadow: "0 0 6px rgba(207,232,255,0.6)",
          }}
        />
      ))}
      <AbsoluteFill
        style={{
          background: "radial-gradient(78% 62% at 50% 46%, rgba(0,0,0,0) 30%, rgba(2,5,10,0.62) 78%, rgba(2,5,10,0.9) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 620,
          background: "linear-gradient(180deg, rgba(4,7,13,0.92) 0%, rgba(4,7,13,0.55) 46%, rgba(4,7,13,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 640,
          background: "linear-gradient(0deg, rgba(4,7,13,0.94) 0%, rgba(4,7,13,0.5) 52%, rgba(4,7,13,0) 100%)",
        }}
      />
      {/* studio frame */}
      <div style={{ position: "absolute", inset: 26, border: `1.5px solid ${withAlpha(STUDIO.cyan, 0.14)}` }} />
      {[0, 1, 2, 3].map((corner) => {
        const x = corner % 2 === 0 ? 26 : 1054;
        const y = corner < 2 ? 26 : 1894;
        return (
          <React.Fragment key={corner}>
            <div
              style={{
                position: "absolute",
                left: x - 1,
                top: y - 1,
                width: 34,
                height: 2,
                background: withAlpha(STUDIO.cyan, 0.4),
                transform: `translateX(${corner % 2 === 0 ? 0 : -34}px)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x - 1,
                top: y - 1,
                width: 2,
                height: 34,
                background: withAlpha(STUDIO.cyan, 0.4),
                transform: `translateY(${corner < 2 ? 0 : -34}px)`,
              }}
            />
          </React.Fragment>
        );
      })}
      {/* left measurement rail */}
      <div style={{ position: "absolute", left: 26, top: 220, bottom: 220, width: 12 }}>
        {Array.from({ length: 13 }).map((_, index) => (
          <div
            key={index}
            style={{
              position: "absolute",
              top: `${(index / 12) * 100}%`,
              left: 0,
              width: index % 3 === 0 ? 12 : 6,
              height: 1,
              background: withAlpha(STUDIO.cyan, 0.22),
            }}
          />
        ))}
      </div>
      <Grain />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- text */

const headlineSize = (text: string): number => {
  if (text.length > 64) return 60;
  if (text.length > 48) return 70;
  if (text.length > 34) return 80;
  return 90;
};

const highlightIndex = (words: string[]): number => {
  const withDigit = words.findIndex((word) => /\d/.test(word));
  if (withDigit >= 0) return withDigit;
  let longest = 0;
  words.forEach((word, index) => {
    if (word.replace(/[^A-Za-z]/g, "").length > words[longest].replace(/[^A-Za-z]/g, "").length) {
      longest = index;
    }
  });
  return longest;
};

const TopText: React.FC<{ beat: Beat; local: number }> = ({ beat, local }) => {
  const accent = accentColor(beat.accent ?? "cyan");
  const words = beat.headline.split(" ");
  const highlight = highlightIndex(words);
  const kickerOpacity = interpolate(local, [0, 10], [0, 1], clamp);
  const kickerY = interpolate(local, [0, 12], [14, 0], clamp);
  const ruleWidth = interpolate(local, [2, 18], [0, 132], clamp);
  const bodyOpacity = interpolate(local, [10, 24], [0, 1], clamp);
  const bodyY = interpolate(local, [10, 24], [16, 0], clamp);

  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 92 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: kickerOpacity, transform: `translateY(${kickerY}px)` }}>
        <div
          style={{
            width: 12,
            height: 12,
            backgroundColor: accent,
            boxShadow: `0 0 16px ${withAlpha(accent, 0.9)}`,
          }}
        />
        <div
          style={{
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: 23,
            letterSpacing: 4.2,
            color: STUDIO.muted,
            textTransform: "uppercase",
          }}
        >
          {beat.kicker}
        </div>
      </div>
      <div style={{ marginTop: 14, height: 3, width: ruleWidth, background: accent, boxShadow: `0 0 14px ${withAlpha(accent, 0.8)}` }} />
      <div
        style={{
          marginTop: 20,
          fontFamily: FONT_DISPLAY,
          fontWeight: 900,
          fontSize: headlineSize(beat.headline),
          lineHeight: 0.95,
          letterSpacing: -1.8,
          color: STUDIO.white,
          textTransform: "uppercase",
          textShadow: "0 8px 34px rgba(0,0,0,0.72)",
        }}
      >
        {words.map((word, index) => {
          const start = 3 + index * 2;
          const opacity = interpolate(local, [start, start + 10], [0, 1], clamp);
          const y = interpolate(local, [start, start + 12], [30, 0], clamp);
          return (
            <span
              key={`${word}-${index}`}
              style={{
                display: "inline-block",
                marginRight: 15,
                opacity,
                transform: `translateY(${y}px)`,
                color: index === highlight ? accent : STUDIO.white,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
      {beat.body ? (
        <div
          style={{
            marginTop: 22,
            maxWidth: 900,
            fontFamily: FONT_DISPLAY,
            fontWeight: 600,
            fontSize: 31,
            lineHeight: 1.3,
            color: STUDIO.muted,
            opacity: bodyOpacity,
            transform: `translateY(${bodyY}px)`,
            textShadow: "0 4px 18px rgba(0,0,0,0.7)",
          }}
        >
          {beat.body}
        </div>
      ) : null}
    </div>
  );
};

const LabelChips: React.FC<{ beat: Beat; local: number }> = ({ beat, local }) => {
  const labels = beat.labels ?? [];
  if (!labels.length) return null;
  const accent = accentColor(beat.accent ?? "cyan");
  return (
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 486, display: "flex", flexWrap: "wrap", gap: 10 }}>
      {labels.map((label, index) => {
        const start = 14 + index * 3;
        const opacity = interpolate(local, [start, start + 10], [0, 1], clamp);
        const y = interpolate(local, [start, start + 12], [12, 0], clamp);
        return (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "7px 12px",
              border: `1px solid ${withAlpha(accent, 0.38)}`,
              backgroundColor: "rgba(9,16,29,0.72)",
              opacity,
              transform: `translateY(${y}px)`,
            }}
          >
            <div style={{ width: 5, height: 5, backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }} />
            <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 19, letterSpacing: 1.6, color: STUDIO.white }}>
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Footer: React.FC<{ beat: Beat; index: number }> = ({ beat, index }) => (
  <div style={{ position: "absolute", left: 72, right: 72, bottom: 44, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24 }}>
    <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 17, letterSpacing: 3.4, color: withAlpha(STUDIO.white, 0.5) }}>
      DRYLY TOLD
    </div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
      {beat.source ? (
        <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.1, color: withAlpha(STUDIO.white, 0.4) }}>
          {beat.source}
        </div>
      ) : null}
      <div style={{ fontFamily: FONT_MONO, fontWeight: 700, fontSize: 15, letterSpacing: 2.6, color: withAlpha(STUDIO.cyan, 0.55) }}>
        {String(index + 1).padStart(2, "0")} / {String(BEATS.length).padStart(2, "0")} · {beat.scene.toUpperCase()}
      </div>
    </div>
  </div>
);

/* --------------------------------------------------------------- transitions */

const LightWipe: React.FC<{ local: number; accent: string }> = ({ local, accent }) => {
  const progress = interpolate(local, [0, 16], [0, 1], clamp);
  if (progress >= 1) return null;
  const left = -320 + progress * 1720;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: -80,
        width: 300,
        height: 2080,
        transform: "skewX(-14deg)",
        background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${withAlpha(accent, 0.05)} 34%, ${withAlpha(accent, 0.2)} 50%, ${withAlpha(accent, 0.05)} 66%, rgba(0,0,0,0) 100%)`,
        mixBlendMode: "screen",
        opacity: 1 - progress,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 148,
          top: 0,
          width: 3,
          height: "100%",
          background: accent,
          boxShadow: `0 0 26px ${accent}`,
          opacity: 0.7,
        }}
      />
    </div>
  );
};

/* --------------------------------------------------------------- beat */

const SceneView: React.FC<{ beat: Beat; local: number }> = ({ beat, local }) => {
  const duration = beat.to - beat.from;
  const frame = Math.max(0, Math.min(duration, local));
  switch (beat.scene) {
    case "beach":
      return <BeachScene local={frame} duration={duration} />;
    case "carcass":
      return <CarcassScene local={frame} duration={duration} />;
    case "swell":
      return <SwellScene local={frame} duration={duration} />;
    case "division":
      return <DivisionScene local={frame} duration={duration} />;
    case "dynamite":
      return <DynamiteScene local={frame} duration={duration} />;
    case "warning":
      return <WarningScene local={frame} duration={duration} />;
    case "blast":
      return <BlastScene local={frame} duration={duration} />;
    case "fallout":
      return <FalloutScene local={frame} duration={duration} />;
    case "gulls":
      return <GullsScene local={frame} duration={duration} />;
    case "shovels":
      return <ShovelsScene local={frame} duration={duration} />;
    case "burial":
      return <BurialScene local={frame} duration={duration} />;
    default:
      return null;
  }
};

const BeatLayer: React.FC<{ beat: Beat; index: number }> = ({ beat, index }) => {
  const raw = useCurrentFrame();
  const start = Math.max(0, beat.from - OVERLAP);
  const lead = beat.from - start;
  const local = raw - lead;
  const duration = beat.to - beat.from;
  const tail = beat.to < TOTAL ? OVERLAP : 0;
  const fadeIn = lead > 0 ? interpolate(local, [-lead, 0], [0, 1], clamp) : 1;
  const fadeOut = tail > 0 ? interpolate(local, [duration, duration + tail], [1, 0], clamp) : 1;
  const opacity = Math.min(fadeIn, fadeOut);
  const accent = accentColor(beat.accent ?? "cyan");

  return (
    <AbsoluteFill style={{ opacity }}>
      <SceneView beat={beat} local={local} />
      <LightWipe local={local} accent={accent} />
      <TopText beat={beat} local={Math.max(0, local)} />
      <LabelChips beat={beat} local={Math.max(0, local)} />
      <Footer beat={beat} index={index} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- root */

const ProgressRail: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, frame / Math.max(1, TOTAL - 1));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, backgroundColor: withAlpha(STUDIO.white, 0.06) }}>
      <div
        style={{
          width: `${progress * 100}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${STUDIO.cyan}, ${STUDIO.amber})`,
          boxShadow: `0 0 12px ${withAlpha(STUDIO.cyan, 0.8)}`,
        }}
      />
    </div>
  );
};

export const ExplodingWhaleStory: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: STUDIO.bg }}>
      <Backdrop />
      {BEATS.map((beat, index) => {
        const start = Math.max(0, beat.from - OVERLAP);
        const lead = beat.from - start;
        const duration = beat.to - beat.from;
        const tail = beat.to < TOTAL ? OVERLAP : 0;
        return (
          <Sequence key={beat.id} from={start} durationInFrames={duration + lead + tail} name={beat.id}>
            <BeatLayer beat={beat} index={index} />
          </Sequence>
        );
      })}
      <ProgressRail />
    </AbsoluteFill>
  );
};

export const EXPLODING_WHALE_VIDEO = { ...TOPIC, fps: FPS, durationInFrames: TOTAL, width: 1080, height: 1920 };
