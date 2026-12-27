import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/abril-fatface/400.css";
import "@fontsource/poppins/800.css";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { HEIGHT, WIDTH } from "../../video";
import { FOV } from "../smile-detector/world";
import { Plate1645 } from "./Plate";
import { shotAt } from "./shots";
import { World } from "./world";

const fontReady = delayRender("Loading the fonts");
Promise.all(["800 90px Poppins", "400 90px 'Abril Fatface'"].map((f) => document.fonts.load(f))).then(() => continueRender(fontReady));

const Film = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const world = useMemo(() => new World(), []);
  useLayoutEffect(() => {
    const s = shotAt(frame);
    const n = frame - s.at;
    world.clear();
    const c = world.aim(s.run(world, n, frame));
    const h = s.honk === undefined ? 0 : 0.12 * Math.exp(-(n - s.honk) / 9);
    const shake = new THREE.Vector3(Math.sin(n * 2.9) * h, Math.sin(n * 2.3 + 1) * h, 0);
    camera.position.set(...c.from).add(shake);
    camera.up.set(0, 1, 0);
    camera.lookAt(new THREE.Vector3(...c.to).add(shake.multiplyScalar(0.7)));
    camera.rotateZ(c.roll);
    (camera as THREE.PerspectiveCamera).fov = FOV;
    camera.updateProjectionMatrix();
  }, [frame, world, camera]);
  return <primitive object={world.root} />;
};

const text = (size: number, stroke: number): React.CSSProperties => ({ fontFamily: "Poppins", fontWeight: 800, fontSize: size, WebkitTextStroke: `${stroke}px #14161f`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

export const FourDollars = () => {
  const frame = useCurrentFrame();
  const s = shotAt(frame);
  const n = frame - s.at;
  const dark = s.dark ?? 0.35;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `saturate(${0.86 - 0.18 * dark}) brightness(${1.1 - 0.12 * dark}) contrast(1.05)` }}>
        <ThreeCanvas flat shadows="percentage" width={WIDTH} height={HEIGHT} camera={{ position: [0, 2, 16], fov: FOV, near: 0.5, far: 80 }}>
          <Film />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 74% 62% at 50% 44%, transparent 36%, rgba(9,13,24,${0.3 + 0.38 * dark}) 118%)` }} />
      {s.plate ? <Plate1645 n={n} /> : null}
      {s.awake ? (
        <div style={{ position: "absolute", left: 64, top: 96, background: "#171a20", border: "6px solid #b98d3f", padding: "10px 30px 14px", fontFamily: "'Abril Fatface'", color: "#efe4c8", lineHeight: 1, textAlign: "center" }}>
          <div style={{ fontSize: 30, letterSpacing: 9, color: "#b98d3f", marginRight: -9, marginBottom: 8 }}>AWAKE</div>
          <div style={{ fontSize: 66 }}>{s.awake}</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: HEIGHT * 0.79, textAlign: "center", color: "#fff", filter: "drop-shadow(0 5px 0 rgba(20,22,31,.45))", ...text(76, 19) }}>
        {s.say ? <span>{s.say} </span> : null}
        <span style={{ color: "#f0c654" }}>{s.key}</span>
      </div>
    </AbsoluteFill>
  );
};
