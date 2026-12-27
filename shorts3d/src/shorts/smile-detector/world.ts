import * as THREE from "three";
import { FACES, Face } from "../../characters/face";
import { CatLook, catArms, noodle, setCat } from "../../characters/noodle";
import { Colors, SKY, room } from "../../characters/room";
import { GRIN, Pose, ROCCO, ROCCO_HEAD_Y, rocco, roccoBody, roccoHead, shoe } from "../../characters/rocco";
import { part, inkMesh, sun } from "../../toon/ink";
import { P2, P3, at, ball, sweep } from "../../toon/shapes";
import { bear, bikeHorn, bubble, catShadow, cloud, detector, fishPicture, pizza, rain, setMood, setRain, shipHorn, sign, soup, truckHorn, Mood } from "./props";
import { cell, chainAlong, chair, debris, earmuffs, hole, key, mind, padlock, puffs, remote, showLinks, slice, wrap } from "./cell";
import timing from "./timing.json";

export const BEAT = 12;
export const FRAMES = timing.frames;
type Item = { kind: string; id: string; at: number; len: number; size?: string };
export const T = Object.fromEntries((timing.items as Item[]).map((i) => [i.id, i.at])) as Record<string, number>;

export const { lerp, clamp, smoothstep } = THREE.MathUtils;
export const ease = (n: number, d: number) => smoothstep(n, 0, d);
// Goes from 0 to 1 with a small bounce at the end.
export const bounce = (n: number, d = 8) => {
  const t = clamp(n / d, 0, 1) - 1;
  return 1 + 2.4 * t ** 3 + 1.4 * t ** 2;
};
export const thud = (n: number, d = 6) => Math.min(1, Math.max(0, n) / d) ** 2; // falling
export const settle = (n: number) => (n < 0 ? 0 : Math.exp(-n / 5) * Math.cos(n * 0.9)); // after a landing

// ---------- Faces ----------
const mix = (a: any, b: any, k: number): any => {
  if (typeof a === "number" || typeof b === "number") return lerp(a ?? 0, b ?? 0, k);
  if (Array.isArray(b)) return b.map((v, i) => mix(a[i], v, k));
  if (b && typeof b === "object") return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((q) => [q, mix(a[q], b[q], k)]));
  return k > 0.5 ? b : a;
};
export const tidy = (f: any): any => (typeof f === "number" ? Math.round(f * 100) / 100 : Array.isArray(f) ? f.map(tidy) : f && typeof f === "object" ? Object.fromEntries(Object.entries(f).map(([k, v]) => [k, tidy(v)])) : f);
export const face = (a: Face, b: Face, k: number, extra: Partial<Face> = {}): Face => {
  const f = { ...mix(a, b, k), ...extra } as Face;
  f.lid = f.lid.map((v) => clamp(v, 0, 1)) as P2;
  for (const q of ["sweat", "wrinkles", "bags", "tears"] as const) f[q] = Math.max(0, Math.round(f[q]));
  f.gaunt = clamp(f.gaunt, 0, 1);
  f.pale = clamp(f.pale, 0, 1);
  f.mouth = { ...f.mouth, up: Math.max(0, f.mouth.up), down: Math.max(0.008, f.mouth.down) };
  return tidy(f);
};
export const with_ = (f: Face, extra: Partial<Face>): Face => ({ ...f, ...extra });
export const [, LAUGH, ANNOYED, UNEASY, WORRIED, PAIN, SCARED, PANIC, BEG, BROKEN] = FACES;
export const SMUG = with_(GRIN, { wilt: 0 });
export const NEUTRAL = with_(ANNOYED, { tilt: 0, brow: [[0.36, 0.38, 0.36], [0.36, 0.38, 0.36]], wrinkles: 0, gaze: [0, 0], lid: [0.3, 0.3], low: 0.1 });
export const STERN = with_(ANNOYED, { gaze: [0, 0] });
export const TIRED = with_(WORRIED, { lid: [0.55, 0.45], bags: 3, sweat: 4, wilt: 0.32 });
export const PROUD = with_(TIRED, { brow: UNEASY.brow, tilt: 0.05, mouth: { ...ANNOYED.mouth, w: 0.14, curve: 0.02, skew: 0 }, lean: 0.05 });
export const ASLEEP = with_(TIRED, { lid: LAUGH.lid, low: LAUGH.low, sweat: 0, brow: [[0.4, 0.42, 0.36], [0.4, 0.42, 0.36]], mouth: { ...ANNOYED.mouth, w: 0.1, curve: 0, skew: 0, up: 0.02, down: 0.05, teeth: "none" }, nod: 0.24, lean: 0.2 });
export const DREAMY = with_(ASLEEP, { mouth: { ...SMUG.mouth, w: 0.24, curve: 0.14, down: 0.06 }, nod: 0.18 });
export const BLAST = with_(PANIC, { mouth: { ...PANIC.mouth, w: 0.24, up: 0.14, down: 0.2, wobble: 0.02 }, blow: 1, wilt: 0.1, lean: -0.2, sweat: 6 });
export const HAPPY = with_(SMUG, { tears: 1, sweat: 2, bags: 3, wilt: 0.8, pale: 0.25, lid: [0.35, 0.3], brow: BEG.brow, tilt: 0.25 });

