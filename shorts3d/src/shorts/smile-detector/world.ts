import * as THREE from "three";
import { FACES, Face } from "../../characters/face";
import { CatLook, catArms, noodle, setCat } from "../../characters/noodle";
import { Colors, SKY, room } from "../../characters/room";
import { GRIN, Pose, ROCCO, ROCCO_HEAD_Y, rocco, roccoBody, roccoHead, shoe } from "../../characters/rocco";
import { part, inkMesh, sun } from "../../toon/ink";
import { P2, P3, at, ball, sweep } from "../../toon/shapes";
import { bear, bikeHorn, bubble, catShadow, cloud, detector, fishPicture, pizza, rain, setMood, setRain, shipHorn, sign, soup, truckHorn, Mood } from "./props";
import timing from "./timing.json";

export const BEAT = 12;
export const FRAMES = timing.frames;
type Item = { kind: string; id: string; at: number; len: number; size?: string };
export const T = Object.fromEntries((timing.items as Item[]).map((i) => [i.id, i.at])) as Record<string, number>;

const { lerp, clamp, smoothstep } = THREE.MathUtils;
const ease = (n: number, d: number) => smoothstep(n, 0, d);
// Goes from 0 to 1 with a small bounce at the end.
export const bounce = (n: number, d = 8) => {
  const t = clamp(n / d, 0, 1) - 1;
  return 1 + 2.4 * t ** 3 + 1.4 * t ** 2;
};
const thud = (n: number, d = 6) => Math.min(1, Math.max(0, n) / d) ** 2; // falling
const settle = (n: number) => (n < 0 ? 0 : Math.exp(-n / 5) * Math.cos(n * 0.9)); // after a landing

// ---------- Faces ----------
const mix = (a: any, b: any, k: number): any => {
  if (typeof a === "number" || typeof b === "number") return lerp(a ?? 0, b ?? 0, k);
  if (Array.isArray(b)) return b.map((v, i) => mix(a[i], v, k));
  if (b && typeof b === "object") return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((q) => [q, mix(a[q], b[q], k)]));
  return k > 0.5 ? b : a;
};
const tidy = (f: any): any => (typeof f === "number" ? Math.round(f * 100) / 100 : Array.isArray(f) ? f.map(tidy) : f && typeof f === "object" ? Object.fromEntries(Object.entries(f).map(([k, v]) => [k, tidy(v)])) : f);
const face = (a: Face, b: Face, k: number, extra: Partial<Face> = {}): Face => {
  const f = { ...mix(a, b, k), ...extra } as Face;
  f.lid = f.lid.map((v) => clamp(v, 0, 1)) as P2;
  for (const q of ["sweat", "wrinkles", "bags", "tears"] as const) f[q] = Math.max(0, Math.round(f[q]));
  f.gaunt = clamp(f.gaunt, 0, 1);
  f.pale = clamp(f.pale, 0, 1);
  f.mouth = { ...f.mouth, up: Math.max(0, f.mouth.up), down: Math.max(0.008, f.mouth.down) };
  return tidy(f);
};
const with_ = (f: Face, extra: Partial<Face>): Face => ({ ...f, ...extra });
const [, LAUGH, ANNOYED, UNEASY, WORRIED, PAIN, SCARED, PANIC, BEG, BROKEN] = FACES;
const SMUG = with_(GRIN, { wilt: 0 });
const NEUTRAL = with_(ANNOYED, { tilt: 0, brow: [[0.36, 0.38, 0.36], [0.36, 0.38, 0.36]], wrinkles: 0, gaze: [0, 0], lid: [0.3, 0.3], low: 0.1 });
const STERN = with_(ANNOYED, { gaze: [0, 0] });
const TIRED = with_(WORRIED, { lid: [0.55, 0.45], bags: 3, sweat: 4, wilt: 0.32 });
const PROUD = with_(TIRED, { brow: UNEASY.brow, tilt: 0.05, mouth: { ...ANNOYED.mouth, w: 0.14, curve: 0.02, skew: 0 }, lean: 0.05 });
const ASLEEP = with_(TIRED, { lid: LAUGH.lid, low: LAUGH.low, sweat: 0, brow: [[0.4, 0.42, 0.36], [0.4, 0.42, 0.36]], mouth: { ...ANNOYED.mouth, w: 0.1, curve: 0, skew: 0, up: 0.02, down: 0.05, teeth: "none" }, nod: 0.24, lean: 0.2 });
const DREAMY = with_(ASLEEP, { mouth: { ...SMUG.mouth, w: 0.24, curve: 0.14, down: 0.06 }, nod: 0.18 });
const BLAST = with_(PANIC, { mouth: { ...PANIC.mouth, w: 0.24, up: 0.14, down: 0.2, wobble: 0.02 }, blow: 1, wilt: 0.1, lean: -0.2, sweat: 6 });
const HAPPY = with_(SMUG, { tears: 1, sweat: 2, bags: 3, wilt: 0.8, pale: 0.25, lid: [0.35, 0.3], brow: BEG.brow, tilt: 0.25 });

// ---------- Camera ----------
export type Cam = { from: P3; to: P3; roll: number };
export const FOV = 22;
// Looks at a point so that "tall" units fit in the height of the picture.
const view = (to: P3, tall: number, yaw = 0.08, pitch = 0.04, roll = 0): Cam => {
  const d = tall / (2 * Math.tan((FOV * Math.PI) / 360));
  return { to, roll, from: [to[0] + d * Math.sin(yaw) * Math.cos(pitch), to[1] + d * Math.sin(pitch), to[2] + d * Math.cos(yaw) * Math.cos(pitch)] };
};
const blend = (a: Cam, b: Cam, k: number): Cam => ({ from: a.from.map((v, i) => lerp(v, b.from[i], k)) as P3, to: a.to.map((v, i) => lerp(v, b.to[i], k)) as P3, roll: lerp(a.roll, b.roll, k) });

const LAIR: Colors = { wall: "#8f7bf2", floor: "#45cdb4", board: "#fff6e3", sky: "#8fdcff", rug: "#ff8fa0" };
const LAB: Colors = { wall: "#ffb52e", floor: "#ff7f6b", board: "#fff6e3", sky: "#8fdcff", rug: "#ff8fa0" };
const PINK: Colors = { wall: "#ff8fb8", floor: "#5a78f0", board: "#fff6e3", sky: "#8fdcff", rug: "#ff8fa0" };
const MINT: Colors = { wall: "#4fd3a8", floor: "#ff9a4d", board: "#fff6e3", sky: "#8fdcff", rug: "#ff8fa0" };

