import { Composition } from "remotion";
import { TestCube } from "./TestCube";
import { FPS, HEIGHT, WIDTH, seconds } from "./video";

// The list of videos. Each new short gets its own <Composition> here.
export const Root = () => (
  <Composition
    id="TestCube"
    component={TestCube}
    durationInFrames={seconds(3)}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
