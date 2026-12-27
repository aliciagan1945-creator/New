import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/abril-fatface/400.css";
import "@fontsource/bangers/400.css";
import "@fontsource/poppins/800.css";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Html5Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { HEIGHT, WIDTH } from "../../video";
import { CARDS, Hud, cardAt } from "./Hud";
import captions from "./captions.json";
import timing from "./timing.json";
import { SHOTS, shotAt } from "./shots";
import { BEAT, FOV, T, World, bounce } from "./world";

const fontReady = delayRender("Loading the fonts");
Promise.all(["800 90px Poppins", "400 90px 'Abril Fatface'", "400 90px Bangers"].map((f) => document.fonts.load(f))).then(() => continueRender(fontReady));

const { clamp, lerp } = THREE.MathUtils;
const OUTLINE = "#14161f";
const HUSH = T.happy + 38; // from here on: silence
const HONKS = timing.items.filter((i) => i.kind === "honk") as { id: string; size: string; at: number; len: number }[];
const honkAt = (f: number) => HONKS.find((h) => f >= h.at && f < h.at + h.len);
const loudest = (h: (typeof HONKS)[number]) => ({ bike: 0.35, truck: 0.7, ship: 1 })[h.size]!;

const Film = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const world = useMemo(() => new World(SHOTS), []);
  useLayoutEffect(() => {
    const c = world.update(frame);
    const h = honkAt(frame);
    const n = h ? frame - h.at : 0;
    const s = h ? loudest(h) * Math.max(0, 1 - n / (h.size === "ship" ? 55 : 26)) * 0.17 : 0;
    const shake = new THREE.Vector3(Math.sin(n * 12.9) * s, Math.sin(n * 8.3 + 1) * s, 0);
    camera.position.set(...c.from).add(shake);
    camera.up.set(0, 1, 0);
    camera.lookAt(new THREE.Vector3(...c.to).add(shake));
    camera.rotateZ(c.roll);
    (camera as THREE.PerspectiveCamera).fov = c.fov ?? FOV;
    // The picture jumps 3% on every beat.
    const beat = frame % BEAT;
    (camera as THREE.PerspectiveCamera).zoom = frame >= HUSH && frame < T.h7 ? 1 : 1 + 0.028 * Math.exp(-beat / 3);
    camera.updateProjectionMatrix();
  }, [frame, world, camera]);
  return <primitive object={world.root} />;
};

const text = (size: number, stroke: number): React.CSSProperties => ({ fontFamily: "Poppins", fontWeight: 800, fontSize: size, WebkitTextStroke: `${stroke}px ${OUTLINE}`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

const Captions = ({ frame }: { frame: number }) => {
  const c = captions.find((x) => frame >= x.at && frame < x.end) as { at: number; text: string; key: boolean; pre?: string } | undefined;
  if (!c || cardAt(frame)) return null;
  const s = 1 + 0.12 * Math.max(0, 1 - (frame - c.at) / 3);
  const key = { color: "#f8cc4a" };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: HEIGHT * (frame >= T.comment ? 0.1 : frame < T.chair ? 0.68 : RED.some(([a, b]) => frame >= a && frame < b) ? 0.84 : 0.755), textAlign: "center", color: "#fff", transform: `scale(${s})`, filter: "drop-shadow(0 6px 0 rgba(20,22,31,.45))", ...text(frame >= T.comment ? 104 : c.key && !c.pre ? 94 : 80, 21) }}>
      {c.pre ? <span>{c.pre} </span> : null}
      <span style={c.key ? key : {}}>{c.text}</span>
    </div>
  );
};

