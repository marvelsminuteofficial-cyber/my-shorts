import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { MolassesShort } from "./videos/short1/Molasses";
import { TOTAL } from "./videos/short1/mstory";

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
    </>
  );
};
