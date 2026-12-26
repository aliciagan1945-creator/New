import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/abril-fatface/400.css";
import "@fontsource/bangers/400.css";
import "@fontsource/poppins/800.css";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Html5Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { HEIGHT, WIDTH } from "../../video";
import captions from "./captions.json";
import timing from "./timing.json";
import { BEAT, FOV, INHALE, SHOTS, T, World, bounce, shotAt } from "./world";

const fontReady = delayRender("Loading the fonts");
Promise.all(["800 90px Poppins", "400 90px 'Abril Fatface'", "400 90px Bangers"].map((f) => document.fonts.load(f))).then(() => continueRender(fontReady));

const { clamp, lerp } = THREE.MathUtils;
const OUTLINE = "#14161f";
const HONKS = timing.items.filter((i) => i.kind === "honk") as { id: string; size: string; at: number; len: number }[];
const honkAt = (f: number) => HONKS.find((h) => f >= h.at && f < h.at + h.len);
const CARDS: [number, string, string, string, number][] = [[T.hour1, "HOUR", "ONE", "#5b3fd6", 1], [T.hour17, "HOUR", "SEVENTEEN", "#c4364f", 5], [T.day3, "DAY", "THREE", "#1d2348", 12]];
const cardAt = (f: number) => CARDS.find(([a]) => f >= a && f < a + (a === T.day3 ? 36 : a === T.hour17 ? 36 : 24));
const loudest = (h: (typeof HONKS)[number]) => ({ bike: 0.35, truck: 0.7, ship: 1 })[h.size]!;

const Film = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const world = useMemo(() => new World(), []);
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
    // The picture jumps 3% on every beat.
    const beat = frame % BEAT;
    (camera as THREE.PerspectiveCamera).zoom = frame >= T.silence && frame < T.h7 ? 1 : 1 + 0.028 * Math.exp(-beat / 3);
    camera.updateProjectionMatrix();
  }, [frame, world, camera]);
  return <primitive object={world.root} />;
};

const text = (size: number, stroke: number): React.CSSProperties => ({ fontFamily: "Poppins", fontWeight: 800, fontSize: size, WebkitTextStroke: `${stroke}px ${OUTLINE}`, paintOrder: "stroke fill", whiteSpace: "nowrap" });

// Where Noodle is on screen with her horn, the words move down so they don't cover her.
const LOW: [number, number][] = [[T.every + 34, T.regret], [T.bike, T.funny2], [T.problem, T.hour17], [T.truck, T.serious], [T.ship, T.nine], [T.knees, T.sorry], [T.silence, T.a]];
const low = (f: number) => LOW.some(([a, b]) => f >= a && f < b);

const Captions = ({ frame }: { frame: number }) => {
  const c = captions.find((x) => frame >= x.at && frame < x.end) as { at: number; text: string; key: boolean; pre?: string } | undefined;
  if (!c || cardAt(frame)) return null;
  const s = 1 + 0.12 * Math.max(0, 1 - (frame - c.at) / 3);
  const key = { color: "#f8cc4a" };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: HEIGHT * (frame >= T.comment ? 0.505 : low(frame) ? 0.795 : 0.68), textAlign: "center", color: "#fff", transform: `scale(${s})`, filter: "drop-shadow(0 6px 0 rgba(20,22,31,.45))", ...text(frame >= T.comment ? 104 : c.key && !c.pre ? 94 : 80, 21) }}>
      {c.pre ? <span>{c.pre} </span> : null}
      <span style={c.key ? key : {}}>{c.text}</span>
    </div>
  );
};

const Card = ({ frame }: { frame: number }) => {
  const c = cardAt(frame);
  if (!c) return null;
  const [at, a, b, color, speed] = c;
  const n = frame - at;
  const k = bounce(n, 7);
  const tick = Math.floor(n / 3) * 6 * speed;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${color}, #0c0d18 95%)`, alignItems: "center" }}>
      <svg width={1080} height={1000} viewBox="-540 -500 1080 1000" style={{ position: "absolute", top: 130, transform: `rotate(${-4 + 2 * Math.sin(n)}deg) scale(${lerp(1.5, 1, clamp(k, 0, 1.1))})` }}>
        <circle r={330} cx={14} cy={18} fill="#0c0d18" opacity={0.5} />
        <circle r={330} fill="#fff6e3" stroke={OUTLINE} strokeWidth={34} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} x2={0} y1={-285} y2={i % 3 ? -258 : -232} stroke={OUTLINE} strokeWidth={i % 3 ? 11 : 19} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={30} x2={0} y2={-150} stroke={OUTLINE} strokeWidth={27} strokeLinecap="round" transform={`rotate(${30 + tick})`} />
        <line x1={0} y1={45} x2={0} y2={-225} stroke="#e8304a" strokeWidth={16} strokeLinecap="round" transform={`rotate(${tick * 5})`} />
        <circle r={24} fill="#e8304a" stroke={OUTLINE} strokeWidth={10} />
      </svg>
      <div style={{ position: "absolute", top: 1060, width: "100%", textAlign: "center", fontFamily: "'Abril Fatface'", color: "#fff6e3", lineHeight: 1, WebkitTextStroke: `22px ${OUTLINE}`, paintOrder: "stroke fill", transform: `scale(${lerp(1.35, 1, clamp(k, 0, 1.1))})` }}>
        <div style={{ fontSize: 150, letterSpacing: 12 }}>{a}</div>
        <div style={{ fontSize: b.length > 6 ? 162 : 260, color: "#ffe03a" }}>{b}</div>
      </div>
    </AbsoluteFill>
  );
};

