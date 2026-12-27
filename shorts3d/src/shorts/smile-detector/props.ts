import * as THREE from "three";
import { noodle } from "../../characters/noodle";
import { INK, inkMesh, part } from "../../toon/ink";
import { P2, P3, at, ball, sweep } from "../../toon/shapes";

const D = { side: THREE.DoubleSide };
const box = (w: number, h: number, d: number, c: string, line = 6) => part(new THREE.BoxGeometry(w, h, d), c, { line });
const lathe = (pts: P2[], seg = 48) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg);

// A flat sign with printed letters. Needs the font to be loaded already.
export const sign = (text: string[], w: number, h: number, { color = "#ffffff", back = INK, border = "", size = 0.6 } = {}) => {
  const c = document.createElement("canvas");
  [c.width, c.height] = [1024, Math.round((1024 * h) / w)];
  const x = c.getContext("2d")!;
  if (back) {
    x.fillStyle = back;
    x.fillRect(0, 0, c.width, c.height);
  }
  if (border) {
    x.strokeStyle = border;
    x.lineWidth = 44;
    x.strokeRect(34, 34, c.width - 68, c.height - 68);
  }
  x.fillStyle = color;
  x.textAlign = "center";
  x.textBaseline = "middle";
  const row = c.height / text.length;
  x.font = `800 ${row * size}px Poppins`;
  text.forEach((t, i) => x.fillText(t, c.width / 2, row * (i + 0.54)));
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: !back }));
};

// ---------- Horns. The open end is at the origin and points to +x. ----------
export const bell = (r: number, len: number, neck: number, color: string, inside: string) => {
  const g = new THREE.Group();
  const f = (t: number) => neck + (r - neck) * t ** 2.6;
  const out: P2[] = Array.from({ length: 26 }, (_, i) => [f(i / 25), -len + (len * i) / 25]);
  const lip = r * 0.07;
  const inn: P2[] = Array.from({ length: 22 }, (_, i) => { const t = 1 - (i / 21) * 0.62; return [Math.max(0.01, f(t) - lip), -len + len * t]; });
  g.add(part(lathe([...out, [r + lip * 0.5, 0.01], [r, lip], ...inn.map(([a, y], i): P2 => [a, i ? y : y + lip * 0.6])]), color, { ...D, hatch: 0.7, shade: 0.5 }));
  const dark = part(new THREE.CircleGeometry(f(0.55) , 40).rotateX(-Math.PI / 2), inside, { line: 0, cast: false, ...D });
  dark.position.y = -len * 0.45;
  g.add(dark);
  const turn = new THREE.Group();
  g.rotation.z = -Math.PI / 2;
  turn.add(g);
  return turn;
};

export const bikeHorn = (whole = true) => {
  const g = new THREE.Group();
  g.add(bell(0.3, 0.62, 0.05, "#ffc21f", "#7a4a00"));
  if (!whole) {
    // Noodle blows this one, so the rubber bulb hangs under it.
    g.add(at(part(ball(0.17, 0.14, 0.14), "#ff2f3f", { hatch: 0.8, shade: 0.5 }), -0.36, -0.24, 0), at(part(ball(0.06, 0.09, 0.06), "#c9d2e6"), -0.36, -0.09, 0));
    return g;
  }
  g.add(part(sweep([[-0.55, 0, 0], [-0.78, 0, 0], [-0.88, -0.13, 0], [-0.78, -0.27, 0], [-0.62, -0.18, 0], [-0.72, -0.02, 0.09], [-0.95, 0.02, 0.05], [-1.06, 0.02, 0]], () => 0.045, { seg: 70, rad: 14 }), "#ffc21f"));
  const bulb = at(part(ball(0.27, 0.2, 0.2), "#ff2f3f", { hatch: 0.8, shade: 0.5 }), -1.28, 0.02, 0);
  bulb.name = "bulb";
  g.add(bulb, at(part(ball(0.06, 0.12, 0.12), "#c9d2e6"), -1.06, 0.02, 0));
  return g;
};