// The comic word. It grows with every new horn.
const HonkWord = ({ frame }: { frame: number }) => {
  const h = honkAt(frame);
  if (!h) return null;
  const n = frame - h.at;
  if (n > (h.id === "h7" ? 24 : h.id === "h6" ? 60 : 99)) return null;
  const size = h.size === "bike" ? { h1: 330, h2: 370, h3: 400, h4: 440 }[h.id]! : h.size === "truck" ? 400 : 420;
  // The word sits above his hair, so Noodle and her horn stay in view.
  const word = h.size === "bike" ? "HONK!" : h.size === "truck" ? "HOOONK!" : "HOOOONK!";
  const s = clamp(bounce(n + 2, 7), 0.45, 1.3) + 0.04 * Math.sin(n * 2.4) * Math.max(0, 1 - n / 40);
  const width = size * (h.size === "bike" ? 2.05 : h.size === "truck" ? 3.3 : 3.75);
  const fit = Math.min(1, 1000 / width);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 105, textAlign: "center", transform: `rotate(${-6 + 1.5 * Math.sin(n * 1.7)}deg) scale(${s * fit})`, fontFamily: "Bangers", fontSize: size, lineHeight: 1, letterSpacing: 4, whiteSpace: "nowrap", marginInline: -400, color: h.size === "bike" ? "#ffe03a" : h.size === "truck" ? "#ff9a2e" : "#ff4438", WebkitTextStroke: `${size * 0.13}px ${OUTLINE}`, paintOrder: "stroke fill", filter: "drop-shadow(0 12px 0 rgba(20,22,31,.55))" }}>
      {word}
    </div>
  );
};

// Curved sound lines that fly out of the horn.
const SoundLines = ({ frame }: { frame: number }) => {
  const h = honkAt(frame);
  if (!h || frame - h.at < ({ h6: 12, h3: 99 } as Record<string, number>)[h.id]) return null;
  const n = frame - h.at;
  const p = loudest(h);
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute" }}>
      {Array.from({ length: 4 }, (_, i) => {
        const t = ((n * 0.09 + i / 4) % 1);
        const r = 90 + t * (420 + 480 * p);
        return <path key={i} d={`M ${390 + r * 0.86} ${740 - r * 0.5} A ${r} ${r} 0 0 1 ${390 + r * 0.86} ${740 + r * 0.5}`} fill="none" stroke="#fff" strokeWidth={(10 + 16 * p) * (1 - t)} strokeLinecap="round" opacity={(1 - t) * Math.max(0, 1 - n / (h.len * 0.95))} />;
      })}
    </svg>
  );
};