type Man = Pose & { pos?: P3; turn?: number; face: Face; look?: number; hop?: number; press?: number; scale?: number };
type Cat = { pos?: P3; turn?: number; look?: CatLook; hop?: number; scale?: number; hold?: string };
const STAGE = 0.12;
export const INHALE = 12; // how long we see Noodle blow before we see what it does to him
// Noodle's place at the horn: on a stool, with the mouthpiece in her mouth.
const SEAT: P3 = [-1.12, 0.95, 0.95];
const AT_HORN = { turn: 0.32, look: { yaw: 0.3, pitch: -0.04, roll: 0 } };

export class World {
  root = new THREE.Group();
  private things: Record<string, THREE.Group> = {};
  private bodies = new Map<string, THREE.Group>();
  private heads = new Map<string, THREE.Group>();
  private light = sun(new THREE.Vector3(), 5.4);
  private neck = new THREE.Group();
  private manRoot = new THREE.Group();

  constructor() {
    const add = (name: string, g: THREE.Object3D) => {
      const holder = new THREE.Group();
      holder.add(g);
      this.things[name] = holder;
      this.root.add(holder);
      return holder;
    };
    add("home", room({ rug: true, window: true, colors: { ...SKY, sky: "#fff0a8" } })).add(at(fishPicture(), -1.35, 4.35, -1.45));
    const lair = add("lair", room({ colors: LAIR }));
    lair.add(at(part(new THREE.CylinderGeometry(1.05, 1.12, STAGE, 60), "#ffe03a", { line: 5 }), 0, STAGE / 2, 0.1));
    for (let i = 0; i < 24; i += 2) {
      const a = (i / 24) * Math.PI * 2;
      const b = at(inkMesh(new THREE.PlaneGeometry(0.2, 0.09), "#2c2e39"), Math.sin(a) * 1.1, STAGE / 2, 0.1 + Math.cos(a) * 1.1, 0, a);
      lair.add(b);
    }
    add("lab", room({ colors: LAB }));
    add("pink", room({ colors: PINK }));
    add("mint", room({ colors: MINT }));
    add("cat", noodle());
    add("shadow", catShadow());
    add("sold", sign(["SOLD!"], 1.5, 0.62, { color: "#ffffff", back: "#e8304a", border: "#ffffff", size: 0.72 }));
    add("detector", detector());
    add("bike", bikeHorn(false)).add(part(sweep([[-0.7, 0, 0], [-0.75, 0, -1], [-0.8, 0, -3.5]], () => 0.05), "#39415e", { line: 4 }));
    add("truck", truckHorn()).add(part(sweep([[-0.66, 0, 0], [-0.7, 0, -1], [-0.8, 0, -3.5]], () => 0.07), "#39415e", { line: 4 }));
    add("ship", shipHorn());
    add("bubble", bubble(1, 0.86));
    add("soup", soup());
    add("dream", pizza());
    add("bubbleHorn", bikeHorn());
    for (let i = 0; i < 5; i++) add(`bear${i}`, bear());
    add("doctor", bear(true));
    const no = new THREE.Group();
    no.add(part(new THREE.TorusGeometry(1, 0.13, 16, 70), "#e8304a", { line: 5, hatch: 0, cast: false }), at(part(new THREE.BoxGeometry(1.95, 0.24, 0.12), "#e8304a", { line: 5, hatch: 0, cast: false }), 0, 0, 0, 0, 0, -0.78));
    add("no", no);
    // Shoes that talk.
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.scale.setScalar(4.6);
      g.add(shoe(), part(sweep([[0, 0.24, -0.06], [0, 0.6, -0.05], [0, 1.1, -0.04]], () => 0.15, { rad: 26 }), ROCCO.jeans));
      const m = new THREE.Group();
      m.name = "mouth";
      m.add(part(ball(0.055, 0.032, 0.02), "#6b1524", { line: 4, hatch: 0, cast: false }), at(inkMesh(ball(0.03, 0.012, 0.012), "#ff7d86"), 0, -0.016, 0.014));
      g.add(at(m, 0, 0.105, 0.245));
      for (const k of [-1, 1]) g.add(at(part(ball(0.03, 0.036, 0.02), "#ffffff", { line: 4, hatch: 0, cast: false }), k * 0.036, 0.185, 0.185, -0.4), at(inkMesh(ball(0.012, 0.016, 0.008)), k * 0.034, 0.182, 0.207, -0.4));
      add(s < 0 ? "shoeL" : "shoeR", g);
    }
    add("pizza", pizza());
    add("table", part(new THREE.CylinderGeometry(1.1, 1.0, 0.16, 50), "#fff6e3")).add(at(part(new THREE.CylinderGeometry(0.16, 0.24, 1.1, 30), "#e8304a"), 0, -0.6, 0));
    add("cloud", cloud());
    add("rain", rain());
    const stool = add("stool", part(new THREE.CylinderGeometry(0.52, 0.48, 0.16, 44), "#ff2f3f"));
    stool.children[0].position.y = 0.87;
    for (const a of [0.6, 2.2, 3.8, 5.4]) stool.add(part(sweep([[Math.sin(a) * 0.32, 0.82, Math.cos(a) * 0.32], [Math.sin(a) * 0.5, 0.02, Math.cos(a) * 0.5]], () => 0.05, { rad: 12 }), "#fff6e3", { line: 5 }));
    // The pipes that run from her mouth to each horn.
    this.kitty({ pos: SEAT, ...AT_HORN });
    this.things.cat.updateMatrixWorld(true);
    const head = this.things.cat.getObjectByName("head")!;
    const m = head.localToWorld(new THREE.Vector3(0, -0.2, 0.5));
    const d = head.localToWorld(new THREE.Vector3(0, -0.2, 1.5)).sub(m).normalize();
    const go = (k: number, x = 0, y = 0, z = 0): P3 => [m.x + d.x * k + x, m.y + d.y * k + y, m.z + d.z * k + z];
    for (const [name, color, r, path] of [
      ["bikePipe", "#ffc21f", 0.05, [[-0.98, 2.62, 0.55], [-1.5, 2.72, 0.3], [-1.66, 3.1, 0], [-1.52, 3.32, -0.09], [-1.32, 3.32, -0.01]]],
      ["truckPipe", "#dfe8fb", 0.075, [[-0.95, 2.62, 0.55], [-1.45, 2.7, 0.3], [-1.6, 3.0, 0], [-1.5, 3.3, -0.08]]],
      ["shipPipe", "#ff6a2b", 0.12, [[-0.98, 2.55, 0.6], [-1.6, 2.5, 0.2], [-2.0, 2.7, -0.5], [-2.0, 3.1, -0.78]]],
    ] as [string, string, number, P3[]][]) {
      const p = add(name, part(sweep([go(0.02), go(0.2), go(0.34, 0.1, -0.05), go(0.4, 0.28, 0.12), go(0.3, 0.32, 0.45), ...path], (t) => lerp(0.04, r, Math.min(1, t * 3)), { seg: 120, rad: 18 }), color, { line: 5 }));
      const cup = part(new THREE.CylinderGeometry(0.1, 0.055, 0.12, 30).rotateX(-Math.PI / 2), "#fff6e3", { line: 5 });
      cup.position.set(...go(0.04));
      cup.lookAt(...go(1));
      p.add(cup);
      // Her paws hold the pipe: one by the mouthpiece, one higher up.
      const cat = this.things.cat;
      const near = (q: P3) => cat.worldToLocal(new THREE.Vector3(...q)).toArray() as P3;
      const arms = catArms([near(go(0.3, 0.06, -0.04)), near(go(0.3, 0.32, 0.45))], name === "shipPipe" ? 1.2 : 1);
      arms.name = `${name}Arms`;
      cat.children[0].add(arms);
      arms.visible = false;
    }
    this.manRoot.add(this.neck);
    this.root.add(this.manRoot, this.light);
  }

  show(name: string, pos: P3 = [0, 0, 0], rot: P3 = [0, 0, 0], scale: number | P3 = 1) {
    const g = this.things[name];
    g.visible = true;
    at(g, ...pos, ...rot);
    typeof scale === "number" ? g.scale.setScalar(Math.max(0.001, scale)) : g.scale.set(...scale);
    return g;
  }

  man({ pos = [0, 0, 0], turn = 0, face: f, look = 0, arms = "remote", legs = "stand", hop = 0, press = 0, scale = 1 }: Man) {
    const key = arms + legs;
    if (!this.bodies.has(key)) {
      const b = roccoBody({ arms, legs });
      this.bodies.set(key, b);
      this.manRoot.add(b);
    }
    for (const [k, b] of this.bodies) b.visible = k === key;
    const body = this.bodies.get(key)!;
    const hk = JSON.stringify(f);
    let head = this.heads.get(hk);
    if (!head) {
      head = roccoHead(f);
      this.heads.set(hk, head);
      this.neck.add(head);
      if (this.heads.size > 24) {
        const [old, g] = this.heads.entries().next().value!;
        this.heads.delete(old);
        this.neck.remove(g);
        g.traverse((o) => o instanceof THREE.Mesh && (o.geometry.dispose(), (o.material as THREE.Material).dispose()));
      }
    }
    for (const h of this.heads.values()) h.visible = h === head;
    this.manRoot.visible = true;
    at(this.manRoot, ...pos, 0, turn);
    this.manRoot.scale.set(scale * (1 + hop * 0.5), scale * (1 - hop), scale * (1 + hop * 0.5));
    const up = body.getObjectByName("up")!;
    at(this.neck, 0, up.position.y + ROCCO_HEAD_Y - 0.24, 0.03, 0, look);
    this.neck.scale.setScalar(0.84);
    body.getObjectByName("press")?.position.set(0, -0.035 * press, -0.055 * press);
  }

  kitty({ pos = [0, 0, 0], turn = 0, look = {}, hop = 0, scale = 0.76, hold = "" }: Cat) {
    const g = this.show("cat", pos, [0, turn, 0], [scale * (1 + hop * 0.5), scale * (1 - hop), scale * (1 + hop * 0.5)]);
    // The front legs stand on the floor unless she is holding a horn.
    const cat = g.children[0];
    for (const h of ["bike", "truck", "ship"]) {
      const arms = cat.getObjectByName(`${h}PipeArms`);
      if (arms) arms.visible = h === hold;
    }
    cat.getObjectByName("legs")!.visible = !hold;
    setCat(cat as THREE.Group, look);
  }

  box(pos: P3, mood: Mood, turn = -0.25, hop = 0, scale = 1) {
    setMood(this.show("detector", pos, [0, turn, 0], [scale, scale * (1 - hop), scale]), mood);
  }

  // Draws one frame and returns the camera.
  update(frame: number): Cam {
    for (const g of Object.values(this.things)) g.visible = false;
    this.manRoot.visible = false;
    const i = SHOTS.filter((s) => s.at <= frame).length - 1;
    const shot = SHOTS[i];
    const n = frame - shot.at;
    const u = n / ((SHOTS[i + 1]?.at ?? FRAMES) - shot.at);
    const cam = shot.run.call(this, n, u, frame);
    const t = new THREE.Vector3(...cam.to);
    const [l, target] = this.light.children as [THREE.DirectionalLight, THREE.Object3D];
    t.z = 0;
    target.position.copy(t);
    l.position.copy(t).add(new THREE.Vector3(4.2, 5.2, 7.5));
    return cam;
  }

  // The picture on the front of the video.
  cover(): Cam {
    for (const g of Object.values(this.things)) g.visible = false;
    this.show("lair");
    this.player("ship", 4, 1);
    this.man({ pos: [0.28, STAGE, 0], arms: "down", face: with_(BLAST, { blow: 1.1, bags: 3, eye: 1.36, wilt: 0, lean: -0.1 }), scale: 1.12 });
    const cam = view([-0.36, 3.15, 0], 5.9, 0.1, 0.02, -0.03);
    const [l, target] = this.light.children as [THREE.DirectionalLight, THREE.Object3D];
    target.position.set(0, 2.6, 0);
    l.position.set(4.2, 7.8, 7.5);
    return cam;
  }

  // ---------- Pieces used by many shots ----------
  blink(f: Face, frame: number): Face {
    return frame % 104 < 4 ? { ...f, lid: [0.96, 0.96] } : f;
  }
  lair(mood: Mood, cat: CatLook = {}, frame = 0, horn: "bike" | "truck" | "ship" | "" = "", honk = 0, move: P3 = [0, 0, 0]) {
    this.show("lair");
    const shake = honk ? Math.sin(frame * 2.7) * 0.03 : 0;
    this.box([1.28, 0, 0.7], mood, -0.42, Math.abs(shake));
    if (!horn) return this.kitty({ pos: [-1.2, 0, 1.1], turn: 0.42, look: { shadow: false, ...cat }, hop: 0.012 * Math.sin((frame / 24) * Math.PI) });
    this.player(horn, frame, honk, cat, [0, 0, 0], move);
  }
  // Noodle on her stool, playing one of the three horns.
  player(horn: "bike" | "truck" | "ship", frame: number, honk = 0, cat: CatLook = {}, off: P3 = [0, 0, 0], move: P3 = [0, 0, 0]) {
    const shake = honk ? Math.sin(frame * 2.7) * 0.03 : 0;
    const to = (p: P3, m: P3 = [0, 0, 0]): P3 => [p[0] + off[0] + m[0], p[1] + off[1] + m[1], p[2] + off[2] + m[2]];
    this.show("stool", to([SEAT[0], 0, SEAT[2]]));
    const blowing = honk > 0;
    this.kitty({ pos: to(SEAT), hold: horn, turn: AT_HORN.turn, look: { shadow: false, ...cat, ...AT_HORN.look, blow: blowing ? 0.85 + 0.15 * Math.sin(frame * 2.1) : (cat.blow ?? 0), lid: blowing ? 1 : cat.lid }, hop: 0.006 * Math.sin((frame / 24) * Math.PI) });
    this.show(`${horn}Pipe`, to([shake * 0.3, 0, 0], move));
    if (horn === "bike") this.show("bike", to([-0.84 + shake, 3.32, 0.2], move), [0, -0.42, 0], 1 + honk * 0.1);
    if (horn === "truck") this.show("truck", to([-0.86 + shake, 3.3, 0.2], move), [0, -0.42, 0], 1.12 + honk * 0.12);
    if (horn === "ship") this.show("ship", to([-1.05 + shake * 2, 3.2, -0.1], move), [0, -0.62, 0], 1 + honk * 0.07);
  }
}