// ---------- Camera ----------
export type Cam = { from: P3; to: P3; roll: number; fov?: number };
export const FOV = 22;
// Looks at a point so that "tall" units fit in the height of the picture.
export const view = (to: P3, tall: number, yaw = 0.08, pitch = 0.04, roll = 0, fov = FOV): Cam => {
  const d = tall / (2 * Math.tan((fov * Math.PI) / 360));
  return { to, roll, fov, from: [to[0] + d * Math.sin(yaw) * Math.cos(pitch), to[1] + d * Math.sin(pitch), to[2] + d * Math.cos(yaw) * Math.cos(pitch)] };
};
export const blend = (a: Cam, b: Cam, k: number): Cam => ({ from: a.from.map((v, i) => lerp(v, b.from[i], k)) as P3, to: a.to.map((v, i) => lerp(v, b.to[i], k)) as P3, roll: lerp(a.roll, b.roll, k) });

export const LAB: Colors = { wall: "#ffb52e", floor: "#ff7f6b", board: "#fff6e3", sky: "#8fdcff", rug: "#ff8fa0" };

type Man = Pose & { pos?: P3; turn?: number; face: Face; look?: number; hop?: number; press?: number; scale?: number };
type Seat = { face: Face; look?: number; arms?: "cuffed" | "open" | "point"; pos?: P3; turn?: number; tip?: number; back?: number; chain?: number; lock?: number; hop?: number; press?: number; strain?: number; toes?: number; spin?: P3 };
type Cat = { pos?: P3; turn?: number; look?: CatLook; hop?: number; scale?: number; hold?: string; muffs?: boolean };
// The round step under the chair, so his ear is next to every horn.
export const STEP = 0.49;
// Noodle's place at the horn: on a stool, with the mouthpiece in her mouth.
export const SEAT: P3 = [-1.12, 0.95, 0.95];
const AT_HORN = { turn: 0.32, look: { yaw: 0.3, pitch: -0.04, roll: 0 } };

export class World {
  root = new THREE.Group();
  private things: Record<string, THREE.Group> = {};
  private bodies = new Map<string, THREE.Group>();
  private heads = new Map<string, THREE.Group>();
  private light = sun(new THREE.Vector3(), 5.4);
  private neck = new THREE.Group();
  private manRoot = new THREE.Group();
  private gear = new THREE.Group();
  private chains: THREE.Mesh[] = [];
  private lock = padlock();
  private leash!: THREE.Mesh;

