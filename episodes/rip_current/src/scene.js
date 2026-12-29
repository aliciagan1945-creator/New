import * as THREE from "three";
import { drawInk } from "./puppet.ts";
import { makeEnv, skyDome, sea, seaH } from "./ocean.js";
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const W = 1080, H = 1920, T = 1.4;
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setSize(W, H); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.70; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(), U = makeEnv({ t: T, hor: "#4a5f6a", zen: "#0e1822", glow: "#d0702c", glowK: .75, fog: .006 });
sc.add(skyDome(U)); sc.add(sea(U, -40, 40, -3, 48, 420, 420)); { const far = sea(U, -260, -40, -3, 48, 200, 60), f2 = sea(U, 40, 260, -3, 48, 200, 60); sc.add(far, f2); }
sc.fog = new THREE.FogExp2("#4a5558", 0.009);
sc.add(new THREE.HemisphereLight("#a4bccb", "#4a3a2c", 1.5));
const sun = new THREE.DirectionalLight("#ff9a50", 2.6); sun.position.set(-22, 16, -60); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 40, bottom: -40, near: 1, far: 160 }); sun.shadow.mapSize.set(2048, 2048); sc.add(sun);
const fill = new THREE.DirectionalLight("#a9c2d2", 1.3); fill.position.set(10, 20, 40); sc.add(fill);
const tex = (w, h, f, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const speck = (c, w, h, base, n, a) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${rnd() < .5 ? "20,12,6" : "255,240,210"},${rnd() * a})`; const s = 1 + rnd() * 5; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, s * 1.8, s * .7, rnd() * .4, 0, 7); c.fill(); } };
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o });
const wood = (base) => tex(256, 256, (c, w, h) => { speck(c, w, h, base, 900, .14); c.fillStyle = "rgba(20,10,5,.55)"; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 3); });
const box = (p, x, y, z, w, h, d, m, rz = 0, rx = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.set(rx, 0, rz); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
// ---- sand and dunes
const gy = (x, z) => { const d = -z; return .045 * d + (d > 20 ? (1 - Math.exp(-(d - 20) / 5)) * (2.0 + .7 * Math.sin(x * .3) + .4 * Math.sin(x * .83 + 1)) : 0) + .03 * Math.sin(x * .9 + z * 1.1) * (d < 18 ? 1 : 0); };
{ const g = new THREE.PlaneGeometry(240, 64, 480, 128); g.rotateX(-Math.PI / 2); g.translate(0, 0, -30); const a = g.attributes.position, col = []; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, gy(x, z)); const wet = Math.min(1, Math.max(.32, (-z - 1.5) / 7)); col.push(wet, wet, wet); } g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex(512, 512, (c, w, h) => speck(c, w, h, "#a68a62", 5000, .16), [40, 11]), vertexColors: true, roughness: .8 })); m.receiveShadow = true; sc.add(m); }
{ const g = new THREE.ConeGeometry(.06, 1, 3), m = new THREE.InstancedMesh(g, M("#5a5a34"), 2600), o = new THREE.Object3D(); for (let i = 0; i < 2600; i++) { const x = (rnd() - .5) * 110, z = -21 - rnd() * 7; o.position.set(x, gy(x, z) + .3, z); o.rotation.set((rnd() - .5) * .5, 0, .35 + (rnd() - .5) * .5); o.scale.set(1, .6 + rnd() * .9, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } sc.add(m); }
// ---- lifeguard tower
{ const t = new THREE.Group(); t.position.set(7.5, gy(7.5, -9), -9); t.scale.setScalar(1.25); const w = M("#fff", { map: wood("#c9d0c8") }), leg = M("#6b5540"), rf = M("#9c3b26", { map: wood("#a8452e") });
  for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) box(t, x, 1.1, z, .16, 2.4, .16, leg); box(t, 0, 1.2, 1, 3.2, .1, .1, leg, .6); box(t, 0, 2.3, .3, 3.4, .16, 3.4, leg); box(t, 0, 3.3, -.2, 2.5, 1.9, 2, w); box(t, 0, 4.4, 0, 3.3, .16, 3.1, rf, 0, .12);
  box(t, 0, 3.5, .82, 1.7, .9, .06, M("#ffb765", { emissive: "#ff9a3c", emissiveIntensity: 1.3 })); box(t, 0, 3.5, .87, .07, .9, .06, leg); for (const x of [-1.6, 0, 1.6]) box(t, x, 2.75, 1.95, .08, .9, .08, leg); box(t, 0, 3.15, 1.95, 3.3, .08, .08, leg);
  box(t, 0, 1.1, 2.9, 1, .1, 3.2, leg, 0, .72); box(t, 1.7, 4.6, 1.7, .08, 3.6, .08, leg); sc.add(t);
  // two red flags = water closed
  const fl = (x, y, z, s) => { const g = new THREE.PlaneGeometry(1.7 * s, 1 * s, 16, 6); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, .18 * s * Math.sin(a.getX(i) * 4 / s)); g.translate(.85 * s, 0, 0); g.computeVertexNormals(); const m = new THREE.Mesh(g, M("#d02a1c", { side: 2, emissive: "#a01208", emissiveIntensity: .7 })); m.position.set(x, y, z); sc.add(m); };
  const bx = 7.5 + 1.7 * 1.25, by = gy(7.5, -9), bz = -9 + 1.7 * 1.25; fl(bx, by + 7.4, bz, 1.15); fl(bx, by + 6.0, bz, 1.15); }
// ---- umbrellas, houses, pier
[["#b0593a", -7, -6], ["#4d6f74", -11, -9], ["#a88f52", 13.5, -8], ["#7a4a5a", -3.2, -11]].forEach(([c, x, z], i) => { const g = new THREE.Group(); box(g, 0, 1, 0, .08, 2.4, .08, M("#6b5540")); const k = new THREE.Mesh(new THREE.ConeGeometry(1.5, .75, 8), M(c, { flatShading: true })); k.position.y = 2.3; k.castShadow = true; g.add(k); g.position.set(x, gy(x, z), z); g.rotation.z = i % 2 ? .16 : -.12; sc.add(g); });
const lit = M("#ffc27a", { emissive: "#ffa24a", emissiveIntensity: 1.6 }), dark = M("#20262b");
for (let i = 0; i < 11; i++) { const x = -52 + i * 10.2 + rnd() * 2, z = -44 - rnd() * 6, h = 4.5 + rnd() * 3, w = 6 + rnd() * 1.8, g = new THREE.Group(); g.position.set(x, 3.4, z); const col = ["#6f7f82", "#8b7a66", "#586a74", "#7d6a62"][i % 4]; box(g, 0, h / 2, 0, w, h, 5, M(col, { map: wood("#d8d2c4") })); const r = new THREE.Mesh(new THREE.ConeGeometry(w * .82, 2.4, 4), M("#33302f")); r.rotation.y = Math.PI / 4; r.position.y = h + 1.2; g.add(r); box(g, 0, h * .5, 3, w + .6, .16, 1.6, M("#a89a84")); for (let k = 0; k < 3; k++) for (const y of [.26, .72]) box(g, -w * .3 + k * w * .3, h * y, 2.55, .95, 1.15, .1, rnd() < .55 ? lit : dark); sc.add(g); }
{ const pm = M("#4a3a2c"); for (let z = -14; z < 26; z += 3) for (const x of [-23.6, -20.4]) box(sc, x, 1.4, z, .4, 5.6, .4, pm); box(sc, -22, 4.2, 5, 4, .3, 42, M("#fff", { map: wood("#6a543e") })); for (const x of [-24, -20]) box(sc, x, 5.1, 5, .1, .1, 42, pm); for (let z = -12; z < 26; z += 6) { box(sc, -20, 5.7, z, .1, 2.8, .1, pm); const b = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffd9a0" })); b.position.set(-20, 7.2, z); sc.add(b); } }
// ---- characters
const cam = new THREE.PerspectiveCamera(54, W / H, .1, 900);
const PW = 640, PH = 1040, PAD = 260;
function person(look, pose, x, y, z, h, tilt = 0, pitch = 0) { const q = h > 3 ? 2 : 1, c = document.createElement("canvas"); c.width = (PW + PAD * 2) * q; c.height = PH * q; const k = c.getContext("2d"); k.scale(q, q); k.translate(PAD, 0); drawInk(k, PW, PH, look, { t: 10, ...pose }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.premultiplyAlpha = false;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * (PW + PAD * 2) / PH, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3, toneMapped: false, fog: false })); m.position.set(x, y, z); m.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z); m.rotateX(-pitch); m.rotateZ(tilt); sc.add(m); return m; }
cam.position.set(1.0, 10.2, 38.5); cam.lookAt(.6, .6, 17); cam.updateMatrixWorld();
const HX = .5, HZ = 28.6, HH = 6.6; // bigger than life so he reads on a phone
const wl = seaH(HX, HZ, T);
export const hero = { style: "ink", skin: "white", body: "#d9622b", outfit: "swim", shirt: "#f1e6cf", belt: "#1f3350", hair: "short", hairColor: "#33211a" };
person(hero, { mood: "shock", arms: "up", armR: [.33, .86], armL: [-.34, .56], lookX: .2 }, HX, wl - HH * .35, HZ - .7, HH, -.10, .36);
// people on the sand, far away: a lifeguard pointing and two grey bystanders
const by = { style: "ink", skin: "white", body: "#5d6468", outfit: "none", hair: "short", hairColor: "#2a2422" };
person({ ...by, body: "#b8322a", hair: "none", hatType: "ranger", hat: "#cfae6a", belt: "#f1e6cf" }, { mood: "shock", arms: "point" }, 3.4, gy(3.4, -3.5), -3.5, 2.7);
person(by, { mood: "shock", arms: "head" }, -2.2, gy(-2.2, -4.5), -4.5, 2.4); person({ ...by, body: "#76695f", hair: "bob" }, { mood: "worry", arms: "chest" }, -4.0, gy(-4, -5), -5, 2.3);
// ---- splash: painted foam collar and droplets around him
const splash = tex(1200, 600, (c, w, h) => { const cy = h * .55; const pf = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.6, `rgba(${col},${a * .75})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const bl = (x, y, s, col, a) => { c.fillStyle = `rgba(${col},${a})`; c.beginPath(); c.ellipse(x, y, s * 1.9, s * .62, (rnd() - .5) * .3, 0, 7); c.fill(); };
  for (let i = 0; i < 2600; i++) { const a = rnd() * 6.283, r = .15 + Math.pow(rnd(), .7) * .85, wob = 1 + .16 * Math.sin(a * 5 + 1) + .09 * Math.sin(a * 11), x = w / 2 + Math.cos(a) * w * .40 * r * wob, y = cy + Math.sin(a) * h * .30 * r * wob; bl(x, y, 2 + rnd() * 13 * (1.2 - r), rnd() < .32 ? "86,118,126" : "208,220,217", (1.05 - r) * (.35 + rnd() * .65)); }
  for (let i = 0; i < 340; i++) { const u = (rnd() - .5) * 2, x = w / 2 + u * w * .19, y = cy - 6 + (rnd() - .35) * h * .13 * (1.2 - u * u); bl(x, y, 6 + rnd() * 13, rnd() < .28 ? "128,158,164" : "232,240,237", .6 + rnd() * .4); } });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.9), new THREE.MeshBasicMaterial({ map: splash, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); m.position.set(HX, wl + 1.36, HZ + .1); m.rotation.x = -.95; m.renderOrder = 5; sc.add(m); }