const Tag = ({ x, y, children, color, k, rot = -4 }: { x: number; y: number; children: React.ReactNode; color: string; k: number; rot?: number }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${Math.max(0, k)})`, background: color, border: `12px solid ${OUTLINE}`, borderRadius: 40, padding: "4px 44px", color: "#fff", ...text(150, 22) }}>{children}</div>
);

const fadeOut = (m: number, d: number) => clamp(1 - m / d, 0, 1);
const Extras = ({ frame }: { frame: number }) => {
  const n = (id: string) => frame - T[id];
  const out: React.ReactNode[] = [];
  // Sleep letters.
  if (n("asleep") >= 28 && n("asleep") < 40) for (let i = 0; i < 3; i++) {
    const t = ((n("asleep") - 28) / 34 + i / 3) % 1;
    out.push(<div key={`z${i}`} style={{ position: "absolute", left: 690 + t * 190 + 24 * Math.sin(t * 9), top: 700 - t * 420, color: "#dff3ff", opacity: Math.min(1, (1 - t) * 3), ...text(70 + 90 * t, 18) }}>Z</div>);
  }
  // Nine hours: a counter that jumps, then a medal line.
  if (n("nine") >= 0 && frame < T.asleep) {
    const k = clamp(n("nine") / 38, 0, 1);
    const hours = Math.round(9 * k);
    out.push(
      <div key="record" style={{ position: "absolute", left: "50%", top: 250, transform: `translate(-50%,-50%) rotate(-2deg) scale(${1 + 0.25 * Math.max(0, 1 - Math.abs(n("nine") - 40) / 6)})`, background: k < 1 ? "#1d2348" : "#e8304a", border: `12px solid ${OUTLINE}`, borderRadius: 30, padding: "18px 50px", textAlign: "center", fontFamily: "'Abril Fatface'", color: "#fff6e3", whiteSpace: "nowrap", lineHeight: 1.1 }}>
        <div style={{ fontSize: 62 }}>{k < 1 ? "HOURS WITHOUT A SMILE" : "NEW RECORD!"}</div>
        <div style={{ fontSize: 170, color: "#ffe03a" }}>{hours}:00</div>
      </div>,
    );
  }
  if (n("bear") >= 0 && frame < T.thinks) out.push(<div key="yr" style={{ position: "absolute", left: "50%", top: 235, transform: `translate(-50%,-50%) rotate(3deg) scale(${bounce(n("bear") - 6, 8)})`, background: "#fff6e3", border: `12px solid ${OUTLINE}`, borderRadius: 26, padding: "14px 48px", fontFamily: "'Abril Fatface'", fontSize: 84, color: OUTLINE, whiteSpace: "nowrap" }}>REAL STUDY, 1987</div>);
  if (n("a") >= 0 && frame < T.b) {
    out.push(<Tag key="A" x={190} y={330} color="#e8304a" k={bounce(n("a"), 8)}>A</Tag>);
    // What the shoes shout.
    [["I ATE THE LAST DONUT!", 330, 690, -7, 14], ["I SLEEP WITH A NIGHT LIGHT!", 700, 900, 5, 27]].forEach(([s, x, y, r, t], i) => {
      const k = bounce(n("a") - (t as number), 7);
      if (n("a") > (t as number) && n("a") < 46) out.push(<div key={`s${i}`} style={{ position: "absolute", left: x as number, top: y as number, transform: `translate(-50%,-50%) rotate(${(r as number) + Math.sin(frame * 1.9)}deg) scale(${Math.max(0, k)})`, background: "#fff", border: `10px solid ${OUTLINE}`, borderRadius: 60, padding: "16px 34px", fontFamily: "Bangers", fontSize: i ? 84 : 92, color: OUTLINE, width: i ? 600 : 520, textAlign: "center", lineHeight: 1.05 }}>{s}</div>);
    });
  }
  if (n("b") >= 0 && frame < T.comment) out.push(<Tag key="B" x={890} y={330} color="#2f6bff" k={bounce(n("b"), 8)} rot={4}>B</Tag>);
  // Ha ha ha.
  for (const [id, a, z] of [["funny", 14, 36], ["funny2", 2, 24]] as const) if (n(id) >= a && n(id) < z)
    [[190, 620, -14, 150], [900, 760, 10, 170], [215, 960, -8, 185]].forEach(([x, y, r, size], i) => {
      const k = bounce(n(id) - a - i * 4, 5);
      if (n(id) >= a + i * 4) out.push(<div key={`${id}${i}`} style={{ position: "absolute", left: x + 8 * Math.sin(frame * 2 + i), top: y, transform: `translate(-50%,-50%) rotate(${r + 5 * Math.sin(frame * 1.1 + i)}deg) scale(${k})`, fontFamily: "Bangers", fontSize: size, color: "#ffe03a", WebkitTextStroke: `${size * 0.15}px ${OUTLINE}`, paintOrder: "stroke fill" }}>HA!</div>);
    });
  // What the device sees.
  if (n("detector") >= 26 && frame < T.every) {
    const m = n("detector") - 26;
    const p = Math.round(lerp(2, 100, clamp((m - 6) / 9, 0, 1)));
    const c = p > 60 ? "#ff3d3d" : "#5dffb0";
    out.push(
      <svg key="scan" width={WIDTH} height={HEIGHT} style={{ position: "absolute" }}>
        <g fill="none" stroke={c} strokeWidth={16} strokeLinecap="round">
          {[[130, 600, 1, 1], [950, 600, -1, 1], [130, 1160, 1, -1], [950, 1160, -1, -1]].map(([x, y, a, b]) => <path key={`${x}${y}`} d={`M ${x + 90 * a} ${y} H ${x} V ${y + 90 * b}`} />)}
          <line x1={130} x2={950} y1={880 + 250 * Math.sin(m * 0.5)} y2={880 + 250 * Math.sin(m * 0.5)} strokeWidth={8} opacity={0.8} />
        </g>
      </svg>,
      <div key="pct" style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", ...text(120, 24), color: c }}>SMILE {p}%</div>,
    );
  }
  // Looking out through the horn.
  if (n("h3") >= 0 && n("h3") < 24) out.push(
    <svg key="bell" width={WIDTH} height={HEIGHT} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <path fillRule="evenodd" d="M -200 -200 H 1280 V 2120 H -200 Z M 540 330 A 500 640 0 1 0 540.1 330 Z" fill="#c9861a" stroke={OUTLINE} strokeWidth={26} />
      <path d="M 540 230 A 590 740 0 1 0 540.1 230 Z" fill="none" stroke="#8a5510" strokeWidth={34} />
      <path d="M 540 60 A 720 900 0 1 0 540.1 60 Z" fill="none" stroke="#5f390a" strokeWidth={60} />
      {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283 + 0.2; const q = 1 + 0.25 * ((n("h3") * 0.4 + i * 0.37) % 1); return <line key={i} x1={540 + 390 * q * Math.sin(a)} y1={970 + 500 * q * Math.cos(a)} x2={540 + 480 * q * Math.sin(a)} y2={970 + 615 * q * Math.cos(a)} stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={fadeOut(n("h3"), 20)} />; })}
    </svg>,
  );
  if (n("comment") >= 0) {
    const w = 1 + 0.05 * Math.sin((n("comment") / 6) * Math.PI);
    out.push(<Tag key="A2" x={190} y={560} color="#e8304a" k={bounce(n("comment"), 7) * w} rot={-6}>A</Tag>, <Tag key="B2" x={890} y={560} color="#2f6bff" k={bounce(n("comment") - 5, 7) * (2 - w)} rot={6}>B</Tag>);
  }
  return <>{out}</>;
};

// The light gets worse with every hour he spends in the chair, and it comes back for the cat.
type Mood = { dim: number; color: number; corner: number; tint: string };
const LIGHT: [number, Mood][] = [
  [0, { dim: 1, color: 1, corner: 0.22, tint: "18,12,48" }],
  [T.chair, { dim: 0.96, color: 1, corner: 0.5, tint: "10,16,48" }],
  [T.hour1, { dim: 1, color: 1, corner: 0.35, tint: "10,16,48" }],
  [T.hour17, { dim: 0.88, color: 0.9, corner: 0.72, tint: "52,18,10" }],
  [T.trynot, { dim: 1, color: 1, corner: 0.35, tint: "52,18,10" }],
  [T.thinks + 34, { dim: 0.86, color: 0.88, corner: 0.75, tint: "52,18,10" }],
  [T.day3, { dim: 0.76, color: 0.74, corner: 0.95, tint: "4,6,26" }],
  [T.presses + 30, { dim: 0.85, color: 0.8, corner: 0.8, tint: "4,6,26" }],
  [T.presses + 58, { dim: 1, color: 1.08, corner: 0.2, tint: "18,12,48" }],
  [T.happy, { dim: 0.92, color: 0.95, corner: 0.6, tint: "4,6,26" }],
  [T.h7 + 46, { dim: 1, color: 1, corner: 0.4, tint: "10,16,48" }],
];
const RED: [number, number][] = [[T.every + 28, T.every + 40], [T.dream + 38, T.h6], [T.silence + 14, T.silence + 23]];
const lightAt = (f: number) => LIGHT.filter(([a]) => f >= a).pop()![1];
const INSERTS = 21; // shots shorter than this are cut hard, without the fast camera smear

export const SmileDetector = () => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  const i = SHOTS.indexOf(shot);
  const n = frame - shot.at;
  const h = honkAt(frame);
  // The first two frames after some cuts are smeared, like a fast camera turn.
  const len = (SHOTS[i + 1]?.at ?? 1e9) - shot.at;
  const smear = i > 0 && i % 3 === 0 && len > INSERTS && !HONKS.some((q) => q.at === shot.at) && !CARDS.some((c) => c.at === shot.at) && shot.at !== HUSH && n < 3 ? 1 - n / 3 : 0;
  const hitAt = h && h.size === "ship" ? frame - h.at - (h.id === "h6" ? 12 : 0) : 99;
  const broken = frame - (T.regret + 42);
  const flash = hitAt === 0 || hitAt === 1 || broken === 0;
  const grey = !flash && ((hitAt > 1 && hitAt < 5) || (broken > 0 && broken < 4));
  const mood = lightAt(frame);
  const red = RED.some(([a, b]) => frame >= a && frame < b);
  const blast = h ? Math.max(0, 1 - (frame - h.at) / 20) * loudest(h) : 0;
  const alone = frame >= HUSH && frame < T.silence + 14;
  const dim = flash ? "" : `brightness(${mood.dim}) saturate(${mood.color})`;
  const filters = [dim, smear ? `blur(${14 * smear}px)` : "", flash ? "invert(1)" : "", grey ? "grayscale(1) contrast(1.25)" : ""].join(" ").trim();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: filters || undefined, transform: smear ? `translateX(${(i % 4 ? -1 : 1) * 130 * smear}px) scale(${1 + 0.28 * smear})` : undefined }}>
        <ThreeCanvas flat shadows="percentage" width={WIDTH} height={HEIGHT} camera={{ position: [0, 2, 16], fov: FOV, near: 0.5, far: 80 }}>
          <Film />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 68% at 50% 45%, transparent 40%, rgba(${mood.tint},${mood.corner}) 112%)` }} />
      {red ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, rgba(255,30,40,.05), rgba(255,20,40,${0.55 + 0.25 * Math.sin(frame * 1.3)}) 110%)` }} /> : null}
      {blast ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 40% 40%, transparent 40%, rgba(255,120,20,${0.6 * blast}) 110%)` }} /> : null}
      {alone ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 27% 25% at 53% 59%, transparent 78%, #04050f 84%)" }} /> : null}
      <SoundLines frame={frame} />
      <Extras frame={frame} />
      <Hud frame={frame} />
      <HonkWord frame={frame} />
      <Captions frame={frame} />
      <Html5Audio src={staticFile("smile-detector/mix.wav")} />
    </AbsoluteFill>
  );
};

