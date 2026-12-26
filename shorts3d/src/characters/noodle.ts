import * as THREE from "three";
import { inkMesh, part } from "../toon/ink";
import { P2, P3, Surf, at, ball, prof, sweep } from "../toon/shapes";

// Noodle, a chubby orange kitten with a fish-shaped tag. Original design.
export const NOODLE = { fur: "#ff9d3c", stripe: "#e0701c", light: "#fff6e8", pink: "#ff9fb0", nose: "#ff7f95", iris: "#5fdc8a", collar: "#e8304a", tag: "#ffe03a" };

const head = new Surf(0.4, prof([[-0.4, 0.46], [-0.12, 0.6], [0.4, 0.42]]), prof([[-0.4, 0.42], [0.4, 0.38]]), prof([[-0.4, 0.05], [0.4, 0]]), 2.1, 2.3);
const body = new Surf(0.48, prof([[-0.48, 0.42], [-0.15, 0.4], [0.48, 0.24]]), prof([[-0.48, 0.38], [-0.15, 0.36], [0.48, 0.24]]), () => 0, 2, 2.5);

export const noodle = () => {
  const g = new THREE.Group();
  const soft = { hatch: 0.8, shade: 0.55 };
  const flat = { ...soft, line: 0, cast: false, side: THREE.DoubleSide } as const;

  // Tail up in a happy question mark, with stripes and a white tip.
  const tail = new THREE.CatmullRomCurve3(([[0.05, 0.16, -0.3], [0.4, 0.13, -0.45], [0.68, 0.36, -0.46], [0.66, 0.72, -0.44], [0.78, 1.0, -0.42], [0.98, 0.98, -0.4]] as P3[]).map((p) => new THREE.Vector3(...p)));
  const piece = (a: number, b: number) => Array.from({ length: 24 }, (_, i) => tail.getPointAt(a + ((b - a) * i) / 23));
  g.add(part(sweep(piece(0, 0.95), () => 0.088, { seg: 80, rad: 24 }), NOODLE.fur, soft));
  for (const a of [0.3, 0.44, 0.58, 0.72]) g.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(piece(a, a + 0.06)), 14, 0.091, 24), NOODLE.stripe, flat));
  g.add(part(sweep(piece(0.85, 1), () => 0.093, { seg: 40, rad: 24 }), NOODLE.light, soft));

  const b = new THREE.Group();
  b.position.y = 0.5;
  g.add(b);
  b.add(part(body.geometry(), NOODLE.fur, soft));
  b.add(part(body.disc(0, 0.1, 0.2, 0.27, 0.006), NOODLE.light, flat));
  for (const y of [0.16, 0.0, -0.16])
    for (const s of [-1, 1]) b.add(part(sweep([1.35, 1.7, 2.1, 2.5].map((a) => body.at(s * a, y, -0.012)), (t) => 0.034 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.8)), { rad: 10 }), NOODLE.stripe, flat));
  const legs = new THREE.Group();
  legs.name = "legs";
  g.add(legs);
  for (const s of [-1, 1]) {
    // Sitting: round back legs, straight front legs, white socks.
    g.add(at(part(ball(0.19, 0.23, 0.27), NOODLE.fur, soft), s * 0.31, 0.24, 0.04, 0, s * 0.2));
    g.add(at(part(ball(0.11, 0.075, 0.17), NOODLE.light, soft), s * 0.36, 0.075, 0.27, 0, s * 0.35));
    legs.add(part(sweep([[s * 0.15, 0.66, 0.2], [s * 0.145, 0.4, 0.34], [s * 0.125, 0.1, 0.38]], () => 0.088), NOODLE.fur, soft));
    legs.add(at(part(ball(0.112, 0.088, 0.14), NOODLE.light, soft), s * 0.125, 0.088, 0.43));
    for (const k of [-1, 1]) legs.add(inkMesh(sweep([[s * 0.125 + k * 0.035, 0.12, 0.553], [s * 0.125 + k * 0.037, 0.065, 0.562]], () => 0.008, { rad: 6 })));
  }

  // Collar and fish tag.
  g.add(part(sweep(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return new THREE.Vector3(Math.sin(a) * 0.3, 0.86 - 0.04 * Math.cos(a), 0.02 + Math.cos(a) * 0.29); }), () => 0.055, { closed: true, seg: 80 }), NOODLE.collar));
  const fish = new THREE.Shape();
  fish.moveTo(-0.13, 0);
  fish.quadraticCurveTo(-0.04, 0.12, 0.07, 0.022);
  fish.lineTo(0.15, 0.085);
  fish.quadraticCurveTo(0.12, 0, 0.15, -0.085);
  fish.lineTo(0.07, -0.022);
  fish.quadraticCurveTo(-0.04, -0.12, -0.13, 0);
  const tag = at(new THREE.Group(), 0, 0.695, 0.37, -0.1, 0, 0.06);
  tag.add(part(new THREE.ExtrudeGeometry(fish, { depth: 0.035, bevelEnabled: false, curveSegments: 16 }), NOODLE.tag, { ...soft, line: 5 }));
  tag.add(at(inkMesh(ball(0.013, 0.013, 0.006)), -0.075, 0.015, 0.04));
  tag.add(inkMesh(sweep([[-0.035, 0.045, 0.04], [-0.02, 0, 0.04], [-0.035, -0.045, 0.04]], () => 0.007, { rad: 6 })));
  tag.add(at(part(new THREE.TorusGeometry(0.03, 0.011, 10, 24), NOODLE.tag, { line: 3 }), 0, 0.085, 0.018));
  g.add(tag);

  const h = new THREE.Group();
  h.name = "head";
  at(h, 0, 1.2, 0.05, 0.02, 0, 0.09);
  g.add(h);
  for (const s of [-1, 1]) {
    // Pointed ears.
    const ear = new THREE.Group();
    ear.add(part(sweep([[s * 0.27, 0.14, 0], [s * 0.37, 0.36, 0], [s * 0.45, 0.6, 0]], (t) => 0.21 * (1 - t) ** 0.85 + 0.022, { rad: 26, seg: 50 }), NOODLE.fur, soft));
    ear.add(part(sweep([[s * 0.32, 0.26, 0.12], [s * 0.375, 0.38, 0.13], [s * 0.425, 0.5, 0.08]], (t) => 0.09 * (1 - t) + 0.012, { rad: 20 }), NOODLE.pink, { ...soft, line: 0, cast: false }));
    ear.scale.z = 0.7;
    h.add(ear);
    // Fluffy cheeks.
    for (const [y, l] of [[-0.1, 0.68], [-0.2, 0.61]]) h.add(part(sweep([[s * 0.42, y + 0.03, 0.08], [s * 0.55, y, 0.07], [s * l, y - 0.05, 0.06]], (t) => 0.1 * (1 - t) + 0.008, { rad: 18 }), NOODLE.fur, soft));
  }
  h.add(part(head.geometry(), NOODLE.fur, soft));
  const paint = (geo: THREE.BufferGeometry, c: string) => h.add(part(geo, c, flat));
  // Forehead and cheek stripes.
  const wedge = (x: number, w: number, y0: number, y1: number) => paint(head.patchY(y0, y1, (y) => x * (1 - 0.25 * (y - y0)) - (w * (y - y0)) / (y1 - y0), (y) => x * (1 - 0.25 * (y - y0)) + (w * (y - y0)) / (y1 - y0), 0.006), NOODLE.stripe);
  wedge(0, 0.045, 0.16, 0.37);
  for (const s of [-1, 1]) {
    wedge(s * 0.12, 0.036, 0.23, 0.36);
    for (const y of [0.03, -0.06]) paint(head.patch(Math.min(s * 0.43, s * 0.56), Math.max(s * 0.43, s * 0.56), (x) => y - 0.028 * ((Math.abs(x) - 0.43) / 0.13), (x) => y + 0.028 * ((Math.abs(x) - 0.43) / 0.13), 0.006), NOODLE.stripe);
  }
  paint(head.disc(0, -0.19, 0.2, 0.14, 0.006), NOODLE.light);
  for (const s of [-1, 1]) {
    paint(head.disc(s * 0.37, -0.135, 0.065, 0.042, 0.009), NOODLE.pink);
    // Huge green eyes with wide, begging pupils.
    const p = head.front(s * 0.225, 0.04);
    const e = at(new THREE.Group(), p.x, p.y, p.z - 0.005, -0.03, s * 0.32, s * 0.08);
    e.add(part(ball(0.135, 0.145, 0.05), NOODLE.iris, { hatch: 0, cast: false, shade: 0.75, line: 5, push: 0.02 }));
    const look = new THREE.Group();
    look.name = "look";
    e.add(look);
    look.add(at(inkMesh(ball(0.09, 0.115, 0.045)), s * -0.01, 0.002, 0.018));
    const shine = at(inkMesh(ball(0.042, 0.048, 0.014), "#ffffff"), 0.03, 0.052, 0.058);
    shine.name = "shine";
    look.add(shine);
    look.add(at(inkMesh(ball(0.02), "#ffffff"), -0.042, -0.045, 0.05));
    // Eyelid, hidden until it is used (see setCat).
    const lid = new THREE.Group();
    lid.name = "lid";
    lid.visible = false;
    lid.scale.set(0.146, 0.156, 0.1);
    lid.add(part(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), NOODLE.fur, { cast: false, receive: false, hatch: 0, line: 3, side: THREE.DoubleSide }));
    lid.add(inkMesh(new THREE.TorusGeometry(1.01, 0.07, 8, 40, Math.PI).rotateX(Math.PI / 2)));
    e.add(lid);
    // The happy closed eye.
    const shut = new THREE.Group();
    shut.name = "shut";
    shut.visible = false;
    const cover = part(new THREE.SphereGeometry(1, 40, 24), NOODLE.fur, { cast: false, receive: false, hatch: 0, line: 0 });
    cover.scale.set(0.15, 0.16, 0.088);
    shut.add(cover, inkMesh(sweep([[-0.11, -0.045, 0.075], [-0.045, 0.035, 0.1], [0.045, 0.035, 0.1], [0.11, -0.045, 0.075]], () => 0.017, { rad: 10 })));
    e.add(shut);
    h.add(e);
    // Whiskers, brows and smile.
    for (const [y, dy] of [[-0.13, 0.05], [-0.175, 0.0], [-0.22, -0.055]] as P2[]) {
      const a = head.front(s * 0.3, y, 0.005);
      h.add(inkMesh(sweep([a, [s * 0.52, y + dy * 0.6, a.z - 0.02], [s * 0.76, y + dy * 1.6 - 0.01, a.z - 0.09]], (t) => 0.0095 * (1 - 0.6 * t), { rad: 8 })));
    }
    h.add(inkMesh(head.line([[0, -0.172], [s * 0.04, -0.212], [s * 0.1, -0.185]], 0.013, 0.012)));
  }
  // One tiny tooth, and a pink nose.
  paint(head.patchY(-0.242, -0.2, (y) => 0.047 - 0.022 * ((y + 0.242) / 0.042), (y) => 0.047 + 0.022 * ((y + 0.242) / 0.042), 0.014), "#ffffff");
  h.add(inkMesh(head.line([[0.024, -0.2], [0.047, -0.246], [0.07, -0.2]], 0.0065, 0.016, false)));
  const z = head.front(0, -0.12).z;
  h.add(inkMesh(head.line([[0, -0.13], [0, -0.175]], 0.009, 0.01, false)));
  h.add(at(part(ball(0.052, 0.036, 0.036), NOODLE.nose, { line: 4, hatch: 0, cast: false, push: 0.04 }), 0, -0.115, z + 0.012));
  h.add(at(inkMesh(ball(0.014, 0.009, 0.007), "#ffffff"), 0.015, -0.1, z + 0.046));
  // Puffed cheeks for blowing a horn, hidden until they are used (see setCat).
  for (const s of [-1, 1]) {
    const puff = at(new THREE.Group(), s * 0.17, -0.215, z - 0.05);
    puff.name = "puff";
    puff.visible = false;
    puff.add(part(ball(0.19, 0.155, 0.15), NOODLE.light, { ...soft, cast: false, line: 5 }), at(part(ball(0.075, 0.05, 0.02), NOODLE.pink, { line: 0, hatch: 0, cast: false }), s * 0.06, 0.02, 0.137, 0, s * 0.35));
    h.add(puff);
  }
  return g;
};