// The comic word. It grows with every new horn.
const HonkWord = ({ frame }: { frame: number }) => {
  const h = honkAt(frame);
  if (!h) return null;
  const n = frame - h.at;
  const size = h.size === "bike" ? { h1: 210, h2: 230, h3: 250, h4: 290 }[h.id]! : h.size === "truck" ? 380 : 420;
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
  if (!h || frame - h.at < ({ h6: INHALE, h3: 10 } as Record<string, number>)[h.id]) return null;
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

const Extras = ({ frame }: { frame: number }) => {
  const n = (id: string) => frame - T[id];
  const out: React.ReactNode[] = [];
  // Sleep letters.
  if (n("asleep") >= 34 && frame < T.h6 && n("dream") < 34) for (let i = 0; i < 3; i++) {
    const t = ((n("asleep") - 34) / 34 + i / 3) % 1;
    out.push(<div key={`z${i}`} style={{ position: "absolute", left: 640 + t * 190 + 24 * Math.sin(t * 9), top: 760 - t * 420, color: "#dff3ff", opacity: Math.min(1, (1 - t) * 3), ...text(70 + 90 * t, 18) }}>Z</div>);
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
    out.push(<Tag key="A" x={540} y={270} color="#e8304a" k={bounce(n("a"), 8)}>A</Tag>);
    // What the shoes shout.
    [["I ATE THE LAST DONUT!", 330, 590, -7, 22], ["I SLEEP WITH A NIGHT LIGHT!", 690, 820, 5, 38]].forEach(([s, x, y, r, t], i) => {
      const k = bounce(n("a") - (t as number), 7);
      if (n("a") > (t as number)) out.push(<div key={`s${i}`} style={{ position: "absolute", left: x as number, top: y as number, transform: `translate(-50%,-50%) rotate(${(r as number) + Math.sin(frame * 1.9)}deg) scale(${Math.max(0, k)})`, background: "#fff", border: `10px solid ${OUTLINE}`, borderRadius: 60, padding: "16px 34px", fontFamily: "Bangers", fontSize: i ? 84 : 92, color: OUTLINE, width: i ? 600 : 520, textAlign: "center", lineHeight: 1.05 }}>{s}</div>);
    });
  }
  if (n("b") >= 0 && frame < T.comment) out.push(<Tag key="B" x={190} y={330} color="#2f6bff" k={bounce(n("b"), 8)} rot={4}>B</Tag>);
  if (n("comment") >= 0) {
    const w = 1 + 0.05 * Math.sin((n("comment") / 6) * Math.PI);
    out.push(<Tag key="A2" x={190} y={400} color="#e8304a" k={bounce(n("comment"), 7) * w} rot={-6}>A</Tag>, <Tag key="B2" x={890} y={400} color="#2f6bff" k={bounce(n("comment") - 5, 7) * (2 - w)} rot={6}>B</Tag>);
  }
  return <>{out}</>;
};

const PLAIN = new Set([T.gone, T.down, T.perfect, T.silence, T.silence + 30, T.sad, T.presses, T.h1, T.h2, T.h3, T.h4, T.h5, T.h6, T.h7]);
export const SmileDetector = () => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  const i = SHOTS.indexOf(shot);
  const n = frame - shot.at;
  const h = honkAt(frame);
  // The first two frames after some cuts are smeared, like a fast camera turn.
  const smear = i > 0 && i % 2 === 0 && !PLAIN.has(shot.at) && n < 3 ? 1 - n / 3 : 0;
  const hitAt = h && h.size === "ship" ? frame - h.at - (h.id === "h6" ? INHALE : 0) : 99;
  const broken = frame - (T.regret + 42);
  const flash = hitAt === 0 || hitAt === 1 || broken === 0;
  const grey = !flash && ((hitAt > 1 && hitAt < 5) || (broken > 0 && broken < 4));
  const silent = frame >= T.silence && frame < T.h7;
  // The corners get darker as things get worse for him.
  const dark = frame < T.hour1 ? 0.22 : frame < T.hour17 ? 0.32 : frame < T.day3 ? 0.45 : frame < T.presses ? 0.68 : silent ? 0.75 : 0.3;
  const filters = [smear ? `blur(${14 * smear}px)` : "", flash ? "invert(1)" : "", grey ? "grayscale(1) contrast(1.25)" : ""].join(" ").trim();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: filters || undefined, transform: smear ? `translateX(${(i % 4 ? -1 : 1) * 130 * smear}px) scale(${1 + 0.28 * smear})` : undefined }}>
        <ThreeCanvas flat shadows="percentage" width={WIDTH} height={HEIGHT} camera={{ position: [0, 2, 16], fov: FOV, near: 0.5, far: 80 }}>
          <Film />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 68% at 50% 45%, transparent 45%, rgba(18,12,48,${dark}) 115%)` }} />
      <SoundLines frame={frame} />
      <Extras frame={frame} />
      <Card frame={frame} />
      <HonkWord frame={frame} />
      <Captions frame={frame} />
      <Html5Audio src={staticFile("smile-detector/mix.wav")} />
    </AbsoluteFill>
  );
};

const CoverScene = () => {
  const { camera } = useThree();
  const world = useMemo(() => new World(), []);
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
