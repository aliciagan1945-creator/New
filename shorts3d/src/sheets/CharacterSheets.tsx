import { ThreeCanvas } from "@remotion/three";
import "@fontsource/poppins/800.css";
import { useMemo } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { button } from "../characters/button";
import { FACES, Face } from "../characters/face";
import { noodle } from "../characters/noodle";
import { HEAD_Y, plume } from "../characters/plume";
import { PRESTON_HEAD_Y, preston } from "../characters/preston";
import { GRIN, ROCCO_HEAD_Y, rocco } from "../characters/rocco";
import { PEACH, SKY, VIOLET, room } from "../characters/room";
import { HairColor, Look, MORTIMER, STERLING, suited } from "../characters/sterling";
import { waffles } from "../characters/waffles";
import { sun } from "../toon/ink";

const fontReady = delayRender("Loading the label font");
document.fonts.load("800 40px Poppins").then(() => continueRender(fontReady));

type Shot = { width: number; height: number; from: [number, number, number]; to: [number, number, number]; fov: number; build: () => THREE.Object3D[] };

export const Scene = ({ width, height, from, to, fov, build }: Shot) => {
  const root = useMemo(() => {
    const g = new THREE.Group();
    g.add(...build(), sun(new THREE.Vector3(to[0], to[1], 0), 6));
    return g;
  }, []);
  return (
    <ThreeCanvas flat shadows="percentage" width={width} height={height} camera={{ position: from, fov, near: 1, far: 60 }} onCreated={({ camera }) => camera.lookAt(...to)}>
      <primitive object={root} />
    </ThreeCanvas>
  );
};

const put = (o: THREE.Object3D, x: number, y: number, z: number, ry = 0, s = 1) => {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  o.scale.setScalar(s);
  return o;
};

const Label = ({ x, y, size = 40, children }: { x: number; y: number; size?: number; children: string }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: "Poppins", fontWeight: 800, fontSize: size, color: "white", WebkitTextStroke: `${size * 0.24}px #1a1214`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
    {children}
  </div>
);

const VIEWS: [string, number][] = [["FRONT", 0], ["SIDE", Math.PI / 2], ["BACK", Math.PI]];

export const VillainSheet = () => (
  <AbsoluteFill>
    <Scene width={1920} height={1240} fov={16} from={[0, 2.7, 19.5]} to={[0, 2.2, 0]} build={() => [room(), ...VIEWS.map(([, r], i) => put(plume(), (i - 1) * 2.75, 0, 0, r))]} />
    <Label x={960} y={62} size={62}>CHADWICK PLUME</Label>
    {VIEWS.map(([n], i) => <Label key={n} x={960 + (i - 1) * 620} y={1188}>{n}</Label>)}
  </AbsoluteFill>
);

export const PetSheet = () => (
  <AbsoluteFill>
    <Scene width={1920} height={1080} fov={14} from={[0, 1.75, 12.4]} to={[0, 1.08, 0]} build={() => [room({ wallZ: -1.1 }), ...VIEWS.map(([, r], i) => put(button(), (i - 1) * 1.68, 0, 0, r))]} />
    <Label x={960} y={62} size={62}>BUTTON</Label>
    {VIEWS.map(([n], i) => <Label key={n} x={960 + (i - 1) * 590} y={1028}>{n}</Label>)}
  </AbsoluteFill>
);

type FacesProps = { headY: number; fov: number; build: (f: Face) => THREE.Object3D[] };

const TenFaces = ({ headY, fov, build }: FacesProps) => (
  <AbsoluteFill style={{ backgroundColor: "#1a1214" }}>
    {FACES.map((f, i) => {
      const [w, h] = [470, 640];
      const [x, y] = [10 + (i % 5) * (w + 10), 10 + Math.floor(i / 5) * (h + 74)];
      return (
        <div key={f.name} style={{ position: "absolute", left: x, top: y, width: w, height: h + 64 }}>
          <Scene width={w} height={h} fov={fov} from={[0.5, headY + 0.2, 13]} to={[0.02, headY + 0.18, 0]} build={() => build(f)} />
          <Label x={w / 2} y={h + 32} size={34}>{`${i + 1}. ${f.name}`}</Label>
        </div>
      );
    })}
  </AbsoluteFill>
);

export const FacesSheet = () => <TenFaces headY={HEAD_Y} fov={13} build={(f) => [room(), plume(f)]} />;
export const PrestonFaces = () => <TenFaces headY={PRESTON_HEAD_Y} fov={15.4} build={(f) => [room({ colors: PEACH }), preston(f)]} />;

export const PrestonSheet = () => (
  <AbsoluteFill>
    <Scene width={1920} height={1160} fov={15.6} from={[0, 2.7, 19.5]} to={[0, 2.16, 0]} build={() => [room({ colors: PEACH }), ...VIEWS.map(([, r], i) => put(preston(), (i - 1) * 2.65, 0, 0, r))]} />
    <Label x={960} y={62} size={62}>PRESTON VANDERHORN</Label>
    {VIEWS.map(([n], i) => <Label key={n} x={960 + (i - 1) * 620} y={1110}>{n}</Label>)}
  </AbsoluteFill>
);

export const WafflesSheet = () => (
  <AbsoluteFill>
    <Scene width={1920} height={1080} fov={14} from={[0, 1.7, 12.4]} to={[0, 0.93, 0]} build={() => [room({ wallZ: -1.1, colors: PEACH }), ...VIEWS.map(([, r], i) => put(waffles(), (i - 1) * 1.72 + (i === 0 ? 0.12 : i === 2 ? -0.12 : 0), 0, 0, r))]} />
    <Label x={960} y={62} size={62}>WAFFLES</Label>
    {VIEWS.map(([n], i) => <Label key={n} x={960 + (i - 1) * 600} y={1030}>{n}</Label>)}
  </AbsoluteFill>
);

