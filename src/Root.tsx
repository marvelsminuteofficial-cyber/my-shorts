import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { MolassesShort } from "./videos/short1/Molasses";
import { TOTAL } from "./videos/short1/mstory";
import { DrylyStory, DRYLY_VIDEO } from "./videos/dryly-template/Story";
import { DrylyStory as PeigneurStory, DRYLY_VIDEO as PEIGNEUR_VIDEO } from "./videos/lake-peigneur/Story";
import { DrylyStory as CentraliaStory, DRYLY_VIDEO as CENTRALIA_VIDEO } from "./videos/centralia/Story";
import { DrylyStory as NewLondonStory, DRYLY_VIDEO as NEWLONDON_VIDEO } from "./videos/newlondon/Story";
import { ExplodingWhaleStory, EXPLODING_WHALE_VIDEO } from "./videos/exploding-whale/Story";
import { CiticorpStory, CITICORP_VIDEO } from "./videos/citicorp/Story";
import { GoldsboroStory, GOLDSBORO_VIDEO } from "./videos/goldsboro/Story";
import { ChicagoFloodStory, CHICAGO_FLOOD_VIDEO } from "./videos/chicago-flood/Story";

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
      {/* New London, 1937: the odorless gas leak that made every gas line smell today. */}
      <Composition
        id="NewLondon"
        component={NewLondonStory}
        durationInFrames={NEWLONDON_VIDEO.durationInFrames}
        fps={NEWLONDON_VIDEO.fps}
        width={NEWLONDON_VIDEO.width}
        height={NEWLONDON_VIDEO.height}
      />
      {/* Florence, Oregon, 1970: the whale disposal plan that needed less dynamite. */}
      <Composition
        id="ExplodingWhale"
        component={ExplodingWhaleStory}
        durationInFrames={EXPLODING_WHALE_VIDEO.durationInFrames}
        fps={EXPLODING_WHALE_VIDEO.fps}
        width={EXPLODING_WHALE_VIDEO.width}
        height={EXPLODING_WHALE_VIDEO.height}
      />
      {/* New York, 1978: the student question that forced a secret night repair on a skyscraper. */}
      <Composition
        id="Citicorp"
        component={CiticorpStory}
        durationInFrames={CITICORP_VIDEO.durationInFrames}
        fps={CITICORP_VIDEO.fps}
        width={CITICORP_VIDEO.width}
        height={CITICORP_VIDEO.height}
      />
      {/* Faro, North Carolina, 1961: the two hydrogen bombs and the one switch that stayed safe. */}
      <Composition
        id="Goldsboro"
        component={GoldsboroStory}
        durationInFrames={GOLDSBORO_VIDEO.durationInFrames}
        fps={GOLDSBORO_VIDEO.fps}
        width={GOLDSBORO_VIDEO.width}
        height={GOLDSBORO_VIDEO.height}
      />
      {/* Chicago, April 13, 1992: the pile that let the river into the freight tunnels. */}
      <Composition
        id="ChicagoFlood"
        component={ChicagoFloodStory}
        durationInFrames={CHICAGO_FLOOD_VIDEO.durationInFrames}
        fps={CHICAGO_FLOOD_VIDEO.fps}
        width={CHICAGO_FLOOD_VIDEO.width}
        height={CHICAGO_FLOOD_VIDEO.height}
      />
    </>
  );
};
