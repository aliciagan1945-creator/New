import { Face } from "../../characters/face";
import { CatLook } from "../../characters/noodle";
import { P3 } from "../../toon/shapes";
import { setDebris, setPuffs } from "./cell";
import { setRain, Mood } from "./props";
import {
  ANNOYED, ASLEEP, BEG, BLAST, BROKEN, CRIME, Cam, DREAMY, HAPPY, LAUGH, NEUTRAL, PANIC, PROUD, SCARED, SMUG, STEP, STERN, Shot, T, TIRED, UNEASY, W, WORRIED,
  blend, bounce, clamp, ease, face, lerp, settle, thud, tidy, view, with_,
} from "./world";

// The punishment. One idea per shot, about one second each, and every honk has its own camera.
type Horn = "bike" | "truck" | "ship";
const wob = (n: number) => (n % 4 < 2 ? 1 : -1);
const beat = (n: number, d = 12) => Math.sin((n / d) * Math.PI);
const hot = (f: Face, k: number): Face => tidy({ ...f, sweat: k });
const HEAD: P3 = [0, 3.0, 0];
const DET: P3 = [1.75, 0, 0.6];

type Set = { horn?: Horn; honk?: number; cat?: CatLook; mood?: Mood; move?: P3; muffs?: boolean; off?: P3; box?: boolean; lamp?: boolean };
const stage = (w: W, f: number, { horn, honk = 0, cat = {}, mood = "flat", move, muffs, off, box = true, lamp = true }: Set = {}) => {
  w.show("cell").getObjectByName("lamp")!.visible = lamp;
  w.show("step");
  if (box) w.box(DET, mood, -0.42, honk ? Math.abs(Math.sin(f * 2.7)) * 0.03 : 0);
  if (horn) w.player(horn, f, honk, cat, off, move, muffs);
};
// Dust that bursts out at a landing.
const dust = (w: W, n: number, pos: P3, size: number, d = 16, name = "puffs") => {
  if (n >= 0 && n < d) setPuffs(w.show(name, pos).children[0], n / d, size);
};
// What a blast does to him: swell, shake, and a new pose every six frames.
const blasted = (n: number, hurt: Face): Face => {
  const s = Math.floor(n / 6) % 3;
  return tidy(with_(hurt, { lean: hurt.lean + [0, 0.07, -0.05][s] + 0.03 * wob(n), nod: hurt.nod + [0, -0.08, 0.06][s], eye: hurt.eye + [0.06, 0, 0.03][s], mouth: { ...hurt.mouth, wobble: 0.02 * wob(n), w: hurt.mouth.w * [1, 1.15, 0.92][s] } }));
};
const fade = (n: number, d = 34) => Math.max(0, 1 - n / d);
// His face for the three horns.
const HIT1 = with_(SCARED, { mouth: { ...PANIC.mouth, w: 0.2 }, blow: 0.6, wilt: 0, sweat: 2, bags: 0, gaunt: 0, pale: 0, lean: -0.16, eye: 1.25 });
const HIT2 = with_(PANIC, { blow: 0.85, wilt: 0.05, sweat: 5, bags: 1, gaunt: 0, pale: 0.05, lean: -0.2, tears: 0 });
const FLAT = with_(STERN, { gaze: [0, 0], sweat: 3, wilt: 0.12, mouth: { ...ANNOYED.mouth, w: 0.14, curve: 0, skew: 0 } });
const RECORD = with_(PROUD, { mouth: { ...PROUD.mouth, curve: 0 } });