type W = World;
type Shot = { at: number; run: (this: W, n: number, u: number, frame: number) => Cam };
const ON: P3 = [0, STAGE, 0];
const HOME_CAT: P3 = [0.72, 0.05, 0.75];
const breathe = (f: number) => 0.007 * Math.sin((f / 40) * Math.PI);

// One HONK: the horn at his ear, his face blown to the side.
const honkShot = (horn: "bike" | "truck" | "ship", tall: number, x: number, y: number, before: Face, hurt: Face, yaw = 0.16): Shot["run"] =>
  function (n, _u, frame) {
    const on = Math.max(0, 1 - n / 60);
    this.lair("smile", { gaze: [0.5, 0.6], lid: horn === "ship" ? 0.35 : 0, pitch: -0.12, yaw: 0.1 }, frame, horn, on * (0.6 + 0.4 * (n % 2)));
    const k = bounce(n - 1, 4);
    const j = n % 4 < 2 ? 1 : -1;
    this.man({ pos: [0.05 * k + 0.012 * j * on, STAGE, 0], arms: "down", look: 0.12, face: face(before, with_(hurt, { mouth: { ...hurt.mouth, wobble: 0.018 * j }, lean: hurt.lean + 0.03 * j }), k), hop: 0.03 * settle(n) });
    return view([x, y, 0], tall * (1 - 0.05 * ease(n, 40)), yaw, 0.02, -0.03 + 0.03 * j * on);
  };

