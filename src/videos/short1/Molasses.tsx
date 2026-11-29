// "Slow as Molasses": our original ~63 s short in the flat-characters-in-a-3D-toon-world style.
// One three.js world (mworld.ts) posed per frame from the shot timeline (mstory.ts). Post chain is the channel's:
//   InkPass (world ink lines, own pass) -> [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged
//   EffectPass), MSAA off (multisampling 0). Ink runs first so lines are drawn on the resolved scene; bloom comes after
// so glows sit on the graded image; the grade is display-referred, so it comes after tone mapping.
// Depth: no lens-blur pass (lensblur.ts is disabled) - distance is carried by THREE.Fog in mworld.ts plus the painted
// depth cues. Every pixel-sized parameter is specified at 1080x1920 and scaled with the output size, so stills at
// --scale 0.5 and the 1440x2560 final match. Place changes crossfade by stacking a second canvas for the fade frames.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { MWorld, loadKit } from "./mworld";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, SHOTS, layersAt } from "./mstory";

export const MOLASSES_FRAMES = TOTAL;

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { ink: boolean; bloom: boolean; grade: boolean; off: boolean };
const toggles = (): PostToggles => ({ ink: true, bloom: true, grade: true, off: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Bloom for emissive sources only. Its MIP chain always starts at 540x960 (half of 1080x1920), whatever the output
 *  size, so the glow keeps the same size relative to the frame. ADD blend: HDR-safe. */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("molasses kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

/** Remotion's <ThreeCanvas> advances R3F once, from a passive effect that can run before @react-three/postprocessing
 *  has subscribed its render callback (layout effect), which leaves a freshly mounted canvas empty. This runs an
 *  extra advance after every commit, from a layout effect placed after the composer. */
const FrameTick: React.FC = () => {
  const advance = useThree((s) => s.advance);
  useLayoutEffect(() => { advance(performance.now()); });
  return null;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new MWorld(kit), [kit]);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={0}>
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : null}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : null}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : null}
    </EffectComposer>
  ), [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  world.update(id, f, cam, scene); // poses the world; depth comes from fog, not a lens pass
  noInkFallback(world.root);
  gradeFor(fx.grade, SHOTS[id - 1].light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {on.off ? null : post}
      <FrameTick />
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
/** slice renders (the fix range 590-1715): the composition is 1126 frames and the world is posed at
 *  frame + offset, so a cloud render of `Short1Fix` is exactly frames 590-1715 of the full short. */
const frameOffset = () => (getInputProps() as { offset?: number }).offset ?? 0;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const MolassesShort: React.FC = () => {
  const f = useCurrentFrame() + frameOffset();
  const kit = useKit();
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} />)}
    </AbsoluteFill>
  );
};