export const truckHorn = () => {
  const g = new THREE.Group();
  for (const [y, l, r] of [[0.27, 1.15, 0.33], [-0.3, 0.85, 0.28]]) {
    g.add(at(bell(r, l, 0.08, "#dfe8fb", "#39415e"), 0, y, 0));
    g.add(at(part(ball(0.17, 0.17, 0.17), "#ff2f3f"), -l - 0.05, y, 0));
  }
  g.add(at(box(0.14, 0.95, 0.2, "#39415e"), -0.66, -0.02, 0));
  return g;
};

export const shipHorn = () => {
  const g = new THREE.Group();
  g.add(bell(1.25, 2.7, 0.3, "#ff6a2b", "#5e1410"));
  for (const [x, r] of [[-1.75, 0.42], [-2.35, 0.36]]) {
    const band = part(new THREE.TorusGeometry(r, 0.08, 14, 50).rotateY(Math.PI / 2), "#fff6e3");
    g.add(at(band, x, 0, 0));
  }
  g.add(at(part(new THREE.CylinderGeometry(0.5, 0.5, 0.8, 40).rotateZ(Math.PI / 2), "#39415e"), -3.0, 0, 0));
  return g;
};

// ---------- The smile detector ----------
export type Mood = "flat" | "smile" | "off";
export const detector = () => {
  const g = new THREE.Group();
  for (const a of [0.5, 2.6, 4.7]) g.add(part(sweep([[0, 1.0, 0], [Math.sin(a) * 0.34, 0.03, Math.cos(a) * 0.34]], () => 0.035, { rad: 10 }), "#39415e", { line: 5 }));
  const h = at(new THREE.Group(), 0, 1.32, 0);
  g.add(h);
  h.add(box(0.95, 0.78, 0.4, "#ff5fa2"));
  h.add(at(box(0.74, 0.5, 0.04, "#10334a", 4), 0, 0.06, 0.21));
  for (const mood of ["flat", "smile"] as const) {
    const c = mood === "smile" ? "#ff4b4b" : "#5dffb0";
    const s = new THREE.Group();
    s.name = mood;
    for (const k of [-1, 1]) s.add(at(inkMesh(ball(0.035, 0.05, 0.005), c), k * 0.12, 0.14, 0.236));
    s.add(inkMesh(sweep(mood === "smile" ? [[-0.2, 0.03, 0.236], [-0.1, -0.075, 0.236], [0.1, -0.075, 0.236], [0.2, 0.03, 0.236]] : [[-0.15, -0.03, 0.236], [0.15, -0.03, 0.236]], () => 0.022, { rad: 8 }), c));
    const lamp = part(new THREE.SphereGeometry(0.17, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), mood === "smile" ? "#ff2f3f" : "#35d95b", { hatch: 0, shade: 0.7 });
    s.add(at(lamp, 0, 0.43, 0));
    if (mood === "smile") for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + (0.84 * i) / 6);
      s.add(inkMesh(sweep([[Math.cos(a) * 0.27, 0.45 + Math.sin(a) * 0.27, 0], [Math.cos(a) * 0.4, 0.45 + Math.sin(a) * 0.4, 0]], () => 0.022, { rad: 8 }), "#ff2f3f"));
    }
    h.add(s);
  }
  h.add(at(box(0.44, 0.07, 0.3, "#39415e", 4), 0, 0.41, 0));
  h.add(at(sign(["SMILE DETECTOR"], 0.8, 0.115, { back: "#ffe03a", color: INK, size: 0.72 }), 0, -0.29, 0.206));
  // One round camera eye on the side.
  h.add(at(part(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 36).rotateZ(Math.PI / 2), "#39415e"), -0.55, 0.05, 0.02));
  h.add(at(part(ball(0.05, 0.12, 0.12), "#8fdcff", { hatch: 0 }), -0.65, 0.05, 0.02));
  return g;
};
export const setMood = (g: THREE.Object3D, mood: Mood) => {
  for (const m of ["flat", "smile"]) g.getObjectByName(m)!.visible = m === mood;
};

