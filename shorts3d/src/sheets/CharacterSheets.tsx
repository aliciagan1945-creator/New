import { ThreeCanvas } from "@remotion/three";
import "@fontsource/poppins/800.css";
import { useMemo } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { button } from "../characters/button";
import { FACES, HEAD_Y, plume } from "../characters/plume";
import { room } from "../characters/room";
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

export const FacesSheet = () => (
  <AbsoluteFill style={{ backgroundColor: "#1a1214" }}>
    {FACES.map((f, i) => {
      const [w, h] = [470, 640];
      const [x, y] = [10 + (i % 5) * (w + 10), 10 + Math.floor(i / 5) * (h + 74)];
      return (
        <div key={f.name} style={{ position: "absolute", left: x, top: y, width: w, height: h + 64 }}>
          <Scene width={w} height={h} fov={13} from={[0.5, HEAD_Y + 0.2, 13]} to={[0.02, HEAD_Y + 0.18, 0]} build={() => [room(), plume(f)]} />
          <Label x={w / 2} y={h + 32} size={34}>{`${i + 1}. ${f.name}`}</Label>
        </div>
      );
    })}
  </AbsoluteFill>
);

export const DuoStill = () => (
  <AbsoluteFill>
    <Scene width={1080} height={1920} fov={21.5} from={[0.9, 3.1, 16.5]} to={[0.1, 2.3, 0]} build={() => [room({ window: true, rug: true }), put(plume(), -0.15, 0.05, 0, 0.12), put(button(), 0.98, 0.05, 1.05, -0.3, 0.82)]} />
  </AbsoluteFill>
);