export const DuoStill2 = () => (
  <AbsoluteFill>
    <Scene width={1080} height={1920} fov={21.5} from={[0.9, 3.1, 16.5]} to={[0.1, 2.3, 0]} build={() => [room({ round: true, rug: true, colors: PEACH }), put(preston(), -0.2, 0.05, 0, 0.1), put(waffles(), 1.02, 0.05, 1.1, -0.25, 0.82)]} />
  </AbsoluteFill>
);

export const DuoStill = () => (
  <AbsoluteFill>
    <Scene width={1080} height={1920} fov={21.5} from={[0.9, 3.1, 16.5]} to={[0.1, 2.3, 0]} build={() => [room({ window: true, rug: true }), put(plume(), -0.15, 0.05, 0, 0.12), put(button(), 0.98, 0.05, 1.05, -0.3, 0.82)]} />
  </AbsoluteFill>
);

const SuitSheet = ({ look, color, name }: { look: Look; color: HairColor; name: string }) => (
  <AbsoluteFill>
    <Scene width={1920} height={1160} fov={16} from={[0, 2.7, 19.5]} to={[0, 2.2, 0]} build={() => [room({ colors: VIOLET }), ...VIEWS.map(([, r], i) => put(suited(look, color), (i - 1) * 2.7, 0, 0, r))]} />
    <Label x={960} y={62} size={62}>{name}</Label>
    {VIEWS.map(([n], i) => <Label key={n} x={960 + (i - 1) * 620} y={1110}>{n}</Label>)}
  </AbsoluteFill>
);
export const SterlingSheet = () => <SuitSheet look={STERLING} color="black" name="STERLING GRUBB" />;
export const MortimerSheet = () => <SuitSheet look={MORTIMER} color="white" name="MORTIMER CRISP" />;

export const SterlingFaces = () => <TenFaces headY={STERLING.headY - 0.12} fov={12.6} build={(f) => [room({ colors: VIOLET }), suited(STERLING, "black", f, "down")]} />;
export const MortimerFaces = () => <TenFaces headY={MORTIMER.headY - 0.12} fov={12.2} build={(f) => [room({ colors: VIOLET }), suited(MORTIMER, "white", f, "down")]} />;

const CHOICES: [string, Look, HairColor][] = [["1A. Sterling, black", STERLING, "black"], ["1B. Sterling, white", STERLING, "white"], ["2A. Mortimer, black", MORTIMER, "black"], ["2B. Mortimer, white", MORTIMER, "white"]];
export const HairChoices = () => (
  <AbsoluteFill style={{ backgroundColor: "#1a1214" }}>
    {CHOICES.map(([name, look, color], i) => {
      const [w, h] = [600, 860];
      return (
        <div key={name} style={{ position: "absolute", left: 10 + (i % 2) * (w + 10), top: 10 + Math.floor(i / 2) * (h + 80), width: w, height: h + 70 }}>
          <Scene width={w} height={h} fov={12.8} from={[0.5, look.headY, 13]} to={[0.02, look.headY - 0.15, 0]} build={() => [room({ colors: VIOLET }), suited(look, color)]} />
          <Label x={w / 2} y={h + 35} size={38}>{name}</Label>
        </div>
      );
    })}
  </AbsoluteFill>
);

export const RoccoSheet = () => (
  <AbsoluteFill>
    <Scene width={1920} height={1160} fov={15.8} from={[0, 2.7, 19.5]} to={[0, 2.16, 0]} build={() => [room({ colors: SKY }), ...VIEWS.map(([, r], i) => put(rocco(), (i - 1) * 2.75, 0, 0, r))]} />
    <Label x={960} y={62} size={62}>ROCCO SPRATT</Label>
    {VIEWS.map(([n], i) => <Label key={n} x={960 + (i - 1) * 620} y={1110}>{n}</Label>)}
  </AbsoluteFill>
);

export const RoccoStill = () => (
  <AbsoluteFill>
    <Scene width={1080} height={1920} fov={19} from={[0.9, 2.8, 16.5]} to={[0.02, 2.3, 0]} build={() => [room({ rug: true, colors: SKY }), put(rocco(), 0, 0.05, 0.3, 0.06)]} />
  </AbsoluteFill>
);

export const NoodleSheet = () => (
  <AbsoluteFill>
    <Scene width={1920} height={1080} fov={13.4} from={[0, 1.65, 12.4]} to={[0, 0.98, 0]} build={() => [room({ wallZ: -1.1, colors: SKY }), ...VIEWS.map(([, r], i) => put(noodle(), (i - 1) * 1.68, 0, 0, r))]} />
    <Label x={960} y={62} size={62}>NOODLE</Label>
    {VIEWS.map(([n], i) => <Label key={n} x={960 + (i - 1) * 610} y={1028}>{n}</Label>)}
  </AbsoluteFill>
);

export const DuoStill3 = () => (
  <AbsoluteFill>
    <Scene width={1080} height={1920} fov={21.5} from={[0.5, 2.6, 16.5]} to={[0.2, 2.1, 0]} build={() => [room({ rug: true, colors: SKY }), put(rocco(), -0.6, 0.05, 0.1, 0.12), put(noodle(), 0.85, 0.05, 0.9, -0.12, 0.76)]} />
  </AbsoluteFill>
);

export const RoccoFaces = () => <TenFaces headY={ROCCO_HEAD_Y - 0.05} fov={10.6} build={(f) => [room({ colors: SKY }), rocco(f === FACES[0] ? { ...GRIN, wilt: 0 } : f)]} />;