const CHAINED: [number, Shot["run"]][] = [
  // ---------- "So you lock him in a chair." ----------
  [T.chair, function (n) {
    stage(this, n, { box: false });
    const y = 2.9 * (1 - thud(n, 5));
    this.seat({ pos: [0, STEP + y, 0], face: with_(SCARED, { wilt: -0.05, sweat: 0, bags: 0, gaunt: 0, pale: 0 }), arms: "open", chain: -1, lock: 0, hop: 0.12 * settle(n - 5), back: -0.1 * settle(n - 5) });
    dust(this, n - 5, [0, STEP, 0.4], 1.3);
    return view([0, 2.3, 0], 7.2, 0.35, -0.02, 0.05 * settle(n - 5));
  }],
  [T.chair + 10, function (n, _u, f) {
    stage(this, f, { box: false });
    this.seat({ face: SMUG, chain: 0, lock: 0, hop: 0.03 * settle(n - 2), toes: n > 3 ? 0.5 : 0 });
    return view([0, 1.02, 1.0], lerp(1.9, 1.7, ease(n, 8)), 0.45, 0.22, -0.12 + 0.05 * settle(n - 1));
  }],
  [T.chair + 18, function (n) {
    stage(this, n, { box: false });
    this.seat({ face: SMUG, chain: 0, lock: 0, arms: n < 3 ? "open" : "cuffed", hop: 0.03 * settle(n - 3) });
    return view([-0.87, 2.2, 0.72], lerp(1.7, 1.45, ease(n, 7)), -0.45, 0.35, 0.1);
  }],
  [T.chair + 25, function (n) {
    stage(this, n, { box: false });
    this.seat({ face: face(SMUG, with_(UNEASY, { gaze: [0.3, -0.8] }), bounce(n, 5)), chain: ease(n, 10), lock: 0, tip: 0.04 * Math.sin(n * 1.7), turn: 0.06 * Math.sin(n * 1.3) });
    return view([0, 2.35, 0.3], lerp(3.6, 3.2, ease(n, 11)), lerp(-0.7, 0.3, ease(n, 11)), 0.08, 0.04);
  }],
  [T.chair + 36, function (n) {
    this.show("cell");
    this.show("step");
    this.seat({ face: SMUG, lock: 0 });
    const g = this.show("lock", [0, 2.02 + 0.02 * settle(n - 4), 0.95], [0, 0.25 * (1 - bounce(n, 6)), 0.1 * settle(n - 4)], n < 4 ? lerp(1.5, 1.12, n / 4) : 1.12);
    g.getObjectByName("shackle")!.position.y = n < 4 ? 0.16 : 0.03 * settle(n - 4);
    return view([0, 2.08, 0.9], lerp(1.55, 1.3, ease(n, 11)), 0.12, 0.05, -0.05 + 0.05 * settle(n - 4));
  }],
  // ---------- "One room. One device." ----------
  [T.room, function (n, _u, f) {
    stage(this, f, { horn: "bike", cat: { gaze: [0.5, 0.2], lid: 0.45 }, box: false });
    this.seat({ face: with_(UNEASY, { gaze: [0.2 * wob(f >> 1), 0.2], sweat: 0, wilt: 0 }), tip: 0.03 * Math.sin(n * 1.9), strain: 0.05 * Math.sin(n) });
    return view([-0.3, lerp(2.3, 3.0, ease(n, 16)), 0], lerp(4.6, 8.4, ease(n, 14)), 0.18, -0.07, 0.02);
  }],
  [T.room + 16, function (n, _u, f) {
    // The key goes down the horn.
    stage(this, f, { horn: "truck", cat: { gaze: [0.8, 0.9], lid: 0.3, pitch: -0.1 }, box: false });
    this.seat({ face: with_(UNEASY, { gaze: [-0.9, 0.2], sweat: 0, wilt: 0 }), arms: "open" });
    const k = ease(n - 1, 11);
    if (n < 13) this.show("key", [lerp(-0.2, -1.0, k), lerp(4.2, 3.35, k) + 0.5 * Math.sin(k * Math.PI), lerp(1.2, 0.55, k)], [0, 0, n * 0.7], lerp(1.5, 0.5, k));
    return view([-0.75, 3.15, 0.2], 3.1, 0.25, 0.1, -0.06);
  }],
  [T.room + 30, function (n, _u, f) {
    stage(this, f, { box: false });
    this.box([1.75, 5 * (1 - thud(n, 6)), 0.6], "off", -0.42, 0.18 * settle(n - 6));
    this.seat({ face: with_(UNEASY, { gaze: [0.9, -0.1], sweat: 0, wilt: 0 }), look: 0.35 * ease(n - 4, 6), hop: 0.04 * settle(n - 6) });
    dust(this, n - 6, [1.75, 0, 0.7], 0.8);
    return view([0.75, 2.2, 0], lerp(5.7, 5.3, ease(n, 18)), 0.0, 0.03, -0.03 + 0.04 * settle(n - 6));
  }],
  [T.detector, function (n, _u, f) {
    stage(this, f, { mood: n < 9 ? "off" : n < 18 ? "flat" : "smile" });
    this.seat({ face: with_(UNEASY, { gaze: [0.8, 0], sweat: 0, wilt: 0 }), look: 0.35 });
    return view([1.72, 1.2, 0.7], lerp(2.4, 2.0, ease(n, 26)), -0.35, 0.05, -0.05);
  }],
  [T.detector + 26, function (n, _u, f) {
    // What the device sees: his mouth.
    stage(this, f, { box: false });
    const k = bounce(n - 8, 6);
    this.seat({ face: face(with_(NEUTRAL, { sweat: 0 }), SMUG, clamp(k, 0, 1.05)) });
    return view([0, 2.98, 0.5], lerp(1.75, 1.35, ease(n, 20)), 0.05, 0, 0);
  }],
  // ---------- "Every time he smiles, a horn goes off." ----------
  [T.every, function (n, _u, f) {
    stage(this, f, { mood: "smile" });
    this.seat({ face: this.blink(with_(SMUG, { lean: 0.08 * beat(n) }), f), hop: 0.012 * beat(n), tip: 0.02 * beat(n, 6) });
    return view([0.1, 2.85, 0], lerp(4.0, 3.3, ease(n, 30)), -0.18, 0.04, 0.04);
  }],
  [T.every + 28, function (n, _u, f) {
    this.show("cell");
    this.box([1.75, 0, 0.6], "smile", -0.05, 0.02 * Math.abs(wob(n)), 1 + 0.03 * (n % 2));
    return view([1.75, 1.35, 0.7], lerp(1.6, 1.1, ease(n, 12)), 0, 0.03, 0.06);
  }],
  [T.every + 40, function (n, _u, f) {
    const k = bounce(n, 9);
    stage(this, f, { horn: "bike", off: [-0.5, lerp(-4.2, 0, k), 0.2], cat: { gaze: [0.6, 0.5], lid: 0.4, blow: ease(n - 30, 12) }, mood: "smile" });
    const g = ease(n - 12, 5);
    this.seat({ face: face(SMUG, with_(UNEASY, { gaze: [-1, 0.2], sweat: 1, wilt: 0 }), ease(n - 22, 6), { gaze: [-0.95 * g, 0.2 * g] }), look: -0.3 * ease(n - 18, 8) });
    return view([-0.7, 2.75, 0], lerp(5.9, 4.6, ease(n, 44)), 0.14, 0.03, -0.03);
  }],
  // HONK 1: from the side, so we see the air hit him.
  [T.h1, function (n, _u, f) {
    const p = fade(n, 26);
    stage(this, f, { horn: "bike", honk: p * (0.6 + 0.4 * (n % 2)), cat: { gaze: [0.3, 0.2] }, mood: "smile" });
    this.seat({ face: face(SMUG, blasted(n, HIT1), bounce(n, 3)), arms: n < 24 ? "open" : "cuffed", tip: -0.2 * Math.sin(Math.min(1, n / 22) * Math.PI) });
    return view([-0.35, 2.75, 0.1], lerp(5.0, 4.6, ease(n, 20)), 0.62, 0.05, 0.05 * wob(n) * p);
  }],
  // ---------- "He will regret having teeth." ----------
  [T.regret, function (n, _u, f) {
    stage(this, f, { horn: "bike", cat: { gaze: [0.7, 0.3], lid: 0.45 }, mood: "smile" });
    this.seat({ face: face(with_(HIT1, { blow: 0.2 }), SMUG, bounce(n - 3, 7)), tip: 0.05 * Math.sin(n * 1.5) * ease(n - 8, 4), strain: 0.05 * Math.sin(n * 0.8) });
    return view([-0.1, 2.5, 0], 4.4, -0.3, 0.02, -0.04);
  }],
  [T.regret + 20, function (n) {
    stage(this, n);
    this.seat({ face: with_(SMUG, { gaze: [0.1, 0] }) });
    return view([0, 2.93, 0.6], lerp(1.15, 0.8, ease(n, 22)), 0.08, 0, 0.06);
  }],
  [T.regret + 42, function (n, _u, f) {
    stage(this, f);
    this.seat({ face: with_(BROKEN, { lean: BROKEN.lean + 0.02 * wob(n), wilt: 0.8 }), tip: 0.015 * wob(n) });
    return view([0, 3.0, 0], 2.2, -0.12, 0.05, 0.08);
  }],
  // ---------- Hour one ----------
  [T.hour1, function (n, _u, f) { return wait_(this, n, f, "bike", SMUG); }],
  [T.bike, function (n, _u, f) {
    // She polishes her horn first. She is a professional.
    const rub = n < 14 ? 0.05 * Math.sin(n * 1.6) : 0;
    stage(this, f, { horn: "bike", honk: n >= 24 && n < 31 ? 0.5 : 0, move: [rub, 0, 0], cat: { gaze: [0.2, 0.9], lid: 0.35, blow: ease(n - 14, 9) } });
    return view([-1.3, 2.6, 0.5], lerp(4.0, 3.6, ease(n, 36)), 0.32, 0.02, 0.05);
  }],
  [T.funny, function (n, _u, f) {
    stage(this, f, { horn: "bike", cat: { gaze: [0.8, 0.3], lid: 0.4 } });
    this.seat({ face: face(with_(UNEASY, { sweat: 0, wilt: 0, gaze: [-0.8, 0.2] }), SMUG, bounce(n - 3, 7)), look: -0.25 });
    return view([0, 3.0, 0], lerp(2.6, 2.2, ease(n, 14)), -0.2, 0, 0.05);
  }],
  [T.funny + 14, function (n, _u, f) {
    const a = beat(n, 4);
    stage(this, f, { horn: "bike", cat: { gaze: [0.8, 0.3], lid: 0.5 }, mood: "smile" });
    this.seat({ face: tidy(with_(LAUGH, { nod: -0.12 + 0.06 * a, lean: -0.05 + 0.05 * a })), pos: [0, STEP + 0.12 * Math.abs(beat(n, 6)), 0], tip: 0.05 * beat(n, 6), toes: 0.6, arms: "open" });
    return view([-0.35, 2.55, 0], lerp(5.8, 5.3, ease(n, 22)), 0.1, 0.06, -0.05);
  }],
  // HONK 2: over the cat's shoulder.
  [T.h2, function (n, _u, f) {
    const p = fade(n, 24);
    stage(this, f, { horn: "bike", honk: p * (0.6 + 0.4 * (n % 2)), mood: "smile" });
    this.seat({ face: face(LAUGH, blasted(n, HIT1), bounce(n, 3)), look: -0.35, tip: -0.16 * Math.sin(Math.min(1, n / 22) * Math.PI) });
    return view([-0.75, 2.75, 0.3], lerp(4.6, 4.2, ease(n, 20)), -0.62, 0.14, 0.05 * wob(n) * p);
  }],
  // ---------- "He thinks the honk is funny." ----------
  [T.funny2, function (n, _u, f) {
    const a = beat(n, 3);
    stage(this, f, { mood: "smile" });
    this.seat({ face: tidy(with_(LAUGH, { nod: -0.16 + 0.06 * a, lean: 0.05 - 0.04 * a, sweat: 1, tears: 1 })), hop: 0.03 * a });
    return view([0, 2.75, 0], lerp(3.0, 2.6, ease(n, 24)), 0.15, -0.28, -0.08);
  }],
  [T.funny2 + 24, function (n, _u, f) {
    // His feet are having a great time too.
    stage(this, f, { box: false });
    this.seat({ face: LAUGH, toes: 0.7 + n * 0.01, pos: [0, STEP + 0.05 * Math.abs(beat(n, 4)), 0] });
    return view([0, 1.05, 1.0], 2.2, -0.35, 0.2, 0.08);
  }],
  [T.funny2 + 36, function (n, _u, f) {
    stage(this, f, { horn: "bike", cat: { gaze: [0, 0], lid: 0.5, blow: ease(n - 2, 9) } });
    return view([-1.5, 2.05, 1.1], lerp(2.4, 2.0, ease(n, 12)), 0.3, 0.03, 0);
  }],
  // HONK 3: looking out of the horn.
  [T.h3, function (n, _u, f) {
    const p = fade(n, 24);
    stage(this, f, { box: false });
    this.seat({ face: face(LAUGH, blasted(n, with_(HIT1, { blow: 0.9, sweat: 4, lean: -0.1 })), bounce(n, 3)), look: -0.95, arms: "open" });
    return view([0, 3.2, 0], lerp(4.2, 3.7, ease(n, 14)), -0.95, 0.02, 0.06 * wob(n) * p, 40);
  }],
  // ---------- "You see the problem." ----------
  [T.problem, function (n, _u, f) {
    stage(this, f, { horn: "bike", cat: { gaze: [0, 0], lid: 0.55, roll: 0.05 }, mood: "smile" });
    return view([-1.55, 1.98, 1.1], lerp(1.6, 1.4, ease(n, 12)), 0.3, 0.02, -0.06);
  }],
  [T.problem + 12, function (n, _u, f) {
    // The room runs away behind him, but his face stays the same size.
    stage(this, f, { horn: "bike", mood: "smile" });
    const k = ease(n, 22);
    this.seat({ face: face(SMUG, with_(UNEASY, { mouth: SMUG.mouth, sweat: 3, wilt: 0, eye: 1.2, gaze: [-0.6, 0.1] }), k) });
    return view([0, 2.95, 0.2], 2.6, 0.06, 0.02, 0, lerp(12, 62, k));
  }],
  // HONK 4: straight from above.
  [T.h4, function (n, _u, f) {
    const p = fade(n, 30);
    stage(this, f, { horn: "bike", honk: p * (0.7 + 0.5 * (n % 2)), mood: "smile" });
    this.seat({ face: face(UNEASY, blasted(n, with_(HIT2, { nod: -0.5 })), bounce(n, 3)), arms: "open", turn: 0.12 * Math.sin(n * 1.1) * p, tip: -0.08 * p });
    return view([-0.35, 1.9, 0.3], lerp(6.0, 5.4, ease(n, 30)), 0.02, 1.02, 0.16 + 0.05 * wob(n) * p);
  }],
  // ---------- Hour seventeen ----------
  [T.hour17, function (n, _u, f) { return wait_(this, n, f, "truck", with_(WORRIED, { wilt: 0.1 })); }],
  [T.truck, function (n, _u, f) {
    const k = bounce(n - 1, 10);
    stage(this, f, { horn: "truck", move: [0, lerp(4.4, 0, k), 0], cat: { gaze: [0.4, 0.8], lid: 0.45 } });
    this.seat({ face: with_(WORRIED, { gaze: [-0.9, 0.3], wilt: 0.12, eye: 1.2 }), look: -0.35 * ease(n - 6, 6), strain: -0.04 });
    return view([-0.95, 2.9, 0], lerp(5.3, 4.9, ease(n, 36)), 0.5, -0.16, -0.08 + 0.04 * settle(n - 10));
  }],
  // ---------- "He puts on a serious face." ----------
  [T.serious, function (n, _u, f) {
    stage(this, f, { horn: "truck" });
    this.seat({ face: face(with_(WORRIED, { wilt: 0.12 }), hot(FLAT, 2), bounce(n - 4, 6)) });
    return view(HEAD, lerp(3.0, 2.2, ease(n, 22)), 0, 0, 0);
  }],
  [T.serious + 22, function (n, _u, f) {
    stage(this, f, { box: false });
    this.seat({ face: FLAT, tip: 0.012 * wob(n), hop: 0.008 * wob(n) });
    return view([0.87, 2.2, 0.75], 1.25, 0.35, 0.3, -0.1);
  }],
  [T.serious + 34, function (n, _u, f) {
    stage(this, f, { box: false });
    const j = 0.012 * wob(n);
    this.seat({ face: hot(with_(FLAT, { mouth: { ...FLAT.mouth, skew: 0.02 + j }, lid: [0.1, 0.25] }), 5) });
    return view([0, 3.17, 0.4], lerp(1.6, 1.4, ease(n, 14)), 0.12, 0, 0.07);
  }],
  // ---------- Soup ----------
  [T.soup, function (n, _u, f) {
    stage(this, f, { horn: "truck", cat: { gaze: [0.8, 0.9], pitch: -0.12, lid: 0.3 }, lamp: false });
    const k = bounce(n - 4, 8);
    this.show("bubble", [1.05, 4.75, -0.1], [0, 0, 0.02 * Math.sin(n / 7)], 0.92 * k);
    this.show("soup", [1.05, 4.65, 0.15], [0.32, 0, 0.04 * Math.sin(n / 5)], 0.92 * k);
    this.seat({ face: with_(FLAT, { gaze: [0.5, 0.6], brow: NEUTRAL.brow, sweat: 1 }), look: 0.12 });
    return view([0.55, 3.35, 0], lerp(5.4, 5.0, ease(n, 36)), 0.04, 0, 0.02);
  }],
  [T.sad, function (n) {
    this.show("cell").getObjectByName("lamp")!.visible = false;
    this.show("bubble", [1.05, 4.75, -0.1], [0, 0, 0], 0.92);
    const g = this.show("soup", [1.05, 4.65, 0.15], [0.32, 0, 0.05 * Math.sin(n / 4)], 0.98);
    g.getObjectByName("tear")!.position.y = -0.06 - 0.22 * ((n % 24) / 24);
    return view([1.05, 4.65, 0], lerp(2.2, 1.8, ease(n, 24)), 0, 0, -0.03);
  }],
  // ---------- Inside his head: he pushes the bear out, and it walks back in. ----------
  [T.trynot, function (n) {
    head_(this, n);
    const walk = 0.06 * Math.abs(beat(n, 5));
    // In at 0, out of the left door at 34, back through the right door at 56, and then with friends.
    const x = n < 14 ? lerp(-3.2, 0, ease(n, 14)) : n < 32 ? 0 : n < 44 ? lerp(0, 4.2, thud(n - 32, 12)) : n < 52 ? -4.2 : lerp(-3.2, 0, ease(n - 52, 14));
    this.show("bear0", [x, -0.92 + walk, 0.1], [0, n < 14 || n > 51 ? 0.7 : 0.1 * Math.sin(n / 6), n > 31 && n < 44 ? -0.8 : 0], 0.86);
    if (n > 28 && n < 44) this.show("no", [lerp(-3.6, x - 1.1, ease(n - 28, 5)), 0.1, 0.4], [0, 0, 0], 0.85);
    const more: [number, P3][] = [[72, [-0.85, -0.92, -0.25]], [78, [0.85, -0.92, -0.25]], [84, [-0.42, 0.28, -0.3]], [89, [0.42, 0.28, -0.3]]];
    more.forEach(([t, p], i) => n > t && this.show(`bear${i + 1}`, p, [0, p[0] * -0.4, 0], 0.72 * bounce(n - t, 6)));
    return view([0, 0.25, 0], lerp(6.6, 5.6, ease(n - 60, 30)), 0.05 * Math.sin(n / 20), 0.02, 0.02 * Math.sin(n / 9));
  }],
  [T.bear, function (n) {
    this.show("lab");
    this.show("doctor", [0, 0, 0], [0, 0.12 * Math.sin(n / 14), 0.02 * Math.sin(n / 8)], [1, 1 + 0.012 * Math.sin(n / 5), 1]);
    return view([0, 0.82, 0], lerp(3.9, 3.3, ease(n, 70)), 0.08, 0.04, -0.03);
  }],
  // ---------- "He thinks about the bicycle horn." ----------
  [T.thinks, function (n) {
    head_(this, n);
    const k = ease(n - 2, 12);
    this.show("bear0", [0, -0.92, 0.1], [0, 0.15 * Math.sin(n / 5), 0.1 * beat(n, 5) * (n > 18 ? 1 : 0)], 0.86);
    this.show("bubbleHorn", [lerp(3, 0.05, k), lerp(2, 1.12, k), 0.2], [0, -0.3, 0.1 * beat(n, 5) + 0.2], 0.62);
    return view([0, 0.25, 0], lerp(5.6, 4.6, ease(n, 34)), 0, 0.02, 0.03 * beat(n, 10));
  }],
  [T.thinks + 34, function (n, _u, f) {
    stage(this, f, { box: false });
    const crack = clamp(bounce(n - 12, 9), 0, 1.05);
    this.seat({ face: face(hot(with_(FLAT, { mouth: { ...FLAT.mouth, skew: 0.02 * wob(n), w: 0.16 }, brow: WORRIED.brow }), 5), with_(SMUG, { sweat: 5, wilt: 0.12 }), crack) });
    return view([0, 3.1, 0.5], lerp(1.6, 1.4, ease(n, 24)), 0.05, 0, -0.05);
  }],
  [T.thinks + 58, function (n, _u, f) {
    stage(this, f, { horn: "truck", cat: { gaze: [0, 0], lid: 0.3, blow: ease(n - 1, 11) }, muffs: true, mood: "smile" });
    return view([-1.5, 2.1, 1.1], lerp(2.6, 2.1, ease(n, 14)), 0.3, 0.03, 0);
  }],
  // HONK 5: from the floor. The chair slides away on two legs and the wall comes down.
  [T.h5, function (n, _u, f) {
    const p = fade(n, 42);
    stage(this, f, { horn: "truck", honk: p * (0.7 + 0.5 * (n % 2)), muffs: true, mood: "smile" });
    const k = bounce(n - 1, 5);
    const land = n > 34;
    this.seat({ face: land ? with_(BROKEN, { wilt: 0.5, lean: 0.12 * Math.sin(n / 2) }) : face(SMUG, blasted(n, with_(BLAST, { bags: 2 })), k), arms: "open", pos: [land ? 0.35 : 0.35 * k + 0.02 * wob(n), STEP, 0], tip: -0.34 * k * (1 - thud(n - 28, 7)), look: 0.1 });
    setDebris(this.show("debris").children[0], n - 3);
    dust(this, n - 35, [0.4, STEP, 0.6], 0.9, 13);
    return view([0.25, 2.55, 0], lerp(6.6, 6.1, ease(n, 40)), 0.16, -0.11, 0.08 + 0.05 * wob(n) * p);
  }],
  // ---------- Day three ----------
  [T.day3, function (n, _u, f) { return wait_(this, n, f, "", with_(TIRED, { wilt: 0.3 })); }],
  [T.ship, function (n, _u, f) {
    // The ship horn does not fit through the door.
    const k = bounce(n - 5, 8);
    stage(this, f, { horn: n > 4 ? "ship" : undefined, move: [0, 0, lerp(-3.4, 0, k)], cat: { gaze: [0.4, 0.8], lid: 0.45 }, muffs: true });
    this.seat({ face: with_(TIRED, { gaze: [-0.9, 0.2], lid: [0.05, 0.05], eye: 1.25, wilt: 0.2 }), look: -0.35 * ease(n - 8, 7), hop: 0.05 * settle(n - 6), strain: -0.05 });
    if (n > 3) setDebris(this.show("debris", [-1.1, 0, 0]).children[0], n - 3);
    dust(this, n - 4, [-2.0, 1.4, -1.5], 1.1, 16);
    return view([-0.7, 2.75, 0], lerp(6.8, 6.1, ease(n, 28)), 0.2, -0.05, 0.05 * settle(n - 5));
  }],
  [T.ship + 27, function (n, _u, f) {
    stage(this, f, { horn: "ship", cat: { gaze: [0, 0], lid: 0.42 }, muffs: true });
    this.seat({ face: with_(TIRED, { gaze: [-0.45, 0.25], lid: [0, 0], eye: 1.35, mouth: SCARED.mouth }), look: -0.3 });
    return view([-0.35, 3.05, 0], lerp(3.6, 3.1, ease(n, 20)), 0.75, 0.0, -0.06);
  }],
  // ---------- "No smile for nine hours. A new record." ----------
  [T.nine, function (n, _u, f) {
    stage(this, f, { horn: "ship", muffs: true });
    this.seat({ face: this.blink(tidy(with_(TIRED, { lean: 0.05 * Math.sin(n / 9), mouth: FLAT.mouth, sweat: 6 })), f + 20) });
    return view(HEAD, lerp(3.0, 2.6, ease(n, 22)), -0.12, 0, 0.03);
  }],
  [T.nine + 22, function (n, _u, f) {
    stage(this, f, { box: false });
    this.seat({ face: TIRED, hop: 0.006 * wob(n) });
    return view([0, 2.05, 0.9], lerp(1.6, 1.4, ease(n, 18)), 0.35, 0.02, -0.06);
  }],
  [T.nine + 40, function (n, _u, f) {
    stage(this, f, { horn: "ship", cat: { gaze: [0.7, 0.4], lid: 0.5 }, muffs: true });
    this.seat({ face: this.blink(tidy(with_(RECORD, { nod: -0.08 })), f + 20), hop: 0.03 * settle(n - 1), strain: -0.03 });
    return view([-0.3, 2.55, 0], lerp(5.9, 5.5, ease(n, 40)), 0, 0.02, -0.02);
  }],
  // ---------- "Then he falls asleep, and has a lovely dream." ----------
  [T.asleep, function (n, _u, f) {
    stage(this, f, { horn: "ship", cat: { gaze: [0.7, 0.4], lid: 0.55 }, muffs: true });
    const k = n < 20 ? Math.max(0, beat(n, 20)) * 0.5 : ease(n - 20, 12);
    this.seat({ face: face(RECORD, tidy(with_(ASLEEP, { nod: 0.26 + 0.03 * Math.sin(n / 9) })), k), hop: 0.01 * Math.sin(n / 12), strain: 0.06 * k });
    return view([0.05, 2.75, 0], lerp(3.9, 3.4, ease(n, 40)), 0.3, 0.02, 0.05);
  }],
  [T.asleep + 40, function (n, _u, f) {
    stage(this, f, { horn: "ship", cat: { gaze: [lerp(0, 0.9, ease(n - 4, 5)), 0.3], lid: lerp(0.6, 0.25, ease(n - 4, 5)) }, muffs: true });
    return view([-1.5, 2.1, 1.1], lerp(2.7, 2.5, ease(n, 20)), 0.3, 0.03, 0.02);
  }],
  [T.dream, function (n, _u, f) {
    const k = bounce(n - 1, 8);
    stage(this, f, { horn: "ship", cat: { gaze: [0.7, 0.9], pitch: -0.1, lid: 0.4 }, muffs: true, lamp: false });
    if (n > 1) {
      this.show("bubble", [1.05, 4.75, -0.1], [0, 0, 0], 0.92 * k);
      this.show("dream", [1.05, 4.75, 0.35], [1.05, 0, 0.1 * Math.sin(n / 8)], 0.62 * k);
    }
    this.seat({ face: face(ASLEEP, DREAMY, clamp(bounce(n - 14, 12), 0, 1.04)), hop: 0.01 * Math.sin(n / 12), strain: 0.05 });
    return view([0.55, 3.3, 0], lerp(5.4, 5.0, ease(n, 28)), 0.03, 0, 0.02);
  }],
  [T.dream + 28, function (n, _u, f) {
    stage(this, f, { box: false });
    this.seat({ face: DREAMY, strain: 0.05 });
    return view([0.02, 2.88, 0.5], lerp(1.5, 1.25, ease(n, 10)), 0.08, 0, -0.05);
  }],
  [T.dream + 38, function (n) {
    this.show("cell");
    this.box(DET, "smile", -0.05, 0, 1 + 0.04 * (n % 2));
    return view([1.75, 1.35, 0.7], lerp(1.5, 1.1, ease(n, 10)), 0, 0.03, -0.06);
  }],
  // HONK 6: the big one. Her cheeks, his face, and then the wall.
  [T.h6, function (n, _u, f) {
    stage(this, f, { horn: "ship", honk: 1, muffs: true });
    return view([-1.5, 2.1, 1.1], lerp(2.6, 1.9, ease(n, 12)), 0.3, 0.03, 0.04 * wob(n));
  }],
  [T.h6 + 12, function (n, _u, f) {
    stage(this, f, { horn: "ship", honk: 1, muffs: true, box: false });
    this.seat({ face: face(DREAMY, blasted(n, with_(BLAST, { blow: 1.5, bags: 4, gaunt: 0.4, sweat: 0, eye: 1.36, wilt: 0 })), bounce(n, 3)), arms: "open", tip: -0.06 * wob(n >> 1) });
    return view([-0.1, 3.0, 0], lerp(3.4, 2.5, ease(n, 14)), -0.12, 0.02, 0.07 * wob(n));
  }],
  [T.h6 + 28, function (n, _u, f) {
    // He leaves through the wall, chair and all.
    const p = fade(n, 40);
    const k = n / 7;
    stage(this, f, { horn: "ship", honk: p, muffs: true, mood: "smile" });
    if (n < 7) this.seat({ face: with_(BLAST, { blow: 1.6, eye: 1.36, wilt: 0 }), arms: "open", pos: [lerp(0, 0.5, k), STEP + 0.9 * k, lerp(0, -1.8, k)], spin: [-0.5 * k, 0, -0.5 * k] });
    else {
      this.show("hole", [0.55, 0.75, -1.93], [0, 0, -0.14], 1);
      setDebris(this.show("debris", [0.5, -0.5, 0.2]).children[0], n - 6);
    }
    dust(this, n - 7, [0.55, 1.9, -1.6], 1.5, 16);
    return view([-0.3, 2.75, 0], lerp(6.6, 6.2, ease(n, 40)), 0.06, 0.02, 0.05 * wob(n) * p);
  }],
  // ---------- "His hair gives up first." The chain pulled him back. ----------
  [T.hair, function (n, _u, f) {
    broken_(this, f);
    const k = 1 - thud(n, 5);
    this.seat({ face: face(with_(SCARED, { wilt: -0.05, bags: 4, blow: 0.3, eye: 1.3 }), with_(BROKEN, { wilt: 1, tears: 1, lean: 0.06, nod: 0.05 }), ease(n - 14, 10)), pos: [0.5 * k, STEP + 0.6 * k, -1.7 * k], hop: 0.1 * settle(n - 5) });
    dust(this, n - 5, [0, STEP, 0.5], 1, 14);
    return blend(view([0, 2.6, 0], 5.4, 0.05, 0.03, 0.05 * settle(n - 5)), view([0.02, 3.4, 0], 2.6, -0.08, 0.02, 0.04), ease(n - 7, 6));
  }],
  [T.knees, function (n, _u, f) {
    // Then his knees.
    broken_(this, f);
    this.seat({ face: BROKEN, pos: [0.012 * wob(n), STEP, 0], toes: 0.8, tip: 0.012 * wob(n >> 1) });
    return view([0.02 * wob(n), 1.45, 0.9], lerp(2.6, 2.3, ease(n, 20)), 0.3, 0.12, 0.06);
  }],
  // ---------- "I'm sorry," he whispers. "Take the shadow back." ----------
  [T.knees + 20, function (n, _u, f) {
    broken_(this, f, { horn: "ship", cat: { gaze: [0.8, 0.6], yaw: 0.2 } });
    this.seat({ face: tidy(with_(BEG, { lean: -0.1 * beat(n, 12), mouth: { ...BEG.mouth, wobble: 0.02 * wob(n >> 1) } })), look: -0.4, strain: 0.08, arms: "open", tip: 0.02 * wob(n >> 1) });
    return view([-0.7, 2.55, 0], lerp(4.9, 4.6, ease(n, 24)), 0.28, 0.02, 0.04);
  }],
  [T.sorry, function (n, _u, f) {
    broken_(this, f);
    this.seat({ face: tidy(with_(BEG, { lean: 0.05 * beat(n, 12), gaze: [-0.4, 0.2], mouth: { ...BEG.mouth, wobble: 0.02 * wob(n >> 1) } })), look: -0.15 });
    return view([-0.03, 3.2, 0.3], lerp(2.1, 1.8, ease(n, 24)), 0.02, 0, -0.07);
  }],
  [T.sorry + 24, function (n, _u, f) {
    // He hops the whole chair over to her.
    broken_(this, f, { horn: "ship", cat: { gaze: [0.9, 0.6], yaw: 0.2, lid: 0.3 } });
    const h = n % 12;
    const x = -0.13 * (Math.floor(n / 12) + ease(h, 7));
    this.seat({ face: tidy(with_(BEG, { gaze: [-0.8, 0.1], lean: 0.06 * beat(n, 12) })), look: -0.35, pos: [x, STEP + 0.2 * Math.max(0, beat(h, 7)), 0], tip: 0.07 * beat(n, 12), hop: 0.07 * settle(h - 7), arms: "open" });
    return view([-0.6, 2.6, 0], lerp(6.0, 5.4, ease(n, 48)), -0.12, 0.05, -0.03);
  }],
  // ---------- "He presses the button. The shadow comes home." ----------
  [T.presses, function (n, _u, f) {
    broken_(this, f, { box: false });
    const pose = n < 9 ? "cuffed" : "point";
    this.seat({ face: with_(BEG, { gaze: [0.6, -0.7] }), arms: pose, press: n < 15 ? -0.8 + 0.3 * wob(n) : bounce(n - 15, 3) * 1.2 });
    // It slides along the arm of the chair until one finger reaches it.
    const z = lerp(2.6, 1.34, ease(n, 11));
    this.show("table", [0.79, 1.98, z + 0.05], [0, 0, 0], 0.4);
    const g = this.show("remote", [0.79, 2.07, z], [0, 0, 0], 0.85);
    g.getObjectByName("button")!.position.y = n >= 16 ? 0.05 : 0.09;
    return view([0.8, 2.3, 1.15], lerp(1.9, 1.55, ease(n, 24)), 0.95, 0.3, -0.05);
  }],
  [T.presses + 30, function (n, _u, f) {
    broken_(this, f, { box: false });
    const k = ease(n - 1, 26);
    const a = k * 7.5;
    this.seat({ face: with_(WORRIED, { gaze: [tidy(Math.sin(a) * 0.9), 0.4], wilt: 1, tears: 1 }), look: 0.3 * Math.sin(a) });
    this.show("shadow", [Math.sin(a) * 1.7 * (1 - k * 0.3), lerp(2.0, 3.3, k), Math.cos(a) * 1.5], [0, a, 0.3], 0.35 + 1.1 * k).getObjectByName("eyes")!.visible = true;
    return view([0, 2.75, 0], 5.8, 0.02, 0.06, 0.02);
  }],
  [T.presses + 58, function (n, _u, f) {
    this.show("cell");
    const k = ease(n, 16);
    this.show("shadow", [lerp(1.6, 0.3, k), lerp(3.4, 0.35, k), lerp(1.6, -1.9, k)], [0, 0, (1 - k) * 4], lerp(0.6, 1.5, k)).getObjectByName("eyes")!.visible = true;
    this.kitty({ pos: [-0.25, 0.25 * Math.max(0, beat(n - 12, 9)), 1.0], turn: 0.1, look: { shadow: false, gaze: [lerp(0.9, 0.1, k), 0.8 * (1 - k)], pitch: -0.12, yaw: 0.35 * (1 - k) }, hop: 0.06 * settle(n - 21) });
    return view([0, 1.6, 0], lerp(4.4, 4.0, ease(n, 26)), 0.02, 0.06, -0.02);
  }],
  [T.sits, function (n) {
    this.show("cell");
    const k = ease(n - 3, 9);
    const s = this.show("shadow", [0, 0.02, lerp(-1.3, 1.75, k)], [lerp(0, -Math.PI / 2, k), 0, 0], 1.25);
    s.getObjectByName("eyes")!.visible = false;
    this.kitty({ pos: [0, 0.03 + 0.6 * Math.max(0, beat(clamp(n - 6, 0, 11), 11)), 0.75], look: { shadow: false, pitch: -0.05, roll: 0.05 * Math.sin(n / 5) }, hop: 0.13 * settle(n - 17), scale: 1 });
    return view([0, 1.15, 0.7], lerp(4.2, 3.7, ease(n, 30)), 0.06, 0.22, -0.02);
  }],
  [T.sits + 28, function (n) {
    this.show("cell");
    const s = this.show("shadow", [0, 0.02, 1.75], [-Math.PI / 2, 0, 0], 1.25);
    s.getObjectByName("eyes")!.visible = false;
    this.kitty({ pos: [0, 0.03, 0.75], look: { shadow: false, lid: ease(n - 8, 8), pitch: -0.05, roll: 0.09 + 0.05 * beat(n, 12) }, hop: 0.012 * Math.sin(n * 1.6), scale: 1 });
    return view([0, 1.45, 0.9], lerp(2.6, 2.3, ease(n, 44)), 0.02, 0.05, 0.04);
  }],
  // ---------- "He is so happy, he smiles." ----------
  [T.happy, function (n, _u, f) {
    broken_(this, f);
    this.seat({ face: face(with_(WORRIED, { tears: 1, wilt: 0.85, bags: 3, sweat: 2 }), with_(HAPPY, { mouth: { ...HAPPY.mouth, w: HAPPY.mouth.w * 0.7 } }), ease(n - 6, 10)), hop: 0.015 * beat(n) });
    return view([0, 3.05, 0], lerp(2.9, 2.5, ease(n, 22)), 0.08, 0.02, 0.03);
  }],
  [T.happy + 20, function (n, _u, f) {
    broken_(this, f, { box: false });
    this.seat({ face: with_(HAPPY, { lean: 0.04 * beat(n, 8) }) });
    return view([0, 2.95, 0.5], lerp(1.6, 1.25, ease(n, 18)), 0.05, 0, -0.05);
  }],
  // ---------- "Silence." ----------
  [T.happy + 38, function (n, _u, f) {
    broken_(this, 0, { horn: "ship", cat: { gaze: [0.6, 0.3], lid: 0.4 } });
    this.seat({ face: with_(HAPPY, { gaze: [tidy(-0.95 * ease(n - 10, 6)), 0.3] }) });
    return view([-0.2, 3.4, 0], lerp(11.0, 10.4, ease(n, 30)), 0, 0.1, 0);
  }],
  [T.silence + 14, function () {
    this.show("cell");
    this.box(DET, "smile", -0.05);
    return view([1.75, 1.35, 0.7], 1.3, 0, 0.03, 0);
  }],
  [T.silence + 23, function (n, _u, f) {
    broken_(this, f);
    this.seat({ face: with_(HAPPY, { gaze: [-0.95, 0.2], lid: [0, 0], eye: 1.3, sweat: 6 }) });
    return view([0, 3.1, 0.3], lerp(1.7, 1.5, ease(n, 10)), 0, 0, 0);
  }],
  [T.silence + 33, function (n, _u, f) {
    broken_(this, f, { horn: "ship", cat: { gaze: [0.1, 0], lid: 0.45, blow: ease(n - 3, 11) } });
    return view([-1.5, 2.1, 1.1], lerp(2.6, 2.1, ease(n, 14)), 0.3, 0.03, 0);
  }],
  // HONK 7: from behind and below the horn.
  [T.h7, function (n, _u, f) {
    const p = fade(n, 60);
    broken_(this, f, { horn: "ship", honk: 1, mood: "smile" });
    this.seat({ face: face(HAPPY, blasted(n, with_(BLAST, { blow: 1.6, wilt: 0, eye: 1.36, bags: 4 })), bounce(n, 3)), arms: "open", look: -0.35, tip: -0.3 * thud(n, 14), pos: [0.35 * ease(n, 14), STEP, 0] });
    return view([-0.1, 2.75, 0], lerp(6.4, 5.9, ease(n, 18)), -0.35, -0.11, 0.1 + 0.06 * wob(n) * p);
  }],
  [T.h7 + 20, function (n, _u, f) {
    // Chair down, feet up, still locked in.
    broken_(this, f, { horn: "ship", honk: fade(n, 14) * 0.6, cat: { gaze: [0.5, -0.4], lid: 0.5 }, box: false });
    const k = thud(n, 6);
    this.seat({ face: with_(BROKEN, { wilt: 1, lean: 0.05 * Math.sin(n / 3), gaze: [0.5 * Math.sin(n / 4), 0.5 * Math.cos(n / 4)] }), arms: "open", tip: lerp(-0.4, -1.5, k), toes: n > 8 ? 0.5 + n * 0.008 : 0.2, pos: [lerp(-0.4, -2.45, k), lerp(STEP, 0.02, k), 1.9], hop: 0.05 * settle(n - 6) });
    dust(this, n - 6, [0, 0, 1.4], 1.0, 12);
    return view([0.35, 1.75, 1.0], lerp(6.0, 5.6, ease(n, 38)), 0.05, 0.16, 0.05 * settle(n - 6));
  }],
  // ---------- "So tomorrow, you pick his next punishment." ----------
  [T.h7 + 46, function (n, _u, f) {
    broken_(this, f, { horn: "ship", cat: { gaze: [0, 0], lid: 0.45, shadow: true } });
    const up = bounce(n - 2, 10);
    this.seat({ face: face(BROKEN, with_(WORRIED, { wilt: 0.9, sweat: 6, bags: 4, gaze: [0, 0] }), up), back: lerp(-1.2, 0, Math.min(1.05, up)), strain: 0.03 });
    return view([-0.3, 2.55, 0], lerp(6.2, 5.8, ease(n, 30)), 0.1, 0.03, 0.02);
  }],
  [T.pick + 24, function (n, _u, f) {
    broken_(this, f, { box: false });
    // She looks at you. It is your job now.
    this.seat({ face: with_(WORRIED, { wilt: 0.9, sweat: 6, bags: 4, gaze: [0, -0.2] }), pos: [0.1, STEP, -0.5], tip: 0.015 * wob(n >> 1) });
    this.kitty({ pos: [-0.25, 0, 3.4], look: { shadow: true, lid: 0.45, gaze: [0, 0], roll: 0.06 * Math.sin(n / 8), yaw: 0 }, scale: 0.95 });
    return view([0, 2.15, 1.0], lerp(5.2, 4.6, ease(n, 44)), 0.02, 0.05, -0.03);
  }],
  // ---------- A and B ----------
  [T.a, function (n) {
    this.show("cell");
    // His own two shoes, still cuffed, telling everything.
    for (const [name, x, p] of [["shoeL", -0.78, 0], ["shoeR", 0.78, 11]] as const) {
      const talk = Math.abs(Math.sin((n + p) / 2.6));
      const g = this.show(name, [x, 0.02, 0.1], [0, x * -0.18, 0], [1, 1 + 0.02 * talk, 1]);
      g.getObjectByName("mouth")!.scale.set(1, 0.35 + 1.15 * talk, 1);
    }
    return view([0, 1.15, 0], lerp(6.0, 5.5, ease(n, 70)), 0.02, 0.12, 0.02);
  }],
  [T.a + 46, function (n, _u, f) {
    broken_(this, f, { box: false });
    this.seat({ face: with_(PANIC, { gaze: [0, -0.5], wilt: 0.4, tears: 1, lean: 0.05 * wob(n >> 1) }), toes: 0.7, strain: 0.09, arms: "open" });
    return view([0, 2.2, 0.3], lerp(4.6, 4.2, ease(n, 24)), 0.1, 0.32, -0.04);
  }],
  [T.b, function (n, _u, f) { return pizza_(this, n, f); }],
  [T.b + 50, function (n, _u, f) {
    pizza_(this, n + 50, f);
    return view([-0.1, 2.35, 1.6], lerp(3.3, 2.9, ease(n, 34)), -0.3, 0.16, 0.05);
  }],
  [T.b + 84, function (n, _u, f) {
    // She helps herself.
    this.show("cell");
    this.kitty({ pos: [0, 0.6, 1.0], look: { shadow: false, lid: 0.5 * ease(n - 14, 6), gaze: [0, 0], roll: 0.09, blow: 0.35 * Math.abs(beat(n, 5)) }, scale: 0.9 });
    this.show("slice", [0.0, 1.62 + 0.02 * beat(n, 5), 1.85], [-0.25, 0, Math.PI + 0.1 + 0.05 * beat(n, 5)], lerp(1.15, 0.85, ease(n, 30)));
    return view([0, 1.45, 1.0], lerp(3.5, 3.1, ease(n, 34)), 0.05, 0.05, 0.03);
  }],
  [T.comment, function (n, _u, f) {
    broken_(this, f, { box: false });
    this.seat({ face: with_(BEG, { gaze: [0, 0], lean: 0.05 * beat(n) }), pos: [0, STEP, -0.4], tip: 0.012 * wob(n >> 1) });
    this.kitty({ pos: [0, 0, 2.2], look: { shadow: true, roll: 0.09 + 0.05 * beat(n) }, hop: 0.02 * beat(n), scale: 0.8 });
    return view([0, 2.1, 0], 6.0, 0, 0.05, 0);
  }],
];

