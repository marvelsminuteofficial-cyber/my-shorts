import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { BridgeShort } from "./videos/short1/Bridge";
import { TOTAL } from "./videos/short1/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      {/* cartoon 3D short: 1080x1920, 30 fps, 67.5 s (2025 frames from story.ts) */}
      <Composition
        id="Short1"
        component={BridgeShort}
        durationInFrames={TOTAL}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
