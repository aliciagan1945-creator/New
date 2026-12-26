import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Caption } from "./Caption";

const Cube = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / durationInFrames; // One full turn over the whole video.

  return (
    <mesh castShadow position={[0, 1.7 + Math.sin(t * Math.PI * 4) * 0.12, 0]} rotation={[0.35, t * Math.PI * 2, 0]}>
      <boxGeometry args={[1.8, 1.8, 1.8]} />
      {["#ff6b4a", "#ffb03a", "#ffd76a", "#c94a34", "#2fa8a0", "#3d6fd6"].map((color, side) => (
        <meshStandardMaterial key={side} attach={`material-${side}`} color={color} roughness={0.45} />
      ))}
    </mesh>
  );
};

export const TestCube = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#27304a" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ position: [0, 3, 9], fov: 45 }}
        onCreated={({ camera }) => camera.lookAt(0, 1, 0)}
      >
        <color attach="background" args={["#27304a"]} />
        <fog attach="fog" args={["#27304a", 10, 24]} />
        <hemisphereLight args={["#cfe0ff", "#3a3550", 1.4]} />
        <directionalLight
          castShadow
          position={[4, 8, 5]}
          intensity={3}
          color="#fff1dc"
          shadow-mapSize={[2048, 2048]}
        />
        <Cube />
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#4a5678" roughness={0.9} />
        </mesh>
      </ThreeCanvas>
      <Caption>Your 3D studio is ready!</Caption>
      <Audio src={staticFile("test-chime.wav")} />
    </AbsoluteFill>
  );
};