  constructor(private shots: Shot[]) {
    const add = (name: string, g: THREE.Object3D) => {
      const holder = new THREE.Group();
      holder.add(g);
      this.things[name] = holder;
      this.root.add(holder);
      return holder;
    };
    add("home", room({ rug: true, window: true, colors: { ...SKY, sky: "#fff0a8" } })).add(at(fishPicture(), -1.35, 4.35, -1.45));
    add("lab", room({ colors: LAB }));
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
      g.add(at(part(new THREE.TorusGeometry(0.175, 0.04, 14, 40).rotateX(Math.PI / 2), "#8e9bbd", { line: 5 }), 0, 0.38, -0.055), shoe(), part(sweep([[0, 0.24, -0.06], [0, 0.6, -0.05], [0, 1.1, -0.04]], () => 0.15, { rad: 26 }), ROCCO.jeans));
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
    // The room, the chair and the chains.
    add("cell", cell());
    const step = add("step", part(new THREE.CylinderGeometry(1.32, 1.42, STEP, 70), "#ffe03a", { line: 5 }));
    step.children[0].position.y = STEP / 2;
    for (let i = 0; i < 24; i += 2) {
      const a = (i / 24) * Math.PI * 2;
      step.add(at(inkMesh(new THREE.PlaneGeometry(0.24, 0.3), "#2c2e39"), Math.sin(a) * 1.385, STEP / 2, Math.cos(a) * 1.385, 0, a));
    }
    add("puffs", puffs());
    add("puffs2", puffs(7));
    add("debris", debris());
    add("hole", hole());
    add("mind", mind());
    add("remote", remote());
    add("slice", slice());
    add("key", key());
    add("lock", padlock());
    const muffs = earmuffs();
    muffs.visible = false;
    this.things.cat.getObjectByName("head")!.add(muffs);
    const sitting = roccoBody({ arms: "cuffed", legs: "sit" });
    this.bodies.set("cuffedsit", sitting);
    this.chains = wrap(sitting);
    this.gear.add(chair(), ...this.chains, at(this.lock, 0, 1.62, 0.78), (this.leash = chainAlong([new THREE.Vector3(-0.36, 0.5, 1.17), new THREE.Vector3(-0.15, 0.4, 1.27), new THREE.Vector3(0.15, 0.4, 1.27), new THREE.Vector3(0.36, 0.5, 1.17)])));
    this.lock.scale.setScalar(0.8);
    this.manRoot.add(sitting, this.gear);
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
    this.gear.visible = legs === "sit";
    at(this.manRoot, ...pos, 0, turn);
    this.manRoot.scale.set(scale * (1 + hop * 0.5), scale * (1 - hop), scale * (1 + hop * 0.5));
    const up = body.getObjectByName("up")!;
    at(this.neck, 0, up.position.y + ROCCO_HEAD_Y - 0.24, 0.03, 0, look);
    this.neck.scale.setScalar(0.84);
    body.getObjectByName("press")?.position.set(0, -0.035 * press, -0.055 * press);
  }

  kitty({ pos = [0, 0, 0], turn = 0, look = {}, hop = 0, scale = 0.76, hold = "", muffs = false }: Cat) {
    const g = this.show("cat", pos, [0, turn, 0], [scale * (1 + hop * 0.5), scale * (1 - hop), scale * (1 + hop * 0.5)]);
    // The front legs stand on the floor unless she is holding a horn.
    const cat = g.children[0];
    for (const h of ["bike", "truck", "ship"]) {
      const arms = cat.getObjectByName(`${h}PipeArms`);
      if (arms) arms.visible = h === hold;
    }
    cat.getObjectByName("legs")!.visible = !hold;
    const m = cat.getObjectByName("muffs");
    if (m) m.visible = muffs;
    setCat(cat as THREE.Group, look);
  }

  // Rocco in the chair. "tip" rolls the chair onto its side legs, "back" onto its rear edge.
  seat({ face: f, look = 0, arms = "cuffed", pos = [0, STEP, 0], turn = 0, tip = 0, back = 0, chain = 1, lock = 1, hop = 0, press = 0, strain = 0, toes = 0, spin = [0, 0, 0] }: Seat) {
    this.man({ face: f, look, arms, legs: "sit", hop, press });
    const m = this.manRoot;
    m.rotation.set(back + spin[0], turn + spin[1], tip + spin[2]);
    // It turns around the edge that stays on the floor.
    const edge = new THREE.Vector3(tip > 0 ? -0.95 : tip < 0 ? 0.95 : 0, 0, back < 0 ? -0.95 : back > 0 ? 1.4 : 0);
    m.position.set(...pos).add(edge).sub(edge.clone().applyEuler(new THREE.Euler(back, turn, tip)));
    this.chains.forEach((c, i) => showLinks(c, clamp(chain * this.chains.length - i, 0, 1)));
    this.lock.visible = lock > 0;
    this.leash.visible = chain >= 0;
    this.lock.rotation.z = 0.12 * Math.sin(lock * 9);
    const body = this.bodies.get(arms + "sit")!;
    body.getObjectByName("up")!.rotation.x = strain;
    this.neck.position.z = 0.03 + strain * 2.4;
    for (const [i, b] of ["bootL", "bootR"].entries()) body.getObjectByName(b)!.rotation.x = -Math.abs(toes) * (0.5 + 0.5 * Math.sin(toes * 40 + i * 2));
  }