const drops = tex(1024, 1024, (c, w, h) => { for (let i = 0; i < 150; i++) { const sd = rnd() < .5 ? -1 : 1, u = Math.pow(rnd(), .8), a = .25 + rnd() * 1.0, x = w / 2 + sd * (130 + Math.cos(a) * u * 360), y = h * .93 - Math.sin(a) * u * 560 + u * u * 90, s = (1 - u * .6) * (4 + rnd() * 15); c.save(); c.translate(x, y); c.rotate(sd * (.9 - u)); c.fillStyle = "#e6eeea"; c.strokeStyle = "rgba(43,26,26,.85)"; c.lineWidth = s > 9 ? 3.4 : 0; c.beginPath(); c.ellipse(0, 0, s * .7, s * 1.25, 0, 0, 7); c.fill(); if (s > 9) c.stroke(); c.fillStyle = "rgba(110,150,160,.55)"; c.beginPath(); c.ellipse(s * .18, s * .35, s * .32, s * .6, 0, 0, 7); c.fill(); c.restore(); } });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4).translate(0, 2.5, 0), new THREE.MeshBasicMaterial({ map: drops, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); m.position.set(HX, wl + .72, HZ + .1); m.renderOrder = 6; sc.add(m); }
gl.render(sc, cam);
// ---- finish: soft glow, vignette, grain (kept off the white head)
const out = document.createElement("canvas"); out.width = W; out.height = H; const c = out.getContext("2d"); c.drawImage(gl.domElement, 0, 0);
const v = c.createRadialGradient(W / 2, H * .60, H * .30, W / 2, H * .58, H * .74); v.addColorStop(0, "rgba(4,8,14,0)"); v.addColorStop(1, "rgba(4,8,14,.72)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
const id = c.getImageData(0, 0, W, H), d = id.data; let sum = 0, dk = 0; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * 9; d[i] += n; d[i + 1] += n; d[i + 2] += n; const l = (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; sum += l; if (l < .15) dk++; } c.putImageData(id, 0, 0);
document.body.style.margin = 0; document.body.appendChild(out); window.stats = { mean: sum / (W * H), dark: dk / (W * H) }; window.png = out.toDataURL("image/png"); window.done = true;
