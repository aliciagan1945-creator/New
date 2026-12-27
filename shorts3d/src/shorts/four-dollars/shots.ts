import { P3 } from "../../toon/shapes";
import { Cam } from "../smile-detector/world";
import { drift } from "../../toon/motion";
import { BOWL, CAT, EAR, F, World, clamp, face, keys, lerp, smoothstep, view, with_ } from "./world";

// One entry per shot. "len" is in frames; the real lengths come from the voice later.
export type Shot = { id: string; len: number; say?: string; key?: string; awake?: string; honk?: number; dark?: number; plate?: boolean; run: (w: World, n: number, f: number) => Cam };
const push = (n: number, len: number, a: number, b: number) => lerp(a, b, smoothstep(n, 0, len));
// A camera held by a person: tiny, slow, never repeating.
const hand = (c: Cam, f: number, k = 1): Cam => ({ ...c, from: [c.from[0] + 0.09 * k * drift(f, 40, 51), c.from[1] + 0.06 * k * drift(f, 47, 52), c.from[2]], roll: c.roll + 0.006 * k * drift(f, 60, 53) });
const HANDP: P3 = [0.9, 1.75, 0.95];

export const SHOTS: Shot[] = [
  { id: "sold", len: 60, say: "He just sold", key: "YOUR CAT", run(w, n, f) {
    w.show("yard");
    w.him(n, { face: () => F.smug, yaw: keys([0, 0.1], [22, 0.1], [30, -0.28], [60, -0.2]), pitch: keys([0, 0.24], [22, 0.22], [30, 0.02]), roll: keys([22, 0.03], [34, -0.09]), fwd: keys([0, 0.08], [30, 0]) }, "count", [-0.72, 0, 0], 0.16);
    w.show("bills", [-0.6, 1.98 + 0.012 * drift(f, 18, 70), 1.02], [-0.15, 0.1, 0.05 * drift(f, 14, 71)]);
    w.cat(n, { pos: [0.62, 1.42, 1.0], turn: -0.12, scale: 0.86, look: (k) => ({ lid: 0.3, yaw: k < 26 ? 0 : -0.55, pitch: k < 26 ? 0.05 : -0.12, gaze: [k < 20 ? 0 : -0.8, k < 20 ? 0 : 0.5] }) });
    w.show("tag", [1.0, 1.72, 1.6], [0, -0.1, -0.08 + 0.03 * Math.sin(n / 9)], 1);
    return hand(view([0.0, 2.05, 0.4], push(n, 60, 5.5, 5.1), 0.06, 0.03, -0.012), f);
  } },
  { id: "home", len: 54, say: "Your cat", key: "WALKED HOME", dark: 1, run(w, n, f) {
    w.show("porch");
    w.cat(n, { pos: [0, 0.06, 0.55], turn: 0, scale: 1, look: () => ({ lid: 0.4, pitch: 0.02, yaw: 0 }) });
    w.show("tag", [-0.62, 0.62, 1.0], [-0.1, 0.1, 0.14], 0.8);
    return hand(view([0, 1.35, 0], push(n, 54, 4.3, 3.6), 0.05, -0.02, 0.01), f);
  } },
  { id: "chair", len: 54, say: "You", key: "CHAIN HIM", run(w, n, f) {
    w.tower(f);
    w.him(n, { face: (k) => face(F.sure, F.uneasy, smoothstep(k, 16, 34)), yaw: keys([0, 0.3], [18, 0.3], [24, -0.35], [44, 0.1]), pitch: keys([0, 0.15], [24, 0]), fwd: keys([0, 0.02], [8, 0.13], [14, 0.13], [17, -0.03]), shrug: keys([6, 0], [12, 0.07], [20, 0]) });
    w.ball(n);
    w.cat(n, { horn: "small" });
    return hand(view([-0.6, 2.35, 0], push(n, 54, 7.0, 6.3), 0.1, 0.07, -0.01), f);
  } },
  { id: "ball", len: 48, say: "One steel", key: "BALL", run(w, n, f) {
    w.tower(f);
    w.him(n, { face: () => F.sure });
    w.ball(n);
    return hand(view([0.95, 1.2, 1.0], push(n, 48, 2.9, 2.5), -0.35, 0.34, 0.02), f);
  } },
  { id: "laughs", len: 60, say: "He", key: "LAUGHS", awake: "HOUR 1", run(w, n, f) {
    w.tower(f);
    w.him(n, { face: (k) => face(F.sure, F.laugh, smoothstep(k, 6, 14)), laugh: keys([6, 0], [14, 1], [46, 0.8], [60, 0.3]), yaw: keys([0, 0.35], [8, 0.35], [16, -0.18]), pitch: keys([0, 0.3], [6, 0.3], [14, -0.26], [40, -0.12]), roll: keys([6, 0], [16, 0.12], [40, -0.06]), fwd: keys([0, 0.05], [14, -0.07]) });
    w.ball(n);
    w.cat(n, { horn: "small" });
    return hand(view([-0.1, 2.62, 0], push(n, 60, 3.7, 3.3), -0.14, -0.03, 0.02), f);
  } },
  { id: "nods", len: 78, say: "His eyes get", key: "HEAVY", awake: "HOUR 17", dark: 0.6, run(w, n, f) {
    w.tower(f);
    // He sinks, catches himself, and sinks again.
    const down = keys([0, 0], [30, 0.34], [33, 0.34], [38, -0.06], [48, 0], [72, 0.42]);
    w.him(n, { face: (k) => face(F.tired, F.asleep, k < 33 ? smoothstep(k, 6, 30) : k < 48 ? 0 : smoothstep(k, 50, 68)), pitch: down, roll: keys([0, 0], [30, 0.13], [38, -0.04], [72, -0.2]), side: keys([0, 0], [30, 0.03], [38, 0], [72, -0.08]), fwd: keys([0, 0], [30, 0.09], [37, -0.03], [48, 0.02], [72, 0.13]), shrug: keys([0, 0], [30, -0.05], [36, 0.05], [72, -0.07]), blinks: false, restless: 0.6 });
    w.ball(n);
    return hand(view([0.05, 2.62, 0], push(n, 78, 3.1, 2.75), 0.12, 0.0, -0.015), f);
  } },
  { id: "drop", len: 33, say: "The ball", key: "DROPS", awake: "HOUR 17", dark: 0.6, run(w, n, f) {
    w.tower(f);
    w.him(n + 60, { face: () => F.asleep, pitch: () => 0.4, fwd: () => 0.13, blinks: false, open: keys([62, 0], [70, 1]), restless: 0.6 });
    w.ball(n, 9);
    return hand(view([0.92, 0.95, 1.0], push(n, 20, 3.2, 2.8), -0.3, 0.16, -0.03), f);
  } },
  { id: "honk", len: 45, key: "HONK.", awake: "HOUR 17", honk: 0, dark: 0.6, run(w, n, f) {
    w.tower(f, 0.05 * Math.sin(n / 3) * Math.exp(-n / 20));
    w.him(n, { face: (k) => face(F.asleep, F.shock, smoothstep(k, 0, 3)), jolt: 0, open: () => 1, pitch: keys([0, 0.3], [5, 0]), fwd: keys([0, 0.12], [5, 0]), blinks: false, shrug: keys([0, 0], [4, 0.09], [24, 0.02]) });
    w.show("bowl", BOWL);
    w.show("steel", [BOWL[0], BOWL[1] + 0.2, BOWL[2]]);
    w.cat(n, { horn: "long", blow: keys([0, 1], [26, 1], [32, 0]), look: () => ({ lid: 0.4 }) });
    return hand(view([-0.82, 2.3, 0], push(n, 6, 5.5, 5.9), -0.06, 0.02, 0.03), f);
  } },
  { id: "open", len: 60, say: "Asleep.", key: "EYES OPEN", awake: "DAY 2", dark: 0.75, run(w, n, f) {
    w.tower(f);
    w.him(n, { face: (k) => face(F.stare, with_(F.stare, { iris: 0.4, gaze: [0.1, 0.1] }), smoothstep(k, 16, 40)), blinks: false, restless: 0.3, pitch: keys([0, 0], [50, 0.06]), roll: keys([0, 0], [55, 0.07]) });
    return hand(view([0.02, 2.94, 0], push(n, 60, 1.75, 1.35), 0.02, 0, 0.012), f, 0.6);
  } },
  { id: "witch", len: 90, say: "England,", key: "1645", plate: true, run(w) {
    w.show("room");
    return view([0, 3, 0], 5);
  } },
  { id: "looks", len: 54, say: "He looks at", key: "YOUR CAT", awake: "DAY 2", dark: 0.75, run(w, n, f) {
    w.tower(f);
    w.him(n, { face: (k) => face(F.tired, F.stare, smoothstep(k, 18, 30)), yaw: keys([0, 0.15], [14, 0.15], [26, -0.62]), gaze: [keys([10, 0], [14, -0.8], [30, -0.3]), () => -0.25], pitch: keys([14, 0.05], [28, 0.12]), side: keys([26, 0], [40, -0.07]) });
    w.ball(n);
    w.cat(n, { horn: "long", look: (k) => ({ lid: 0.36, yaw: k < 34 ? 0 : -0.5, gaze: [k < 30 ? 0 : 0.5, 0] }) });
    return hand(view([-0.95, 2.35, 0], push(n, 54, 5.6, 5.1), 0.16, 0.04, -0.015), f);
  } },
  { id: "giant", len: 66, say: "Your cat is", key: "NINE FEET", awake: "DAY 3", dark: 1, run(w, n, f) {
    w.tower(f);
    w.hide("crate");
    w.show("room").getObjectByName("lamp")!.visible = false;
    w.him(n, { face: () => F.stare, yaw: keys([0, -0.1], [16, -0.1], [30, -0.4]), pitch: keys([0, 0.05], [16, 0.05], [32, -0.34]), shrug: () => 0.08, fwd: () => 0.05, restless: 1.6 });
    w.ball(n);
    w.cat(n, { pos: [-1.35, -0.4, -1.75], turn: 0.28, scale: 3.6, look: (k) => ({ lid: 0.03, pitch: k < 20 ? 0.05 : 0.3, yaw: 0.12 }) });
    return hand(view([-0.45, 2.75, 0], push(n, 66, 6.9, 7.5), 0.05, -0.1, 0.03), f);
  } },
  { id: "plea", len: 60, say: "I'll buy", key: "HER BACK", awake: "DAY 3", dark: 0.9, run(w, n, f) {
    w.tower(f);
    w.him(n, { face: (k) => face(F.broken, F.beg, smoothstep(k, 4, 14)), yaw: keys([0, 0.2], [10, -0.12], [40, 0.05]), pitch: keys([0, 0.3], [12, -0.08], [40, 0.02]), fwd: keys([0, 0.05], [14, 0.14]), roll: keys([8, 0], [22, 0.14], [46, 0.04]), shrug: keys([8, 0], [16, 0.09], [30, 0.03]), restless: 1.5 });
    return hand(view([0, 2.66, 0], push(n, 60, 2.7, 2.35), -0.1, 0.02, 0.02), f);
  } },
  { id: "asleep", len: 72, say: "Nobody told", key: "THE CAT", awake: "DAY 3", dark: 0.85, run(w, n, f) {
    w.tower(f);
    w.him(n, { face: () => with_(F.asleep, { mouth: { ...F.asleep.mouth, curve: 0.04, w: 0.13 } }), pitch: () => 0.36, roll: () => 0.24, side: () => 0.09, fwd: () => 0.1, shrug: () => -0.07, blinks: false, restless: 0.4 });
    w.show("bowl", BOWL);
    w.show("steel", [BOWL[0], BOWL[1] + 0.2, BOWL[2]]);
    w.cat(n, { pos: [CAT[0] - 0.75, CAT[1], CAT[2] + 0.35], horn: "fog", aim: [EAR[0], EAR[1] - 0.05, 0], turn: 0.85, look: () => ({ lid: 0.42 }) });
    w.show("crate", [CAT[0] - 0.75, 0, CAT[2] + 0.3], [0, 0.4, 0]);
    return hand(view([-1.25, 2.3, 0], push(n, 72, 7.0, 6.5), 0.12, 0.05, 0), f);
  } },
];
let t = 0;
export const PLAN = SHOTS.map((s) => ({ ...s, at: (t += s.len) - s.len }));
export const FRAMES = t;
export const shotAt = (f: number) => PLAN.filter((s) => s.at <= f).pop() ?? PLAN[0];