// The room behind a time card.
function wait_(w: W, n: number, f: number, horn: Horn | "", face_: Face): Cam {
  stage(w, f, { horn: horn || undefined, cat: { gaze: [0, 0], lid: 0.5 } });
  w.seat({ face: w.blink(face_, f), tip: 0.01 * wob(n >> 2) });
  return view([-0.3, 2.3, 0], lerp(6.4, 6.1, n / 36), 0.06, 0.03, 0);
}

// The room after the big one: there is a hole in the wall.
function broken_(w: W, f: number, s: Set = {}) {
  stage(w, f, s);
  w.show("hole", [0.55, 0.75, -1.93], [0, 0, -0.14]);
}

function head_(w: W, n: number) {
  w.show("lab", [0, -3.4, 0]);
  w.show("mind", [0, 0, 0], [0, 0, 0.02 * Math.sin(n / 7)]);
}

function pizza_(w: W, n: number, f: number): Cam {
  broken_(w, f, { box: false });
  w.show("table", [-0.15, 1.35, 2.3], [0, 0, 0], 0.86);
  w.show("pizza", [-0.15, 1.5, 2.3], [0.12, n * 0.004, 0], 0.84);
  w.show("cloud", [-0.15 + 0.05 * Math.sin(n / 9), lerp(6, 2.35, ease(n - 34, 12)) + 0.03 * Math.sin(n / 7), 2.4], [0, 0, 0], 0.56);
  if (n > 44) setRain(w.show("rain", [-0.15, 0, 2.3], [0, 0, 0], [0.85, 1, 0.85]).children[0], n / 30, 2.2, 1.6);
  // He can almost reach it. Almost.
  w.seat({ face: tidy(with_(BEG, { gaze: [0, -0.6], tears: n > 50 ? 2 : 0, sweat: 0, wilt: 0.5, pale: 0.1, gaunt: 0, bags: 1, mouth: n < 34 ? HAPPY.mouth : BEG.mouth, lean: 0.06 * beat(n, 24) })), strain: 0.09 + 0.02 * beat(n, 6), arms: "open", pos: [0, STEP, -0.4 + 0.03 * Math.abs(beat(n, 6))], tip: 0.02 * beat(n, 6) });
  return view([0, 2.35, 0.4], lerp(5.6, 5.0, ease(n, 84)), 0.03, 0.12, -0.015);
}

export const SHOTS: Shot[] = [...CRIME, ...CHAINED.map(([at, run]) => ({ at, run }))].sort((a, b) => a.at - b.at);
export const shotAt = (frame: number) => SHOTS.filter((s) => s.at <= frame).pop()!;