// ---------- Things in his head ----------
export const bubble = (w: number, h: number) => {
  const g = new THREE.Group();
  const spots: [number, number, number][] = [[0, 0, 0.62]];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    spots.push([Math.cos(a) * 0.7, Math.sin(a) * 0.66, 0.36 + 0.05 * (i % 3)]);
  }
  const tail: [number, number, number][] = [[-0.85, -1.25, 0.16], [-1.12, -1.55, 0.09]];
  for (const [grow, c, z] of [[0.045, INK, 0], [0, "#ffffff", 0.012]] as const) {
    for (const [x, y, r] of spots) {
      const m = inkMesh(new THREE.CircleGeometry(1, 48), c);
      m.scale.set(r * w + grow, r * h + grow, 1);
      g.add(at(m, x * w, y * h, z));
    }
    for (const [x, y, r] of tail) g.add(at(inkMesh(new THREE.CircleGeometry(r + grow, 40), c), x * w, y * h, z));
  }
  return g;
};

export const soup = () => {
  const g = new THREE.Group();
  g.add(part(lathe([[0.01, -0.42], [0.26, -0.42], [0.28, -0.35], [0.52, -0.16], [0.64, 0.14], [0.68, 0.17], [0.62, 0.19], [0.58, 0.1], [0.01, 0.08]]), "#4d9bff", { ...D, shade: 0.55, hatch: 0.8 }));
  g.add(at(part(new THREE.CylinderGeometry(0.59, 0.57, 0.03, 48), "#ff9d3c", { line: 3, hatch: 0 }), 0, 0.125, 0));
  for (const [x, z] of [[-0.25, 0.2], [0.2, 0.3], [0.1, -0.1]]) g.add(at(part(ball(0.08, 0.04, 0.08), "#35d95b", { line: 3 }), x, 0.15, z));
  // A sad face on the bowl.
  const on = (x: number, y: number): P3 => { const r = y > -0.16 ? 0.52 + ((y + 0.16) / 0.3) * 0.12 : 0.28 + ((y + 0.35) / 0.19) * 0.24; return [x, y, Math.sqrt(Math.max(0, r * r - x * x)) + 0.012]; };
  for (const s of [-1, 1]) {
    g.add(at(inkMesh(ball(0.045, 0.062, 0.02)), ...on(s * 0.18, 0.0)), at(inkMesh(ball(0.016, 0.02, 0.01), "#ffffff"), s * 0.18 + 0.015, 0.025, on(0.18, 0)[2] + 0.018));
    g.add(inkMesh(sweep([on(s * 0.1, 0.1), on(s * 0.25, 0.055)], () => 0.014, { rad: 8 })));
  }
  g.add(inkMesh(sweep([on(-0.11, -0.17), on(-0.05, -0.115), on(0.05, -0.115), on(0.11, -0.17)], () => 0.017, { rad: 8 })));
  const tear = at(part(ball(0.035, 0.055, 0.03), "#a5e4f7", { line: 3, hatch: 0 }), 0.24, -0.1, on(0.24, -0.1)[2] + 0.02);
  tear.name = "tear";
  g.add(tear);
  for (const x of [-0.22, 0.02, 0.26]) g.add(inkMesh(sweep([[x, 0.3, 0], [x + 0.06, 0.42, 0], [x - 0.04, 0.55, 0], [x + 0.03, 0.68, 0]], (t) => 0.018 * (1 - 0.5 * t), { rad: 8 }), "#b9c3dd"));
  return g;
};