// Close on Noodle as she blows, then the honk shot itself.
const catClose = (w: W, horn: "bike" | "truck" | "ship", n: number, f: number, look: CatLook, honk: number): Cam => {
  w.show("lair");
  w.player(horn, f, honk, look);
  return view([-0.98, 2.0, 1.0], lerp(2.5, 2.1, ease(n, 12)), 0.3, 0.03, honk ? 0.03 * (n % 4 < 2 ? 1 : -1) : 0);
};
const closeHonk = (horn: "bike" | "truck" | "ship", first: number, ...rest: Parameters<typeof honkShot>): Shot["run"] =>
  function (n, u, f) {
    return n < first ? catClose(this, horn, n, f, {}, 1) : honkShot(...rest).call(this, n - first, u, f);
  };

export const SHOTS: Shot[] = ([
  // ---------- The crime ----------
  { at: 0, run(n, _u, f) {
    this.show("home");
    const s = bounce(n - 25, 7);
    this.kitty({ pos: HOME_CAT, turn: -0.1, look: { shadow: false, gaze: n < 25 ? [0, 0] : [0.5, 0.7], pitch: n < 25 ? 0.02 : -0.1, roll: 0.09 + 0.04 * Math.sin(n / 5) }, hop: 0.03 * Math.sin((n / 12) * Math.PI) * (n < 25 ? 1 : 0) - 0.05 * settle(n - 25) });
    this.show("shadow", [0.92, 0.42, -1.36], [0, 0, 0], 1.55).getObjectByName("eyes")!.visible = n > 27;
    if (n >= 25) this.show("sold", [0.8, 3.12, -1.2], [0, 0, 0.16], lerp(3, 1, Math.min(1, s)));
    this.man({ pos: [-0.72, 0.05, 0], turn: 0.18, look: 0.3, face: this.blink(SMUG, f + 30), hop: breathe(f) });
    return view([0.06, 2.0, 0], lerp(6.5, 6.0, ease(n, 48)), 0.03, 0.05, n < 25 ? 0.01 : -0.025 + 0.02 * settle(n - 25));
  } },
  { at: T.gone, run(n) {
    this.show("home");
    const p = n < 9 ? -0.6 * (1 - n / 9) - 0.4 : bounce(n - 9, 4);
    this.man({ pos: [-0.72, 0.05, 0], face: SMUG, press: p });
    return view([-0.7, 2.0, 0.8], lerp(2.1, 1.7, ease(n, 24)), 0.12, 0.28, 0.04);
  } },
  { at: T.gone + 24, run(n, _u, f) {
    this.show("home");
    const k = ease(n - 2, 13);
    const from: P3 = [0.92, 0.42, -1.36];
    const to: P3 = [-1.0, 2.55, 0.95];
    if (k < 1) this.show("shadow", [lerp(from[0], to[0], k), lerp(from[1], to[1], k) + 0.7 * Math.sin(k * Math.PI), lerp(from[2], to[2], Math.min(1, k * 2.2))], [0, 0, k * 1.5], 1.55 * (1 - k) ** 0.75).getObjectByName("eyes")!.visible = true;
    this.kitty({ pos: HOME_CAT, turn: -0.1, look: { shadow: false, gaze: [lerp(0.6, -1, k), 0.6], pitch: -0.12, yaw: lerp(0.3, -0.5, k) } });
    this.man({ pos: [-0.72, 0.05, 0], turn: 0.18, face: SMUG, hop: 0.05 * settle(n - 14), press: 1 });
    return view([0.05, 2.0, 0], 5.8, 0.03, 0.05, 0.02);
  } },
  { at: T.down, run(n) {
    this.show("home");
    const k = ease(n, 8);
    const s = n > 26 ? Math.sin((n - 26) / 3.5) * 0.35 * Math.max(0, 1 - (n - 26) / 30) : 0;
    this.kitty({ pos: HOME_CAT, turn: 0, look: { shadow: false, pitch: lerp(0, 0.42, k), gaze: [s * 2.4, -1 * k], yaw: s, roll: 0.02 } });
    return view([0.72, 1.0, 0.75], lerp(3.3, 2.9, ease(n, 60)), 0.05, 0.2, -0.02);
  } },
  { at: T.athim, run(n, _u, f) {
    this.show("home");
    // The eyes move first, then the head.
    const [e, h] = [ease(n - 6, 5), ease(n - 14, 9)];
    this.kitty({ pos: HOME_CAT, turn: 0, look: { shadow: false, gaze: [-1.1 * e * (1 - 0.35 * h), 0.4 * e], yaw: -0.5 * h, pitch: 0.02, roll: 0.09 * (1 - h), lid: 0.5 * ease(n - 28, 8) }, hop: breathe(f) });
    this.man({ pos: [-0.72, 0.05, 0], turn: 0.18, look: 0.3, face: SMUG });
    return view([0.6, 1.12, 0.75], lerp(2.6, 1.75, ease(n, 58)), 0.1, 0.03, 0.02);
  } },
  { at: T.cant, run(n, _u, f) {
    this.show("home");
    const a = Math.sin((n / 12) * Math.PI);
    this.man({ pos: [-0.72, 0.05, 0], face: this.blink(tidy(with_(SMUG, { lean: 0.09 * a, brow: [[0.24, 0.31, 0.37], [0.33, 0.4 + 0.05 * a, 0.36]] })), f), hop: 0.012 * a });
    return view([-0.7, 2.75, 0], lerp(3.5, 3.0, ease(n, 48)), -0.12, 0, 0.03);
  } },
  { at: T.perfect, run(n) {
    this.show("home");
    this.man({ pos: [-0.72, 0.05, 0], face: SMUG });
    return view([-0.68, 2.98, 0.4], lerp(1.35, 1.12, ease(n, 36)), 0.1, 0.0, -0.05);
  } },
  // ---------- The room and the device ----------
  { at: T.room, run(n, _u, f) {
    this.show("lair");
    const y = 5 * (1 - thud(n - 4, 8));
    this.man({ pos: [0, STAGE + y, 0], arms: "down", face: face(SMUG, SCARED, n < 13 ? bounce(n - 3, 6) : 1 - bounce(n - 20, 8), { wilt: 0 }), hop: 0.12 * settle(n - 12) });
    if (n > 30) this.box([1.28, 5 * (1 - thud(n - 34, 7)), 0.7], "off", -0.42, 0.14 * settle(n - 41));
    const s = 0.04 * settle(n - 12) + 0.03 * settle(n - 41);
    return view([0.12, 2.2 + s, 0], lerp(6.4, 5.7, ease(n, 70)), 0.04, 0.07, s);
  } },
  { at: T.detector, run(n, _u, f) {
    this.lair(n < 22 ? "flat" : "smile", {}, f);
    this.man({ pos: ON, arms: "down", look: 0.4, face: with_(SMUG, { gaze: [0.6, -0.2] }) });
    return view([1.2, 1.12, 0.7], lerp(2.9, 2.4, ease(n, 48)), -0.3, 0.05, -0.04);
  } },
  { at: T.every, run(n, _u, f) {
    const k = bounce(n - 38, 9);
    this.show("lair");
    this.box([1.28, 0, 0.7], "smile", -0.42);
    // Noodle rises into the picture with her horn.
    if (n > 34) this.player("bike", f, 0, { gaze: [0.6, 0.5], lid: 0.4 }, [0, lerp(-4.2, 0, k), 0]);
    const g = ease(n - 44, 5);
    this.man({ pos: ON, arms: "down", look: -0.25 * ease(n - 52, 8), face: this.blink(tidy(with_(SMUG, { gaze: [-0.9 * g, 0.1 * g] })), f), hop: 0.012 * Math.sin((n / 12) * Math.PI) });
    return blend(view([0.35, 2.5, 0], 4.4, 0.06, 0.02, 0.02), view([-0.42, 2.8, 0], 5.3, 0.1, 0.02, -0.02), ease(n - 34, 10));
  } },
  { at: T.h1, run: honkShot("bike", 5.2, -0.45, 2.85, SMUG, with_(SCARED, { blow: 0.45, wilt: 0, sweat: 2, bags: 0, gaunt: 0, pale: 0, lean: -0.14 }), 0.08) },
  { at: T.regret, run(n, _u, f) {
    const late = n >= 42;
    this.lair("smile", {}, f, "bike");
    this.man({ pos: ON, arms: "down", face: late ? with_(BROKEN, { lean: BROKEN.lean + (n % 4 < 2 ? 0.02 : 0) }) : this.blink(face(with_(SCARED, { sweat: 0, wilt: 0, pale: 0, bags: 0, gaunt: 0 }), SMUG, bounce(n - 4, 8)), f) });
    return late ? view([0, 3.05, 0], 1.9, -0.1, 0.02, 0.07) : view([0.02, 2.85, 0], lerp(2.9, 2.5, ease(n, 42)), 0.1, 0.02, -0.03);
  } },
  // ---------- Hour one ----------
  { at: T.hour1, run() { this.show("lair"); return view([0, 2, 0], 6); } },
  { at: T.bike, run(n, _u, f) {
    this.show("lair");
    this.player("bike", f, n >= 22 && n < 30 ? 0.6 : 0, { gaze: [0, 0.1], lid: 0.42, blow: n > 14 && n < 22 ? (n - 14) / 10 : 0 });
    return view([-0.86, 2.5, 0.4], lerp(4.2, 3.9, ease(n, 40)), 0.12, 0.02, 0.03);
  } },
  { at: T.funny, run(n, _u, f) {
    const a = Math.sin((n / 4) * Math.PI);
    this.lair("smile", { gaze: [0.7, 0.4], lid: 0.3 }, f, "bike");
    this.man({ pos: ON, arms: "down", face: face(SMUG, tidy(with_(LAUGH, { nod: -0.1 + 0.05 * a, lean: -0.08 + 0.03 * a })), bounce(n, 8)), hop: 0.02 * a });
    return view([-0.35, 2.75, 0], lerp(5.2, 4.9, ease(n, 36)), 0.02, 0.02, 0.03);
  } },
  { at: T.h2, run: honkShot("bike", 4.9, -0.42, 2.85, LAUGH, with_(SCARED, { blow: 0.5, wilt: 0, sweat: 3, bags: 0, gaunt: 0, pale: 0, lean: -0.16 }), 0.24) },
  { at: T.funny2, run(n, _u, f) {
    const a = Math.sin((n / 3) * Math.PI);
    this.lair("smile", { gaze: [0.7, 0.4], lid: 0.45 }, f, "bike");
    this.man({ pos: ON, arms: "down", face: face(UNEASY, tidy(with_(LAUGH, { nod: -0.14 + 0.06 * a, lean: 0.06 - 0.03 * a, sweat: 2, tears: 1 })), bounce(n - 4, 8)), hop: 0.025 * a });
    return view([0.02, 2.95, 0], lerp(2.7, 2.3, ease(n, 48)), 0.12, 0, -0.04);
  } },
  { at: T.h3, run: closeHonk("bike", 10, "bike", 4.7, -0.4, 2.9, LAUGH, with_(SCARED, { blow: 0.6, wilt: 0.05, sweat: 4, bags: 1, gaunt: 0, pale: 0.05, lean: -0.18 }), 0.1) },
  { at: T.problem, run(n, _u, f) {
    this.lair("smile", { gaze: [0.6, 0.5], lid: 0.5 }, f, "bike");
    const k = bounce(n - 12, 9);
    this.man({ pos: ON, arms: "down", look: 0.3 * (1 - k), face: face(with_(UNEASY, { gaze: [0.7, -0.2], wilt: 0 }), with_(UNEASY, { gaze: [-0.8, 0], wilt: 0.05, mouth: SMUG.mouth }), clamp(k, 0, 1)) });
    return view([-0.12, 2.55, 0], lerp(6.0, 5.7, ease(n, 36)), 0.05, 0.03, 0.02);
  } },
  { at: T.h4, run: honkShot("bike", 6.3, -0.15, 2.5, UNEASY, with_(PANIC, { blow: 0.7, wilt: 0.1, sweat: 5, bags: 1, gaunt: 0, pale: 0.08, lean: -0.2, tears: 0 }), 0.04) },
  // ---------- Hour seventeen ----------
  { at: T.hour17, run() { this.show("lair"); return view([0, 2, 0], 6); } },
  { at: T.truck, run(n, _u, f) {
    const k = bounce(n - 2, 9);
    this.lair("flat", { gaze: [0.4, 0.5], lid: 0.4 }, f, "truck", 0, [lerp(-3.2, 0, k), 0, 0]);
    this.man({ pos: ON, arms: "down", look: -0.3 * ease(n - 10, 8), face: with_(WORRIED, { gaze: [tidy(-0.9 * ease(n - 4, 5)), 0], wilt: 0.12 }) });
    return view([-0.48, 2.75, 0], 5.2, 0.14, -0.02, -0.04);
  } },
  { at: T.serious, run(n, _u, f) {
    this.lair("flat", {}, f, "truck");
    const j = n > 26 ? (n % 4 < 2 ? 0.008 : -0.008) : 0;
    this.man({ pos: ON, arms: "down", face: face(with_(WORRIED, { wilt: 0.12 }), with_(STERN, { sweat: 2, wilt: 0.12, mouth: { ...STERN.mouth, skew: 0.02 + j, w: 0.15 } }), bounce(n - 6, 8)) });
    return view([0.03, 2.98, 0], lerp(2.5, 2.0, ease(n, 48)), 0, 0, 0.02);
  } },
  { at: T.soup, run(n, _u, f) {
    this.lair("flat", { gaze: [0.7, 0.9], pitch: -0.15 }, f, "truck");
    const k = bounce(n - 4, 8);
    this.show("bubble", [1.05, 4.72, -0.1], [0, 0, 0.02 * Math.sin(n / 7)], 0.92 * k);
    this.show("soup", [1.05, 4.62, 0.15], [0.32, 0, 0.04 * Math.sin(n / 5)], 0.92 * k);
    this.man({ pos: ON, arms: "down", look: 0.12, face: with_(STERN, { gaze: [0.5, 0.3], wilt: 0.12, brow: NEUTRAL.brow, sweat: 1 }) });
    return view([0.62, 3.2, 0], lerp(5.5, 5.2, ease(n, 36)), 0.04, 0, 0.02);
  } },
  { at: T.sad, run(n) {
    this.show("lair");
    this.show("bubble", [1.05, 4.72, -0.1], [0, 0, 0], 0.92);
    const g = this.show("soup", [1.05, 4.62, 0.15], [0.32, 0, 0.05 * Math.sin(n / 4)], 0.98);
    g.getObjectByName("tear")!.position.y = -0.06 - 0.22 * ((n % 24) / 24);
    return view([1.05, 4.6, 0], lerp(2.2, 1.8, ease(n, 30)), 0, 0, -0.03);
  } },
  { at: T.trynot, run(n, _u, f) {
    this.show("lab");
    this.show("bear0", [0, 0, 0], [0, 0.05 * Math.sin(n / 9), 0], [1, 1 + 0.015 * Math.sin(n / 5), 1]);
    if (n > 20) this.show("no", [0, 1.2, 1.0], [0, 0, 0], lerp(2.6, 1, thud(n - 20, 5)) * (1 + 0.06 * settle(n - 25)));
    const seen: [number, P3, number][] = [[56, [-1.0, 0, -0.5], 0.35], [64, [1.02, 0, -0.45], -0.35], [72, [-0.55, 1.75, -1.0], 0.1], [80, [0.62, 1.7, -1.05], -0.1]];
    seen.forEach(([t, p, r], i) => n > t && this.show(`bear${i + 1}`, p, [0, r, 0], 0.95 * bounce(n - t, 7)));
    return view([0, 1.4, 0], lerp(4.6, 5.0, ease(n - 50, 20)), 0.02, 0.06, 0.015 * Math.sin(n / 20));
  } },
  { at: T.bear, run(n) {
    this.show("lab");
    this.show("doctor", [0, 0, 0], [0, 0.12 * Math.sin(n / 14), 0.02 * Math.sin(n / 8)], [1, 1 + 0.012 * Math.sin(n / 5), 1]);
    return view([0, 0.82, 0], lerp(3.9, 3.3, ease(n, 80)), 0.08, 0.04, -0.03);
  } },
  { at: T.thinks, run(n, _u, f) {
    const crack = clamp(bounce(n - 44, 14), 0, 1.05);
    this.lair(n > 58 ? "smile" : "flat", { gaze: [0.7, 0.6] }, f, "truck");
    const k = bounce(n - 14, 8);
    this.show("bubble", [1.05, 4.72, -0.1], [0, 0, 0], 0.92 * k);
    this.show("bubbleHorn", [1.62, 4.72, 0.1], [0, -0.25, 0.06 * Math.sin(n / 4)], 0.86 * k);
    const strain = with_(STERN, { gaze: [0.5, 0.3], sweat: 4, wilt: 0.14, mouth: { ...STERN.mouth, skew: n % 4 < 2 ? 0.03 : 0.01, w: 0.16 }, brow: WORRIED.brow });
    this.man({ pos: ON, arms: "down", face: face(strain, with_(SMUG, { sweat: 4, gaze: [0.4, 0.5], wilt: 0.14 }), crack) });
    return n < 40 ? view([0.62, 3.2, 0], 5.3, 0.04, 0, 0.02) : view([0.02, 3.0, 0], lerp(2.4, 2.0, ease(n - 40, 30)), 0.08, 0, -0.04);
  } },
  { at: T.h5, run: honkShot("truck", 5.4, -0.45, 2.85, SMUG, with_(BLAST, { blow: 1.0, bags: 2 }), 0.14) },
  // ---------- Day three ----------
  { at: T.day3, run() { this.show("lair"); return view([0, 2, 0], 6); } },
  { at: T.ship, run(n, _u, f) {
    const y = 6 * (1 - thud(n - 2, 10));
    this.lair("flat", { gaze: [0.2, n < 14 ? 1 : 0.2], lid: n < 14 ? 0 : 0.42 }, f, "ship", 0, [0, y, 0]);
    const g = ease(n - 16, 6);
    this.man({ pos: ON, arms: "down", look: -0.35 * ease(n - 22, 9), face: tidy(with_(TIRED, { gaze: [-1 * g, 0.1], lid: [0.55 - 0.5 * g, 0.45 - 0.42 * g], eye: 1.07 + 0.12 * g })), hop: 0.1 * settle(n - 12) });
    const s = settle(n - 12);
    return view([-0.55, 2.6 + 0.07 * s, 0], lerp(6.6, 6.0, ease(n, 48)), 0.2, -0.06, 0.03 * s);
  } },
  { at: T.nine, run(n, _u, f) {
    this.lair("flat", { gaze: [0.5, 0.5], lid: 0.2 }, f, "ship");
    const k = bounce(n - 40, 9);
    this.man({ pos: ON, arms: "down", face: this.blink(face(tidy(with_(TIRED, { lean: 0.05 * Math.sin(n / 9) })), PROUD, k), f + 20), hop: n > 40 ? 0.03 * settle(n - 40) : breathe(f) });
    return blend(view([0.02, 3.2, 0], 3.3, -0.1, 0, 0.03), view([0.15, 2.65, 0], 5.3, 0, 0.02, -0.02), n < 40 ? 0 : 1);
  } },
  { at: T.asleep, run(n, _u, f) {
    this.lair("flat", { gaze: [0.6, 0.6], lid: 0.55 }, f, "ship");
    const dip = Math.max(0, Math.sin((n / 26) * Math.PI)) * (n < 26 ? 0.5 : 0);
    const k = n < 26 ? dip : ease(n - 26, 14);
    this.man({ pos: ON, arms: "down", face: face(PROUD, tidy(with_(ASLEEP, { nod: 0.24 + 0.03 * Math.sin(n / 9) })), k), hop: 0.01 * Math.sin(n / 12) });
    return view([0.05, 2.75, 0], lerp(3.6, 3.2, ease(n, 60)), 0.1, 0.02, 0.05);
  } },
  { at: T.dream, run(n, _u, f) {
    const k = bounce(n - 2, 9);
    const s = clamp(bounce(n - 22, 14), 0, 1.04);
    this.lair(n > 36 ? "smile" : "flat", { gaze: [0.6, 0.9], pitch: -0.12, lid: n > 34 ? 0 : 0.4 }, f, "ship");
    this.show("bubble", [1.05, 4.72, -0.1], [0, 0, 0], 0.92 * k);
    this.show("dream", [1.05, 4.72, 0.35], [1.05, 0, 0.1 * Math.sin(n / 8)], 0.62 * k);
    this.man({ pos: ON, arms: "down", face: face(ASLEEP, DREAMY, s), hop: 0.01 * Math.sin(n / 12) });
    return n < 34 ? view([0.62, 3.2, 0], 5.3, 0.03, 0, 0.02) : view([0.05, 2.95, 0], 2.3, 0.1, 0, -0.04);
  } },
  { at: T.h6, run: closeHonk("ship", INHALE, "ship", 6.3, -0.55, 2.8, DREAMY, with_(BLAST, { blow: 1.5, bags: 4, gaunt: 0.5, sweat: 0, eye: 1.32, wilt: 0 }), 0.1) },
  // ---------- He gives up ----------
  { at: T.hair, run(n, _u, f) {
    this.lair("flat", {}, f, "ship");
    const k = clamp(bounce(n - 12, 16), 0, 1.03);
    this.man({ pos: ON, arms: "down", face: face(with_(SCARED, { wilt: 0.1, bags: 4, blow: 0.4 }), with_(BROKEN, { wilt: 1, tears: 1, lean: 0.08, nod: 0.02 }), k) });
    return view([0.02, 3.15, 0], lerp(2.7, 2.4, ease(n, 45)), -0.08, 0.02, 0.04);
  } },
  { at: T.knees, run(n, _u, f) {
    this.lair("flat", { gaze: [0.7, 0.5] }, f, "ship");
    const down = n > 12;
    const h = down ? 0.9 * (1 - thud(n - 12, 6)) : 0;
    this.man({ pos: [0.03 * Math.sin(n / 2) * (down ? 0 : 1), STAGE + h * 0.6, 0], arms: "down", legs: down ? "kneel" : "stand", face: with_(BROKEN, { nod: 0.16, lean: 0.16, tears: 1 }), hop: 0.1 * settle(n - 18) });
    const s = 0.05 * settle(n - 18);
    return view([0.05, 2.0 + s, 0], lerp(5.4, 5.1, ease(n, 40)), 0.04, 0.05, s);
  } },
  { at: T.sorry, run(n, _u, f) {
    this.lair("flat", { gaze: [0.8, 0.6], yaw: 0.25 }, f, "ship");
    const j = n % 6 < 3 ? 1 : -1;
    this.man({ pos: ON, arms: "beg", legs: "kneel", face: tidy(with_(BEG, { lean: -0.13 * Math.cos((n / 24) * Math.PI), mouth: { ...BEG.mouth, wobble: 0.02 * j } })), hop: 0.012 * Math.sin((n / 6) * Math.PI) });
    return view([0.0, 2.05, 0], lerp(3.3, 2.9, ease(n, 80)), 0.06, 0.12, 0.03);
  } },
  { at: T.presses, run(n) {
    this.show("lair");
    this.man({ pos: ON, legs: "kneel", face: with_(BEG, { gaze: [0, -0.5], nod: 0.15 }), press: n < 14 ? -0.7 : bounce(n - 14, 4) });
    return view([0, 1.4, 0.7], lerp(2.7, 2.3, ease(n, 36)), 0.1, 0.2, -0.03);
  } },
  { at: T.presses + 36, run(n, _u, f) {
    this.show("lair");
    this.box([1.28, 0, 0.7], "flat", -0.42);
    const k = ease(n - 2, 16);
    const a: P3 = [-0.1, 1.9, 1.0];
    const b: P3 = [-0.95, 0.35, -1.36];
    this.show("shadow", a.map((v, i) => lerp(v, b[i], k) + (i === 1 ? Math.sin(k * Math.PI) * 1.1 : 0)) as P3, [0, 0, (1 - k) * 6], 0.2 + 1.3 * bounce(n - 2, 18));
    this.kitty({ pos: [-0.75, 0, 1.0], turn: 0.1, look: { shadow: false, gaze: [lerp(0.8, 0, k), 0.8], pitch: -0.12, yaw: 0.3 * (1 - k) }, hop: 0.06 * settle(n - 18) });
    this.man({ pos: [0.35, STAGE, 0], legs: "kneel", look: -0.3, face: with_(WORRIED, { gaze: [-0.8, 0.1], wilt: 1, tears: 1 }), press: 1 });
    return view([-0.1, 1.95, 0], lerp(5.0, 4.7, ease(n, 40)), 0.02, 0.06, 0.02);
  } },
  { at: T.sits, run(n, _u, f) {
    this.show("lair");
    // The shadow slides down the wall and becomes a mat.
    const k = ease(n - 4, 10);
    const s = this.show("shadow", [0, 0.015, lerp(-1.3, 1.75, k)], [lerp(0, -Math.PI / 2, k), 0, 0], 1.25);
    s.getObjectByName("eyes")!.visible = false;
    const purr = n > 30 ? Math.sin(n * 1.6) * 0.004 : 0;
    this.kitty({ pos: [0, 0.03 + 0.55 * Math.max(0, Math.sin((clamp(n - 8, 0, 12) / 12) * Math.PI)), 0.75], turn: 0, look: { shadow: false, lid: ease(n - 28, 8), pitch: -0.05, roll: 0.09 + 0.03 * Math.sin(n / 9) }, hop: 0.12 * settle(n - 20) + purr, scale: 1 });
    return view([0, 1.15, 0.7], lerp(4.0, 3.4, ease(n, 66)), 0.06, 0.2, -0.02);
  } },
  { at: T.happy, run(n, _u, f) {
    this.lair(n > 40 ? "smile" : "flat", { lid: 0.2 }, f, "ship");
    const k = clamp(bounce(n - 20, 14), 0, 1.05);
    this.man({ pos: ON, legs: "kneel", arms: "down", face: face(with_(WORRIED, { tears: 1, wilt: 0.85, bags: 3, sweat: 2 }), HAPPY, k), hop: 0.015 * Math.sin((n / 12) * Math.PI) });
    return view([0.03, 2.2, 0], lerp(3.0, 2.3, ease(n, 58)), 0.05, 0.02, 0.02);
  } },
  { at: T.silence, run(n, _u, f) {
    // Nobody moves. Only the eyes.
    this.lair("smile", { gaze: [0.6, 0.5], lid: 0.42 }, 0, "ship");
    this.man({ pos: ON, legs: "kneel", arms: "down", face: with_(HAPPY, { gaze: [tidy(-0.95 * ease(n - 8, 6)), 0.35], mouth: { ...HAPPY.mouth } }) });
    return view([-0.45, 2.5, 0], 6.2, 0.1, 0.02, 0);
  } },
  { at: T.silence + 30, run(n, _u, f) {
    // She looks at us, then takes a very deep breath.
    return catClose(this, "ship", n, f, { gaze: [0.1 - 0.9 * ease(n, 5), 0], lid: 0.5, blow: ease(n - 11, 16) }, 0);
  } },
  { at: T.h7, run(n, _u, f) {
    const on = Math.max(0, 1 - n / 60);
    const j = n % 4 < 2 ? 1 : -1;
    this.lair("smile", { gaze: [0, 0], lid: 1, shadow: true, roll: 0.09 }, f, "ship", on);
    const k = bounce(n - 1, 4);
    this.man({ pos: [0.12 * k + 0.02 * j * on, STAGE, 0], legs: "kneel", arms: "down", face: face(HAPPY, with_(BLAST, { blow: 1.6, wilt: 0, eye: 1.34, bags: 4, mouth: { ...BLAST.mouth, wobble: 0.02 * j }, lean: -0.24 + 0.03 * j }), k) });
    return view([-0.5, 2.5, 0], lerp(6.2, 5.8, ease(n, 50)), 0.1, 0.02, 0.035 * j * on);
  } },
  // ---------- Your turn ----------
  { at: T.pick, run(n, _u, f) {
    this.lair("flat", { gaze: [0, 0], lid: 0.45, shadow: true, roll: 0.02 }, f, "ship");
    this.man({ pos: ON, arms: "down", face: this.blink(face(BROKEN, with_(WORRIED, { wilt: 0.9, sweat: 6, bags: 4, gaze: [0, 0] }), bounce(n - 8, 9)), f), hop: breathe(f) });
    return view([-0.22, 2.45, 0], lerp(6.4, 6.0, ease(n, 70)), 0, 0.03, 0.01);
  } },
  { at: T.a, run(n, _u, f) { return shoes.call(this, n, f, 0); } },
  { at: T.b, run(n, _u, f) { return drizzle.call(this, n, f, 0); } },
  { at: T.comment, run(n, _u, f) {
    this.show("lair");
    this.box([1.28, 0, 0.7], "flat", -0.42);
    this.show("ship", [-1.05, 3.2, -0.1], [0, -0.62, 0]);
    this.kitty({ pos: [0, 0, 1.7], turn: 0, look: { shadow: true, roll: 0.09 + 0.05 * Math.sin((n / 12) * Math.PI) }, hop: 0.02 * Math.sin((n / 12) * Math.PI), scale: 0.84 });
    this.man({ pos: [0, STAGE, -0.4], arms: "beg", legs: "stand", face: with_(BEG, { gaze: [0, 0] }) });
    return view([0, 2.0, 0], 5.9, 0, 0.03, 0);
  } },
] as Shot[]).sort((a, b) => a.at - b.at);

