import { Composition, Still } from "remotion";
import { DuoStill, FacesSheet, PetSheet, VillainSheet } from "./sheets/CharacterSheets";
import { TestCube } from "./TestCube";
import { FPS, HEIGHT, WIDTH, seconds } from "./video";

// The list of videos and pictures. Each new short gets its own <Composition> here.
export const Root = () => (
  <>
    <Composition id="TestCube" component={TestCube} durationInFrames={seconds(3)} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Still id="VillainSheet" component={VillainSheet} width={1920} height={1240} />
    <Still id="PetSheet" component={PetSheet} width={1920} height={1080} />
    <Still id="FacesSheet" component={FacesSheet} width={2410} height={1440} />
    <Still id="DuoStill" component={DuoStill} width={WIDTH} height={HEIGHT} />
  </>
);