const CoverScene = () => {
  const { camera } = useThree();
  const world = useMemo(() => new World(SHOTS), []);
  useLayoutEffect(() => {
    const c = world.cover();
    camera.position.set(...c.from);
    camera.lookAt(...c.to);
    camera.rotateZ(c.roll);
  }, [world, camera]);
  return <primitive object={world.root} />;
};

export const SmileDetectorCover = () => {
  const line = (size: number, color: string): React.CSSProperties => ({ color, ...text(size, size * 0.2) });
  return (
    <AbsoluteFill>
      <ThreeCanvas flat shadows="percentage" width={WIDTH} height={HEIGHT} camera={{ position: [0, 2, 16], fov: FOV, near: 0.5, far: 80 }}>
        <CoverScene />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 55%, transparent 45%, rgba(18,12,48,.6) 115%)" }} />
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", lineHeight: 1.04, transform: "rotate(-2deg)" }}>
        <div style={line(84, "#fff")}>HE SOLD YOUR CAT'S</div>
        <div style={line(192, "#e6ff3a")}>SHADOW</div>
        <div style={{ ...line(88, "#fff"), marginTop: 10 }}>NOW HE CAN'T <span style={{ color: "#ff5a4a" }}>SMILE</span></div>
      </div>
    </AbsoluteFill>
  );
};
