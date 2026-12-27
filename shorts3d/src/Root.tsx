import { FourDollars } from "./shorts/four-dollars/FourDollars";
import { FRAMES as FOUR } from "./shorts/four-dollars/shots";
import { Composition, Still } from "remotion";
import { DuoStill, DuoStill2, DuoStill3, FacesSheet, HairChoices, MortimerFaces, MortimerSheet, NoodleSheet, PetSheet, PrestonFaces, PrestonSheet, RoccoFaces, RoccoSheet, RoccoStill, SterlingFaces, SterlingSheet, VillainSheet, WafflesSheet } from "./sheets/CharacterSheets";
import { SmileDetector, SmileDetectorCover } from "./shorts/smile-detector/SmileDetector";
import { FRAMES } from "./shorts/smile-detector/world";
import { TestCube } from "./TestCube";
import { FPS, HEIGHT, WIDTH, seconds } from "./video";

// The list of videos and pictures. Each new short gets its own <Composition> here.
export const Root = () => (
  <>
    <Composition id="SmileDetector" component={SmileDetector} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FourDollars" component={FourDollars} durationInFrames={FOUR} fps={30} width={WIDTH} height={HEIGHT} />
    <Still id="SmileDetectorCover" component={SmileDetectorCover} width={WIDTH} height={HEIGHT} />
    <Composition id="TestCube" component={TestCube} durationInFrames={seconds(3)} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Still id="VillainSheet" component={VillainSheet} width={1920} height={1240} />
    <Still id="PetSheet" component={PetSheet} width={1920} height={1080} />
    <Still id="FacesSheet" component={FacesSheet} width={2410} height={1440} />
    <Still id="DuoStill" component={DuoStill} width={WIDTH} height={HEIGHT} />
    <Still id="PrestonSheet" component={PrestonSheet} width={1920} height={1160} />
    <Still id="PrestonFaces" component={PrestonFaces} width={2410} height={1440} />
    <Still id="WafflesSheet" component={WafflesSheet} width={1920} height={1080} />
    <Still id="DuoStill2" component={DuoStill2} width={WIDTH} height={HEIGHT} />
    <Still id="SterlingSheet" component={SterlingSheet} width={1920} height={1160} />
    <Still id="SterlingFaces" component={SterlingFaces} width={2410} height={1440} />
    <Still id="MortimerSheet" component={MortimerSheet} width={1920} height={1160} />
    <Still id="MortimerFaces" component={MortimerFaces} width={2410} height={1440} />
    <Still id="HairChoices" component={HairChoices} width={1230} height={1890} />
    <Still id="RoccoSheet" component={RoccoSheet} width={1920} height={1160} />
    <Still id="RoccoFaces" component={RoccoFaces} width={2410} height={1440} />
    <Still id="RoccoStill" component={RoccoStill} width={WIDTH} height={HEIGHT} />
    <Still id="NoodleSheet" component={NoodleSheet} width={1920} height={1080} />
    <Still id="DuoStill3" component={DuoStill3} width={WIDTH} height={HEIGHT} />
  </>
);