export const pizza = () => {
  const g = new THREE.Group();
  g.add(part(new THREE.TorusGeometry(0.78, 0.11, 16, 60).rotateX(Math.PI / 2), "#e39a45"));
  g.add(at(part(new THREE.CylinderGeometry(0.78, 0.78, 0.1, 60), "#ffd84a", { line: 3 }), 0, 0.02, 0));
  for (const [x, z] of [[0, 0.05], [0.42, 0.2], [-0.4, 0.26], [0.1, 0.5], [-0.15, -0.42], [0.42, -0.3], [-0.5, -0.15]]) g.add(at(part(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 30), "#e8304a", { line: 4 }), x, 0.09, z));
  for (const [x, z] of [[0.22, 0.32], [-0.2, 0.1], [0.2, -0.2], [-0.35, -0.42]]) g.add(at(part(ball(0.06, 0.025, 0.035), "#35a34c", { line: 3 }), x, 0.09, z));
  return g;
};

export const cloud = () => {
  const g = new THREE.Group();
  for (const [x, y, r] of [[-0.5, 0, 0.27], [-0.18, 0.17, 0.36], [0.22, 0.12, 0.33], [0.54, -0.02, 0.24], [0.02, -0.08, 0.32]]) g.add(at(part(ball(r, r * 0.9, r * 0.8), "#dfe6f5", { shade: 0.62, hatch: 0.6 }), x, y, 0));
  for (const s of [-1, 1]) {
    g.add(at(inkMesh(ball(0.035, 0.05, 0.02)), s * 0.13, 0.02, 0.29));
    g.add(inkMesh(sweep([[s * 0.06, 0.1, 0.32], [s * 0.2, 0.15, 0.3]], () => 0.016, { rad: 8 })));
  }
  g.add(inkMesh(sweep([[-0.08, -0.08, 0.3], [0, -0.12, 0.31], [0.1, -0.06, 0.3]], () => 0.014, { rad: 8 })));
  return g;
};

export const rain = () => {
  const g = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const d = part(sweep([[0, 0.1, 0], [0, 0, 0], [0, -0.06, 0]], (t) => 0.012 + 0.03 * t, { seg: 14, rad: 10 }), "#58b8ff", { line: 3, hatch: 0, cast: false });
    d.userData = { x: ((i * 0.618) % 1) * 1.1 - 0.55, z: ((i * 0.37) % 1) * 0.6 - 0.3, t: (i * 0.29) % 1 };
    g.add(d);
  }
  return g;
};
export const setRain = (g: THREE.Object3D, time: number, top: number, floor: number) =>
  g.children.forEach((d) => d.position.set(d.userData.x, THREE.MathUtils.lerp(top, floor, (d.userData.t + time * 1.6) % 1), d.userData.z));

