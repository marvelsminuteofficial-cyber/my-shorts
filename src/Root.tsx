import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { MascotSheet } from "./components/MascotSheet";
import { MolassesShort } from "./videos/short1/Molasses";
import { TOTAL } from "./videos/short1/mstory";
import { DrylyStory, DRYLY_VIDEO } from "./videos/dryly-template/Story";
import { DrylyStory as PeigneurStory, DRYLY_VIDEO as PEIGNEUR_VIDEO } from "./videos/lake-peigneur/Story";
import { DrylyStory as CentraliaStory, DRYLY_VIDEO as CENTRALIA_VIDEO } from "./videos/centralia/Story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      {/* cartoon 3D short: 1080x1920, 30 fps, 63 s (1889 frames from mstory.ts) */}
      <Composition
        id="Short1"
        component={MolassesShort}
        durationInFrames={TOTAL}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* slice render for the 2026-11-28 camera fixes: 1126 frames = story frames 590-1715 (offset 590).
          Rendered in the cloud and spliced into out/cloud/Short1-1.mp4 instead of re-rendering the whole short. */}
      <Composition
        id="Short1Fix"
        component={MolassesShort}
        durationInFrames={1126}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ offset: 590 }}
      />
      {/* Dryly Told character reference: seven mascot expressions on one cream sheet. */}
      <Composition
        id="MascotSheet"
        component={MascotSheet}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Starter story composition. Copy src/videos/dryly-template/ to a new slug and replace beats.ts. */}
      <Composition
        id="DrylyDemo"
        component={DrylyStory}
        durationInFrames={DRYLY_VIDEO.durationInFrames}
        fps={DRYLY_VIDEO.fps}
        width={DRYLY_VIDEO.width}
        height={DRYLY_VIDEO.height}
      />
      {/* Lake Peigneur, 1980: the lake that drained backwards into a salt mine. */}
      <Composition
        id="LakePeigneur"
        component={PeigneurStory}
        durationInFrames={PEIGNEUR_VIDEO.durationInFrames}
        fps={PEIGNEUR_VIDEO.fps}
        width={PEIGNEUR_VIDEO.width}
        height={PEIGNEUR_VIDEO.height}
      />
      {/* Centralia, 1962: the coal seam fire that emptied a Pennsylvania town. */}
      <Composition
        id="Centralia"
        component={CentraliaStory}
        durationInFrames={CENTRALIA_VIDEO.durationInFrames}
        fps={CENTRALIA_VIDEO.fps}
        width={CENTRALIA_VIDEO.width}
        height={CENTRALIA_VIDEO.height}
      />
    </>
  );
};