  box(pos: P3, mood: Mood, turn = -0.25, hop = 0, scale = 1) {
    setMood(this.show("detector", pos, [0, turn, 0], [scale, scale * (1 - hop), scale]), mood);
  }

  // Draws one frame and returns the camera.
  update(frame: number): Cam {
    this.clear();
    const i = this.shots.filter((s) => s.at <= frame).length - 1;
    const shot = this.shots[i];
    const n = frame - shot.at;
    return this.aim(shot.run.call(this, n, n / ((this.shots[i + 1]?.at ?? FRAMES) - shot.at), frame));
  }
  clear() {
    for (const g of Object.values(this.things)) g.visible = false;
    this.manRoot.visible = false;
  }
  // Puts the light over the place we look at, and opens the walls the camera stands behind.
  aim(cam: Cam): Cam {
    const t = new THREE.Vector3(...cam.to);
    const [l, target] = this.light.children as [THREE.DirectionalLight, THREE.Object3D];
    t.z = 0;
    target.position.copy(t);
    l.position.copy(t).add(new THREE.Vector3(4.2, 5.2, 7.5));
    const w = this.things.cell;
    w.getObjectByName("wallL")!.visible = cam.from[0] > -5.4;
    w.getObjectByName("wallR")!.visible = cam.from[0] < 5.4;
    w.getObjectByName("wallF")!.visible = cam.from[2] < 9.5;
    return cam;
  }

  // The picture on the front of the video.
  cover(): Cam {
    this.clear();
    this.show("cell");
    this.show("step");
    this.player("ship", 4, 1);
    this.seat({ face: with_(BLAST, { blow: 1.1, bags: 3, eye: 1.36, wilt: 0, lean: -0.1 }), arms: "open", lock: 1 });
    return this.aim(view([-0.4, 2.75, 0], 5.9, 0.1, 0.04, -0.03));
  }

  // ---------- Pieces used by many shots ----------
  blink(f: Face, frame: number): Face {
    return frame % 104 < 4 ? { ...f, lid: [0.96, 0.96] } : f;
  }
  // Noodle on her stool, playing one of the three horns.
  player(horn: "bike" | "truck" | "ship", frame: number, honk = 0, cat: CatLook = {}, off: P3 = [-0.5, 0, 0.2], move: P3 = [0, 0, 0], muffs = false) {
    const shake = honk ? Math.sin(frame * 2.7) * 0.03 : 0;
    const to = (p: P3, m: P3 = [0, 0, 0]): P3 => [p[0] + off[0] + m[0], p[1] + off[1] + m[1], p[2] + off[2] + m[2]];
    this.show("stool", to([SEAT[0], 0, SEAT[2]]));
    const blowing = honk > 0;
    this.kitty({ pos: to(SEAT), hold: horn, muffs, turn: AT_HORN.turn, look: { shadow: false, ...cat, ...AT_HORN.look, blow: blowing ? 0.85 + 0.15 * Math.sin(frame * 2.1) : (cat.blow ?? 0), lid: blowing ? 1 : cat.lid }, hop: 0.006 * Math.sin((frame / 24) * Math.PI) });
    this.show(`${horn}Pipe`, to([shake * 0.3, 0, 0], move));
    if (horn === "bike") this.show("bike", to([-0.84 + shake, 3.32, 0.2], move), [0, -0.42, 0], 1 + honk * 0.1);
    if (horn === "truck") this.show("truck", to([-0.86 + shake, 3.3, 0.2], move), [0, -0.42, 0], 1.12 + honk * 0.12);
    if (horn === "ship") this.show("ship", to([-1.05 + shake * 2, 3.2, -0.1], move), [0, -0.62, 0], 1 + honk * 0.07);
  }
}

export type W = World;
export type Shot = { at: number; run: (this: W, n: number, u: number, frame: number) => Cam };
const HOME_CAT: P3 = [0.72, 0.05, 0.75];
export const breathe = (f: number) => 0.007 * Math.sin((f / 40) * Math.PI);

// The first half minute: he sells the shadow. What follows is in trap.ts.
export const CRIME: Shot[] = ([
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
] as Shot[]);
