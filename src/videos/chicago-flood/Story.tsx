import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { BEATS, FPS, TOTAL, type Beat } from "./beats";
import { labelsForBeat, type FloatLabel } from "./labels";
import { ATMO, withAlpha } from "./palette";
import { PileScene } from "./scenes/pile";
import { CoalTunnelScene } from "./scenes/coal-tunnel";
import { DeepTownScene } from "./scenes/deep-town";
import { WallScene } from "./scenes/wall";
import { MudWeeksScene } from "./scenes/mud-weeks";
import { AprilBridgeScene } from "./scenes/april-bridge";
import { BreachScene } from "./scenes/breach";
import { UnderLoopScene } from "./scenes/under-loop";
import { FishDrainScene } from "./scenes/fish-drain";
import { TruckloadsScene } from "./scenes/truckloads";
import { ReopenScene } from "./scenes/reopen";
import { FibreScene } from "./scenes/fibre";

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
  <AbsoluteFill style={{ backgroundColor: ATMO.sky }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(120% 80% at 50% 30%, rgba(0,0,0,0) 42%, rgba(11,18,32,0.3) 78%, rgba(11,18,32,0.62) 100%)",
      }}
    />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "overlay" }}>
      <filter id="chicago-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#chicago-grain)" />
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
          textShadow: "0 2px 10px rgba(11,18,32,0.9), 0 0 5px rgba(11,18,32,0.9)",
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
    case "pile":
      return <PileScene local={frame} duration={beat.to - beat.from} />;
    case "coal-tunnel":
      return <CoalTunnelScene local={frame} duration={beat.to - beat.from} />;
    case "deep-town":
      return <DeepTownScene local={frame} duration={beat.to - beat.from} />;
    case "wall":
      return <WallScene local={frame} duration={beat.to - beat.from} />;
    case "mud-weeks":
      return <MudWeeksScene local={frame} duration={beat.to - beat.from} />;
    case "april-bridge":
      return <AprilBridgeScene local={frame} duration={beat.to - beat.from} />;
    case "breach":
      return <BreachScene local={frame} duration={beat.to - beat.from} />;
    case "under-loop":
      return <UnderLoopScene local={frame} duration={beat.to - beat.from} />;
    case "fish-drain":
      return <FishDrainScene local={frame} duration={beat.to - beat.from} />;
    case "truckloads":
      return <TruckloadsScene local={frame} duration={beat.to - beat.from} />;
    case "reopen":
      return <ReopenScene local={frame} duration={beat.to - beat.from} />;
    case "fibre":
      return <FibreScene local={frame} duration={beat.to - beat.from} />;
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

export const ChicagoFloodStory: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: ATMO.sky }}>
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

export const CHICAGO_FLOOD_VIDEO = {
  slug: "chicago-flood",
  composition: "ChicagoFlood",
  title: "The Piling That Flooded the Chicago Loop",
  description:
    "At 5:57 a.m. on April 13, 1992, a pile driven into the Chicago riverbed three and a half feet from a freight tunnel abandoned in 1959 let 250 million gallons of river into sixty miles of tunnel forty feet under the Loop. Downtown flooded from below while the street stayed dry, the damage bill came in near two billion dollars, nobody died, and the city still fights insurers over one word: leak, or flood.",
  fps: FPS,
  durationInFrames: TOTAL,
  width: 1080,
  height: 1920,
};