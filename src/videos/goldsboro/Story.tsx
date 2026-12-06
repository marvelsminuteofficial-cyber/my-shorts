import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { BEATS, FPS, TOTAL, type Beat } from "./beats";
import { labelsForBeat, type FloatLabel } from "./labels";
import { ATMO, withAlpha } from "./palette";
import { BreakupScene } from "./scenes/breakup";
import { WingLeakScene } from "./scenes/wing-leak";
import { BailoutScene } from "./scenes/bailout";
import { ReleaseScene } from "./scenes/release";
import { FuseScene } from "./scenes/fuse";
import { ParachuteScene } from "./scenes/parachute";
import { SwitchScene } from "./scenes/switch";
import { ImpactScene } from "./scenes/impact";
import { TwoSwitchesScene } from "./scenes/two-switches";
import { DepthScene } from "./scenes/depth";
import { ReportScene } from "./scenes/report";
import { EasementScene } from "./scenes/easement";

loadFont({ family: "Inter", url: staticFile("fonts/Inter-Black.otf"), weight: "900" }).catch(() => undefined);
loadFont({ family: "FreeMono", url: staticFile("fonts/FreeMonoBold.ttf"), weight: "700" }).catch(() => undefined);

/** Crossfade length between beats. 8 frames each side = a 16-frame blend. */
const OVERLAP = 8;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT_MONO = "'FreeMono', 'Courier New', monospace";

const ACCENT = {
  cyan: ATMO.cyan,
  amber: ATMO.amber,
  coral: ATMO.coral,
} as const;

/* --------------------------------------------------------------- backdrop */

/** Atmosphere only: a graded scrim, a vignette and film grain. No chrome. */
const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: ATMO.nightDeep }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(120% 80% at 50% 30%, rgba(0,0,0,0) 42%, rgba(4,8,16,0.38) 78%, rgba(4,8,16,0.72) 100%)",
      }}
    />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "overlay" }}>
      <filter id="goldsboro-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#goldsboro-grain)" />
    </svg>
  </AbsoluteFill>
);

/* --------------------------------------------------------------- labels */

const FloatLabelTag: React.FC<{ label: FloatLabel; local: number }> = ({ label, local }) => {
  const show = label.at;
  const fade = 12;
  const hold = 42;
  const opacity = Math.min(
    interpolate(local, [show, show + fade], [0, 1], clamp),
    interpolate(local, [show + hold, show + hold + fade], [1, 0], clamp),
  );
  if (opacity <= 0.01) return null;
  const accent = ACCENT[label.accent ?? "cyan"];
  return (
    <div
      style={{
        position: "absolute",
        left: label.x,
        top: label.y,
        display: "flex",
        alignItems: "center",
        gap: 8,
        opacity,
      }}
    >
      <div
        style={{
          width: 7,
          height: 7,
          backgroundColor: accent,
          boxShadow: `0 0 10px ${withAlpha(accent, 0.9)}`,
        }}
      />
      <div
        style={{
          fontFamily: FONT_MONO,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: 1.8,
          color: ATMO.white,
          textTransform: "uppercase",
          textShadow: "0 2px 10px rgba(4,8,16,0.9), 0 0 5px rgba(4,8,16,0.9)",
        }}
      >
        {label.text}
      </div>
    </div>
  );
};

const Labels: React.FC<{ beat: Beat; local: number }> = ({ beat, local }) => (
  <>
    {labelsForBeat(beat).map((label) => (
      <FloatLabelTag key={label.text} label={label} local={local} />
    ))}
  </>
);

/* --------------------------------------------------------------- scenes */

const SceneView: React.FC<{ beat: Beat; local: number }> = ({ beat, local }) => {
  const frame = Math.max(0, Math.min(beat.to - beat.from, local));
  switch (beat.scene) {
    case "breakup":
      return <BreakupScene local={frame} duration={beat.to - beat.from} />;
    case "wing-leak":
      return <WingLeakScene local={frame} duration={beat.to - beat.from} />;
    case "bailout":
      return <BailoutScene local={frame} duration={beat.to - beat.from} />;
    case "release":
      return <ReleaseScene local={frame} duration={beat.to - beat.from} />;
    case "fuse":
      return <FuseScene local={frame} duration={beat.to - beat.from} />;
    case "parachute":
      return <ParachuteScene local={frame} duration={beat.to - beat.from} />;
    case "switch":
      return <SwitchScene local={frame} duration={beat.to - beat.from} />;
    case "impact":
      return <ImpactScene local={frame} duration={beat.to - beat.from} />;
    case "two-switches":
      return <TwoSwitchesScene local={frame} duration={beat.to - beat.from} />;
    case "depth":
      return <DepthScene local={frame} duration={beat.to - beat.from} />;
    case "report":
      return <ReportScene local={frame} duration={beat.to - beat.from} />;
    case "easement":
      return <EasementScene local={frame} duration={beat.to - beat.from} />;
    default:
      return null;
  }
};

/* --------------------------------------------------------------- beat */

const BeatLayer: React.FC<{ beat: Beat }> = ({ beat }) => {
  const raw = useCurrentFrame();
  const start = Math.max(0, beat.from - OVERLAP);
  const lead = beat.from - start;
  const duration = beat.to - beat.from;
  const tail = beat.to < TOTAL ? OVERLAP : 0;
  const local = raw - lead;
  const fadeIn = lead > 0 ? interpolate(local, [-lead, 0], [0, 1], clamp) : 1;
  const fadeOut = tail > 0 ? interpolate(local, [duration, duration + tail], [1, 0], clamp) : 1;
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <AbsoluteFill style={{ opacity }}>
      <SceneView beat={beat} local={local} />
      <Labels beat={beat} local={Math.max(0, local)} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- root */

export const GoldsboroStory: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: ATMO.nightDeep }}>
    <Backdrop />
    {BEATS.map((beat) => {
      const start = Math.max(0, beat.from - OVERLAP);
      const lead = beat.from - start;
      const duration = beat.to - beat.from;
      const tail = beat.to < TOTAL ? OVERLAP : 0;
      return (
        <Sequence
          key={beat.id}
          from={start}
          durationInFrames={duration + lead + tail}
          name={beat.id}
        >
          <BeatLayer beat={beat} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export const GOLDSBORO_VIDEO = {
  slug: "goldsboro",
  composition: "Goldsboro",
  title: "The Two H-Bombs That Fell on a North Carolina Farm",
  description:
    "At 12:35 a.m. on January 24, 1961, a leaking B-52 broke up over Faro, North Carolina and dropped two Mark 39 hydrogen bombs, each good for 3.8 megatons. One bomb ran its entire firing chain and stopped dead at a single low-voltage safe switch; the other buried its fusion stage a hundred eighty feet under a plowed field, where it still sits.",
  fps: FPS,
  durationInFrames: TOTAL,
  width: 1080,
  height: 1920,
};