function shoes(this: W, n: number, _f: number, _x: number): Cam {
  this.show("pink");
  for (const [name, x, p] of [["shoeL", -0.78, 0], ["shoeR", 0.78, 11]] as const) {
    const talk = Math.abs(Math.sin((n + p) / 2.6));
    const g = this.show(name, [x, 0, 0.1], [0, x * -0.18, 0], [1, 1 + 0.02 * talk, 1]);
    const m = g.getObjectByName("mouth")!;
    m.scale.set(1, 0.35 + 1.15 * talk, 1);
  }
  return view([0, 1.15, 0], lerp(6.0, 5.5, ease(n, 70)), 0.02, 0.12, 0.02);
}

function drizzle(this: W, n: number, f: number, _x: number): Cam {
  this.show("mint");
  this.show("table", [0, 1.25, 0.9]);
  this.show("pizza", [0, 1.4, 0.9], [0.12, n * 0.004, 0], 0.98);
  this.show("cloud", [0.05 * Math.sin(n / 9), lerp(5.2, 2.24, ease(n - 8, 16)) + 0.03 * Math.sin(n / 7), 1.15], [0, 0, 0], 0.66);
  if (n > 24) setRain(this.show("rain", [0, 0, 1.0]).children[0], n / 30, 2.12, 1.5);
  this.man({ pos: [0, 0, -0.55], arms: "down", face: this.blink(tidy(with_(BEG, { gaze: [0, -0.5], tears: n > 40 ? 2 : 0, sweat: 0, wilt: 0.5, pale: 0.1, gaunt: 0, bags: 1, lean: 0.08 * Math.sin((n / 24) * Math.PI) })), f) });
  return view([0, 1.98, 0], lerp(5.5, 5.0, ease(n, 90)), 0.02, 0.12, -0.015);
}

export const shotAt = (frame: number) => SHOTS.filter((s) => s.at <= frame).pop()!;