// Two arms that reach out and hold something. Each grip is a point next to the cat; use it with the front legs hidden.
export const catArms = (grips: [P3, P3], paw = 1) => {
  const g = new THREE.Group();
  const soft = { hatch: 0.8, shade: 0.55 };
  grips.forEach((to, i) => {
    const s = i ? 1 : -1;
    const from: P3 = [s * 0.2, 0.7, 0.17];
    const elbow: P3 = [(from[0] + to[0]) / 2 + s * 0.13, (from[1] + to[1]) / 2 - 0.13, (from[2] + to[2]) / 2 + 0.08];
    g.add(part(sweep([from, elbow, to], () => 0.09, { rad: 26 }), NOODLE.fur, soft));
    const hand = at(new THREE.Group(), ...to, 0, 0, s * -0.25);
    hand.scale.setScalar(paw);
    hand.add(part(ball(0.15, 0.125, 0.14), NOODLE.light, soft));
    for (const k of [-1, 1]) hand.add(inkMesh(sweep([[k * 0.045, 0.06, 0.128], [k * 0.05, 0, 0.142], [k * 0.045, -0.05, 0.132]], () => 0.009, { rad: 6 })));
    g.add(hand);
  });
  return g;
};

export type CatLook = { yaw?: number; pitch?: number; roll?: number; gaze?: P2; lid?: number; blow?: number; shadow?: boolean };

// Turns the head, moves the eyes and closes the lids of a cat made by noodle().
export const setCat = (cat: THREE.Group, { yaw = 0, pitch = 0.02, roll = 0.09, gaze = [0, 0], lid = 0, blow = 0, shadow = true }: CatLook) => {
  cat.getObjectByName("head")!.rotation.set(pitch, yaw, roll, "YXZ");
  cat.traverse((o) => {
    if (o.name === "look") o.position.set(gaze[0] * 0.035, (lid > 0.25 ? Math.min(gaze[1], 0) : gaze[1]) * 0.03, 0);
    if (o.name === "lid") {
      o.visible = lid > 0.02 && lid <= 0.85;
      o.rotation.x = THREE.MathUtils.degToRad(-78 + 156 * lid);
    }
    if (o.name === "shine") o.visible = lid < 0.25; // it sits where the lid comes down
    if (o.name === "puff") {
      o.visible = blow > 0.05;
      o.scale.setScalar(Math.max(0.01, 0.45 + 0.75 * blow));
    }
    if (o.name === "shut") o.visible = lid > 0.85;
    if (o instanceof THREE.Mesh) {
      o.userData.cast ??= o.castShadow;
      o.castShadow = shadow && o.userData.cast;
    }
  });
};
