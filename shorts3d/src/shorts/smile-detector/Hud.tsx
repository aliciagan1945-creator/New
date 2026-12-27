import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { T, bounce, ease } from "./world";

const { clamp, lerp } = THREE.MathUtils;
const LINE = "#14161f";
const GOLD = "#ffc21f";

// ---------- An alarm clock with cat ears. It hangs on a string, and it drops in for every time card. ----------
export const CARDS: { at: number; len: number; top: string; big: string; hour: number }[] = [
  { at: T.hour1, len: 24, top: "HOUR", big: "1", hour: 1 },
  { at: T.hour17, len: 36, top: "HOUR", big: "17", hour: 5 },
  { at: T.day3, len: 36, top: "DAY", big: "3", hour: 3 },
];
export const cardAt = (f: number) => CARDS.find((c) => f >= c.at && f < c.at + c.len);

const Clock = ({ angle, label, start }: { angle: number; label: string; start: number }) => (
  <g>
    {[-1, 1].map((s) => <path key={s} d={`M ${s * 30} -96 L ${s * 92} -138 L ${s * 98} -52 Z`} fill="#ff8a2b" stroke={LINE} strokeWidth={11} strokeLinejoin="round" />)}
    <circle r={104} fill="#ff8a2b" stroke={LINE} strokeWidth={11} />
    <circle r={80} fill="#fff6e3" stroke={LINE} strokeWidth={7} />
    {/* The red part is the time he has been in the chair. */}
    <path d={wedge(start, angle, 72)} fill="#ff5a4a" />
    {Array.from({ length: 12 }, (_, i) => <line key={i} y1={-72} y2={i % 3 ? -62 : -54} stroke={LINE} strokeWidth={i % 3 ? 5 : 8} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
    <line y1={10} y2={-46} stroke={LINE} strokeWidth={12} strokeLinecap="round" transform={`rotate(${angle})`} />
    <line y1={14} y2={-64} stroke={LINE} strokeWidth={7} strokeLinecap="round" transform={`rotate(${angle * 12})`} />
    <circle r={10} fill={LINE} />
    <g transform="translate(0,128)">
      <rect x={-98} y={-32} width={196} height={64} rx={16} fill="#fff6e3" stroke={LINE} strokeWidth={10} />
      <text textAnchor="middle" y={17} fontFamily="Poppins" fontWeight={800} fontSize={46} fill={LINE}>{label}</text>
    </g>
  </g>
);
const wedge = (a: number, b: number, r: number) => {
  const p = (d: number) => `${r * Math.sin((d * Math.PI) / 180)} ${-r * Math.cos((d * Math.PI) / 180)}`;
  const d = clamp(b - a, 1, 359.5);
  return `M 0 0 L ${p(a)} A ${r} ${r} 0 ${d > 180 ? 1 : 0} 1 ${p(a + d)} Z`;
};
// How the hands stand now, and where the red part starts.
const hands = (f: number): [number, number] => {
  const c = cardAt(f);
  if (c) {
    const k = ease(f - c.at - 3, c.len - 13);
    return c === CARDS[0] ? [lerp(0, 30, k), 0] : c === CARDS[1] ? [lerp(30, 510, k), lerp(0, 360, k)] : [lerp(510, 1530, k) , lerp(360, 1170, k)];
  }
  return f < T.hour17 ? [30 + (f - T.hour1) * 0.03, 0] : f < T.day3 ? [510 + (f - T.hour17) * 0.02, 360] : [1530 + (f - T.day3) * 0.02, 1170];
};

// ---------- A tooth full of held-in smile ----------
const TOOTH = "M -74 -84 C -104 -52 -92 6 -72 36 C -62 58 -62 112 -40 112 C -20 112 -24 52 0 52 C 24 52 20 112 40 112 C 62 112 62 58 72 36 C 92 6 104 -52 74 -84 C 46 -108 22 -84 0 -84 C -22 -84 -46 -108 -74 -84 Z";
const PRESSURE: [number, number][] = [
  [T.bike, 0.15], [T.funny, 0.3], [T.h2, 1], [T.funny2, 0.35], [T.h3, 1], [T.problem, 0.5], [T.h4, 1], [T.truck, 0.1], [T.serious, 0.2], [T.serious + 40, 0.5], [T.soup + 20, 0.12], [T.sad + 20, 0.05], [T.thinks + 30, 0.45], [T.h5, 1],
  [T.ship, 0.04], [T.nine, 0.06], [T.nine + 60, 0.03], [T.asleep + 40, 0.1], [T.dream + 14, 0.3], [T.h6, 1], [T.hair, 0.02], [T.presses, 0.02], [T.happy, 0.15], [T.happy + 36, 0.98], [T.h7, 1], [T.pick, 0.1],
];
const pressure = (f: number) => {
  const i = PRESSURE.findIndex(([a]) => a > f);
  if (i < 1) return i < 0 ? 0.1 : PRESSURE[0][1];
  const [a, b] = [PRESSURE[i - 1], PRESSURE[i]];
  return a[1] >= 1 ? lerp(1, b[1], ease(f - a[0], 8)) : lerp(a[1], b[1], ((f - a[0]) / (b[0] - a[0])) ** 1.6);
};
const Tooth = ({ f, level }: { f: number; level: number }) => {
  const y = 112 - 208 * level;
  const c = level > 0.75 ? "#ff3d3d" : level > 0.4 ? "#ff9a2e" : GOLD;
  return (
    <g>
      <clipPath id="tooth"><path d={TOOTH} /></clipPath>
      <path d={TOOTH} fill="#ffffff" stroke={LINE} strokeWidth={22} strokeLinejoin="round" />
      <path d={TOOTH} fill="#ffffff" />
      <g clipPath="url(#tooth)">
        <path d={`M -120 ${y} ${Array.from({ length: 9 }, (_, i) => `L ${-120 + i * 30} ${y + 7 * Math.sin(f * 0.6 + i * 1.7)}`).join(" ")} L 120 130 L -120 130 Z`} fill={c} />
        {[0, 1, 2].map((i) => <circle key={i} cx={-34 + i * 32} cy={lerp(110, y, (f * 0.03 + i * 0.37) % 1)} r={6 + i * 2} fill="#fff" opacity={0.6} />)}
      </g>
      <g transform="translate(0,-26)">
        {[-1, 1].map((s) => <ellipse key={s} cx={s * 26} rx={8} ry={level > 0.75 ? 15 : 11} fill={LINE} />)}
        <path d={`M -22 24 Q 0 ${24 + (level > 0.75 ? -14 : 18)} 22 24`} fill="none" stroke={LINE} strokeWidth={8} strokeLinecap="round" />
      </g>
      <g transform="translate(0,150)">
        <rect x={-122} y={-30} width={244} height={60} rx={16} fill="#fff6e3" stroke={LINE} strokeWidth={10} />
        <text textAnchor="middle" y={14} fontFamily="Poppins" fontWeight={800} fontSize={36} fill={LINE}>HELD SMILE</text>
      </g>
    </g>
  );
};

// They are pulled up on their strings when something bigger needs the space.
const AWAY: [number, number][] = [[0, T.bike], [T.h2, T.h2 + 20], [T.h3, T.h3 + 20], [T.h4, T.hour17 + 36], [T.trynot, T.thinks + 32], [T.h5, T.day3 + 36], [T.nine, T.asleep], [T.dream + 28, T.hair], [T.sits - 28, T.happy], [T.happy + 20, 1e9]];
const drop = (f: number) => {
  const a = AWAY.find(([s, e]) => f >= s && f < e);
  if (a) return 1 - clamp((f - a[0]) / 4, 0, 1);
  const last = AWAY.filter(([, e]) => e <= f).pop();
  return bounce(f - (last ? last[1] : 0), 9);
};

export const Hud = ({ frame }: { frame: number }) => {
  const card = cardAt(frame);
  const out: React.ReactNode[] = [];
  const d = drop(frame);
  const swing = 2.5 * Math.sin(frame / 9);
  const [angle, start] = hands(frame);
  const label = frame < T.hour17 ? "HOUR 1" : frame < T.day3 ? "HOUR 17" : "DAY 3";
  const string = <line y1={-900} y2={-120} stroke={LINE} strokeWidth={8} />;
  if (card) {
    const n = frame - card.at;
    const k = bounce(n, 8);
    const go = ease(n - (card.len - 7), 7);
    const [x, y, s] = [lerp(540, 165, go), lerp(lerp(-600, 760, k), 235, go), lerp(3.35, 1, go)];
    out.push(
      <AbsoluteFill key="dark" style={{ background: "#0b1030", opacity: 0.72 * Math.min(1, n / 3) * (1 - go) }} />,
      <svg key="card" width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(${x},${y}) scale(${s}) rotate(${lerp(5 * Math.sin(n / 2.2) * Math.exp(-n / 9), 0, go)})`}>{string}<Clock angle={angle} start={start} label={label} /></g>
      </svg>,
    );
    return <>{out}</>;
  }
  if (d <= 0) return null;
  const level = clamp(pressure(frame), 0, 1);
  const shake = level > 0.7 ? Math.sin(frame * 2.4) * 5 * level : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`translate(165,${lerp(-330, 235, d)}) rotate(${swing})`}>{string}<Clock angle={angle} start={start} label={label} /></g>
      <g transform={`translate(${915 + shake},${lerp(-330, 235, d)}) rotate(${-swing + shake * 0.4})`}><line y1={-900} y2={-84} stroke={LINE} strokeWidth={8} /><Tooth f={frame} level={level} /></g>
    </svg>
  );
};