export const bear = (glasses = false) => {
  const g = new THREE.Group();
  const o = { hatch: 0.7, shade: 0.62 };
  const fur = "#ffffff";
  g.add(at(part(ball(0.56, 0.62, 0.5), fur, o), 0, 0.6, 0));
  for (const s of [-1, 1]) {
    g.add(at(part(ball(0.2, 0.17, 0.3), fur, o), s * 0.36, 0.17, 0.3, 0, s * 0.3));
    g.add(at(part(ball(0.09, 0.08, 0.03), "#c5cede", { line: 0 }), s * 0.42, 0.18, 0.585, 0, s * 0.3));
    g.add(part(sweep([[s * 0.42, 0.92, 0.1], [s * 0.56, 0.68, 0.24], [s * 0.42, 0.5, 0.42]], () => 0.14), fur, { ...o, push: 0.03 }));
    g.add(at(part(ball(0.14, 0.14, 0.08), fur, o), s * 0.33, 1.72, 0), at(part(ball(0.075, 0.075, 0.04), "#ffb3c7", { line: 0 }), s * 0.33, 1.72, 0.06));
  }
  g.add(at(part(ball(0.47, 0.42, 0.4), fur, o), 0, 1.4, 0.06));
  g.add(at(part(ball(0.2, 0.15, 0.14), "#eef2fb", { ...o, line: 4 }), 0, 1.28, 0.42));
  g.add(at(part(ball(0.08, 0.055, 0.05), INK, { line: 0 }), 0, 1.36, 0.55));
  g.add(inkMesh(sweep([[-0.08, 1.24, 0.55], [0, 1.21, 0.56], [0.08, 1.24, 0.55]], () => 0.013, { rad: 8 })));
  for (const s of [-1, 1]) {
    g.add(at(inkMesh(ball(0.045, 0.058, 0.03)), s * 0.17, 1.47, 0.43), at(inkMesh(ball(0.015), "#ffffff"), s * 0.17 + 0.015, 1.495, 0.46));
    if (glasses) g.add(at(part(new THREE.TorusGeometry(0.125, 0.024, 12, 40), "#e8304a", { line: 3, hatch: 0 }), s * 0.17, 1.47, 0.49));
  }
  if (glasses) {
    g.add(part(sweep([[-0.05, 1.49, 0.5], [0.05, 1.49, 0.5]], () => 0.02, { rad: 8 }), "#e8304a", { line: 3 }));
    // Clipboard.
    const c = at(new THREE.Group(), 0.12, 0.62, 0.62, -0.2, 0, 0.08);
    c.add(box(0.52, 0.66, 0.05, "#e39a45"), at(box(0.42, 0.52, 0.02, "#ffffff", 3), 0, -0.02, 0.035), at(box(0.2, 0.07, 0.05, "#8b95ad", 3), 0, 0.29, 0.05));
    for (const y of [0.14, 0.05, -0.04]) c.add(at(inkMesh(new THREE.PlaneGeometry(0.3, 0.018), "#8b95ad"), 0, y, 0.05));
    c.add(at(sign(["IT WORKS"], 0.36, 0.09, { back: "#ffffff", color: "#e8304a", size: 0.72 }), 0, -0.17, 0.052));
    g.add(c);
  }
  return g;
};

// The stolen shadow: Noodle's own outline, pressed flat, with two little eyes once it is loose.
export const catShadow = () => {
  const g = new THREE.Group();
  const body = noodle();
  const dark = new THREE.MeshBasicMaterial({ color: "#2b3a78", side: THREE.DoubleSide });
  body.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (o.material instanceof THREE.ShaderMaterial) o.visible = false;
    else o.material = dark;
    o.castShadow = o.receiveShadow = false;
  });
  body.scale.z = 0.012;
  g.add(body);
  const eyes = new THREE.Group();
  eyes.name = "eyes";
  for (const s of [-1, 1]) eyes.add(at(inkMesh(ball(0.085, 0.11, 0.004), "#ffffff"), s * 0.2, 1.24, 0.03), at(inkMesh(ball(0.035, 0.05, 0.004), "#2b3a78"), s * 0.2, 1.24, 0.036));
  g.add(eyes);
  return g;
};

export const fishPicture = () => {
  const g = new THREE.Group();
  g.add(box(1.0, 0.76, 0.06, "#fff6e3", 5), at(box(0.82, 0.58, 0.03, "#ff8fb0", 3), 0, 0, 0.03));
  g.add(at(part(ball(0.2, 0.13, 0.02), "#ffe03a", { line: 4, cast: false }), -0.05, 0, 0.06));
  const tail = new THREE.Shape([new THREE.Vector2(0.1, 0), new THREE.Vector2(0.28, 0.13), new THREE.Vector2(0.28, -0.13)]);
  g.add(at(part(new THREE.ShapeGeometry(tail), "#ffe03a", { line: 4, cast: false, ...D }), 0, 0, 0.055), at(inkMesh(ball(0.02, 0.02, 0.01)), -0.15, 0.03, 0.085));
  return g;
};
