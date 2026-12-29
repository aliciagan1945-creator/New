// 2D stick-figure puppet v3: thick bean body, thin sticks, shading, physics-driven transforms, nervous acting.
export type Look = {
  skin: string; body: string; outfit?: "suit" | "leather" | "blazer" | "hoodie" | "shirt" | "polo" | "dress" | "uniform"; bag?: string; watch?: string; tie?: string; shirt?: string;
  hair?: "none" | "short" | "bob" | "swept" | "grey" | "tuft" | "bun" | "long"; hairColor?: string; glasses?: boolean; badge?: string; hat?: string; shoe?: string;
  /* ink style (reference look): white round head, bean body, thin limbs */ style?: "ink"; hatType?: "beanie" | "tophat" | "bowler" | "ranger" | "cap" | "guard" | "none"; shades?: boolean; belt?: string; strap?: string; headK?: number; bodyW?: number; mustache?: boolean; bodyLen?: number; stripes?: string; buttons?: string; flower?: string;
};
export type Arms = "down" | "up" | "hold" | "point" | "head" | "chest" | "box" | "shrug";
export type Pose = {
  t: number; walk?: number /* phase radians */; speed?: number /* 0..1 stride amplitude */; mood?: "grin" | "smile" | "shock" | "deadpan" | "worry" | "angry" | "laugh" | "gulp" | "talk";
  arms?: Arms; armK?: number; armR?: [number, number]; armL?: [number, number]; armRK?: number; armLK?: number; /* IK hand targets in puppet-height units: x from body centre (screen right +), y from feet up */ nerv?: number; sweat?: number; squash?: number; tilt?: number; lookX?: number; flip?: boolean; hunch?: number; air?: number;
};
export const INK = "#2a1718"; // warm dark-brown ink (reference: ~#2d1a1c)
// line weights: outer outline + limbs (LW) are thick like the reference; inner detail lines (LWI) stay lighter
export const LW = 1.7, LWI = 1.25;
const sh = (c: CanvasRenderingContext2D, color: string, f: () => void) => { c.save(); f(); c.restore(); };
export function drawPuppet(c: CanvasRenderingContext2D, W: number, H: number, look: Look, p: Pose) {
  if (look.style === "ink") return drawInk(c, W, H, look, p);
  c.clearRect(0, 0, W, H); c.save();
  const S = W / 400, cx = W / 2, feetY = H * 0.983, nerv = p.nerv ?? 0;
  const sq = p.squash ?? 0, tilt = p.tilt ?? 0;
  if (p.flip) { c.translate(W, 0); c.scale(-1, 1); }
  // shiver: whole-body jitter
  const jx = nerv > 0.5 ? Math.sin(p.t * 2.9) * 1.6 * S * (nerv - 0.5) * 2 : 0, jy = 0;
  c.translate(cx + jx, feetY + jy); c.rotate(tilt); c.scale(1 - sq * 0.55, 1 + sq); c.translate(-cx, -feetY);
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
  const w = p.walk, amp = p.speed ?? 0, moving = w !== undefined && amp > 0;
  const breath = Math.sin(p.t * 0.12) * 0.012, hunch = p.hunch ?? 0;
  const bodyTopBase = H * 0.47, bodyH = H * 0.27 * (1 + breath), bodyW = W * 0.48;
  const bob = moving ? Math.abs(Math.sin(w!)) * 9 * S * amp : 0;
  const bodyTop = bodyTopBase - bob + hunch * 8 * S;
  const shoe = look.shoe ?? INK;
  // legs
  for (const s of [-1, 1]) {
    const ph = moving ? Math.sin(w! + (s > 0 ? Math.PI : 0)) : 0, lift = moving ? Math.max(0, Math.cos(w! + (s > 0 ? Math.PI : 0))) : 0;
    const sw = moving ? ph * 44 * S * amp : s * 12 * S + (p.air ? s * 14 * S : 0);
    const x0 = cx + s * 24 * S, y0 = bodyTop + bodyH - 8 * S, fy = feetY - 12 * S - (moving ? lift * 14 * S * amp : 0) - (p.air ?? 0) * 18 * S;
    c.lineWidth = 10 * S * LW; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + sw * 0.2, (y0 + fy) / 2, x0 + sw, fy); c.stroke(); burn(c, L, p);
    c.fillStyle = shoe; c.lineWidth = 5 * S * LWI; c.beginPath(); c.ellipse(x0 + sw + 10 * S, fy + 6 * S, 21 * S, 10 * S, 0, 0, 7); c.fill(); c.stroke();
  }
  // arms
  const mode = p.arms ?? "down", ak = p.armK ?? 1;
  const hr = W * 0.275;
  const hyBase = bodyTop - hr * 0.5, hxBase = cx + hunch * 14 * S;
  for (const s of [-1, 1]) {
    const swing = moving ? Math.sin(w! + (s > 0 ? 0 : Math.PI)) * 30 * S * amp : 0;
    const sx = cx + s * bodyW * 0.46, sy = bodyTop + bodyH * 0.22;
    let ex = sx + s * 38 * S, ey = bodyTop + bodyH * 0.85 + swing * 0.3, bend = 12 * S;
    const tremble = nerv ? Math.sin(p.t * 3.1 + s) * 5 * S * nerv : 0;
    const target = (tx: number, ty: number) => { ex = ex + (tx - ex) * ak; ey = ey + (ty - ey) * ak; };
    if (mode === "up") target(sx + s * 20 * S, sy - 118 * S);
    if (mode === "head") { target(hxBase + s * hr * 0.98, hyBase + hr * 0.05); bend = 40 * S; }
    if (mode === "chest") target(cx + s * 14 * S, bodyTop + bodyH * 0.38);
    if (mode === "hold") target(cx + s * 30 * S, bodyTop + bodyH * 0.5);
    if (mode === "box") target(cx + s * 52 * S, bodyTop + bodyH * 0.6);
    if (mode === "shrug") target(sx + s * 52 * S, sy + 24 * S);
    if (mode === "point" && s > 0) target(sx + 120 * S, sy - 14 * S);
    const ik = s > 0 ? p.armR : p.armL, ikK = s > 0 ? (p.armRK ?? 1) : (p.armLK ?? 1);
    if (ik) { const tx = cx + ik[0] * H, ty = (0.983 - ik[1]) * H; ex = ex + (tx - ex) * ikK; ey = ey + (ty - ey) * ikK; bend = 14 * S; }
    ex += tremble; ey += tremble * 0.6;
    c.lineWidth = 9 * S * LW; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2 + s * bend, (sy + ey) / 2 + 12 * S, ex, ey); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 13 * S, 0, 7); c.fill();
  }
  // torso
  const torso = () => { c.beginPath(); c.moveTo(cx - bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx - bodyW / 2 - 10 * S, bodyTop + bodyH * 0.9, cx, bodyTop + bodyH); c.quadraticCurveTo(cx + bodyW / 2 + 10 * S, bodyTop + bodyH * 0.9, cx + bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx, bodyTop - 16 * S, cx - bodyW / 2, bodyTop + 26 * S); };
  c.lineWidth = 10 * S * LW; c.fillStyle = look.body; torso(); c.fill();
  c.save(); torso(); c.clip();
  const o = look.outfit ?? "shirt"; c.lineWidth = 6 * S * LWI;
  if (o === "suit" || o === "blazer") {
    c.fillStyle = look.shirt ?? "#f4f4f4"; c.beginPath(); c.moveTo(cx - 28 * S, bodyTop - 4 * S); c.lineTo(cx + 28 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.64); c.closePath(); c.fill(); c.stroke();
    if (look.tie && o === "suit") { const sway = Math.sin(p.t * 0.2) * 3 * S + (moving ? Math.sin(w!) * 5 * S : 0); c.fillStyle = look.tie; c.beginPath(); c.moveTo(cx, bodyTop + 8 * S); c.lineTo(cx + 14 * S, bodyTop + 34 * S); c.lineTo(cx + sway, bodyTop + bodyH * 0.74); c.lineTo(cx - 14 * S, bodyTop + 34 * S); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx - 40 * S, bodyTop - 6 * S); c.lineTo(cx, bodyTop + bodyH * 0.68); c.lineTo(cx + 40 * S, bodyTop - 6 * S); c.stroke();
    c.fillStyle = INK; for (const k of [0.8, 0.92]) { c.beginPath(); c.arc(cx, bodyTop + bodyH * k, 4.5 * S, 0, 7); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(cx - bodyW * 0.35, bodyTop + bodyH * 0.35, 18 * S, 6 * S); // pocket square
  } else if (o === "leather") {
    c.fillStyle = "#eceef5"; c.beginPath(); c.moveTo(cx - 30 * S, bodyTop - 4 * S); c.lineTo(cx + 30 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.58); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#3a3d4a";
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 44 * S, bodyTop - 8 * S); c.lineTo(cx + s * 7 * S, bodyTop + 22 * S); c.lineTo(cx + s * 11 * S, bodyTop + bodyH + 6); c.lineTo(cx + s * bodyW, bodyTop + bodyH); c.closePath(); c.fill(); c.stroke(); }
    c.strokeStyle = "#9aa0b8"; c.lineWidth = 4 * S * LWI; c.beginPath(); c.moveTo(cx - 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx - 12 * S, bodyTop + bodyH * 0.95); c.moveTo(cx + 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx + 12 * S, bodyTop + bodyH * 0.95); c.stroke();
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(cx - bodyW * 0.3, bodyTop + bodyH * 0.3, 10 * S, 28 * S, 0.3, 0, 7); c.fill(); // leather shine
  } else if (o === "polo") { // collar + placket
    const cc = look.shirt ?? "#fff7e0"; c.fillStyle = cc;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, bodyTop + 4 * S); c.lineTo(cx + s * 40 * S, bodyTop - 6 * S); c.lineTo(cx + s * 30 * S, bodyTop + 22 * S); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx, bodyTop + 6 * S); c.lineTo(cx, bodyTop + bodyH * 0.42); c.stroke();
    c.fillStyle = INK; for (const k of [0.22, 0.34]) { c.beginPath(); c.arc(cx + 7 * S, bodyTop + bodyH * k, 3.6 * S, 0, 7); c.fill(); }
  } else if (o === "dress") { // neckline + belt
    c.fillStyle = look.skin; c.beginPath(); c.ellipse(cx, bodyTop - 2 * S, 30 * S, 16 * S, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = look.shirt ?? "#ffd166"; c.fillRect(cx - bodyW, bodyTop + bodyH * 0.6, bodyW * 2, 12 * S); c.strokeRect(cx - bodyW, bodyTop + bodyH * 0.6, bodyW * 2, 12 * S);
    c.fillStyle = "rgba(255,255,255,.25)"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cx - 50 * S + i * 25 * S, bodyTop + bodyH * 0.3 + (i % 2) * 14 * S, 5 * S, 0, 7); c.fill(); }
  } else if (o === "hoodie") {
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(cx, bodyTop + 6 * S, 46 * S, 18 * S, 0, 0, 7); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 4 * S * LWI; c.beginPath(); c.moveTo(cx - 12 * S, bodyTop + 16 * S); c.lineTo(cx - 12 * S, bodyTop + 70 * S); c.moveTo(cx + 12 * S, bodyTop + 16 * S); c.lineTo(cx + 12 * S, bodyTop + 70 * S); c.stroke();
  } else { c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(cx - 34 * S, bodyTop + 44 * S, 14 * S, 42 * S, 0.2, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 4 * S * LWI; c.beginPath(); c.moveTo(cx - 20 * S, bodyTop + bodyH * 0.8); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.68, cx + 24 * S, bodyTop + bodyH * 0.8); c.stroke(); }
  // form shading (right side darker, bottom darker)
  const g = c.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,20,.34)"); c.fillStyle = g; c.fillRect(cx - bodyW, bodyTop - 20, bodyW * 2, bodyH + 40);
  c.restore();
  c.lineWidth = 10 * S * LW; torso(); c.stroke();
  if (o === "dress") { const sway = Math.sin(p.t * 0.18) * 4 * S + (moving ? Math.sin(w!) * 8 * S : 0); c.fillStyle = look.body; c.lineWidth = 8 * S * LW;
    c.beginPath(); c.moveTo(cx - bodyW * 0.42, bodyTop + bodyH * 0.82); c.lineTo(cx + bodyW * 0.42, bodyTop + bodyH * 0.82); c.lineTo(cx + bodyW * 0.62 + sway, bodyTop + bodyH + 46 * S); c.quadraticCurveTo(cx + sway, bodyTop + bodyH + 58 * S, cx - bodyW * 0.62 + sway, bodyTop + bodyH + 46 * S); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = 4 * S * LWI; for (const k of [-0.25, 0.25]) { c.beginPath(); c.moveTo(cx + k * bodyW * 0.6, bodyTop + bodyH * 0.9); c.lineTo(cx + k * bodyW + sway, bodyTop + bodyH + 46 * S); c.stroke(); } c.strokeStyle = INK; }
  if (look.bag) { c.strokeStyle = INK; c.lineWidth = 4 * S * LWI; c.beginPath(); c.moveTo(cx - bodyW * 0.38, bodyTop + 8 * S); c.lineTo(cx + bodyW * 0.42, bodyTop + bodyH * 0.72); c.stroke(); c.fillStyle = look.bag; c.lineWidth = 6 * S * LWI; c.beginPath(); c.roundRect(cx + bodyW * 0.3, bodyTop + bodyH * 0.66, 40 * S, 30 * S, 6 * S); c.fill(); c.stroke(); }
  if (look.badge) { const sw = Math.sin(p.t * 0.15) * 2 * S + (moving ? Math.sin(w!) * 4 * S : 0); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 4 * S * LWI; c.fillRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.strokeRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.fillStyle = look.badge; c.fillRect(cx + 26 * S + sw, bodyTop + bodyH * 0.42 + 4 * S, 28 * S, 11 * S); c.fillStyle = "#99a"; c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 22 * S, 24 * S, 4 * S); c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 31 * S, 16 * S, 4 * S); }
  // head
  const hy = hyBase + Math.sin(p.t * 0.12) * 1.5 * S + (moving ? Math.sin((w ?? 0) * 2) * 3 * S * amp : 0), hx = hxBase;
  const hc = look.hairColor ?? "#2a1a12", hair = look.hair ?? "none";
  c.lineWidth = 11 * S * LW;
  if (hair === "bob") { c.fillStyle = hc; c.beginPath(); c.ellipse(hx, hy + hr * 0.18, hr * 1.05, hr * 1.12, 0, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = look.skin; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.clip();
  const hg = c.createRadialGradient(hx - hr * 0.35, hy - hr * 0.35, hr * 0.1, hx, hy, hr * 1.1); hg.addColorStop(0, "rgba(255,255,255,.28)"); hg.addColorStop(0.6, "rgba(0,0,0,0)"); hg.addColorStop(1, "rgba(60,20,0,.25)"); c.fillStyle = hg; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
  if (nerv > 0.2 || p.mood === "shock" || p.mood === "worry") { c.fillStyle = `rgba(255,90,90,${0.18 + nerv * 0.2})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * hr * 0.55, hy + hr * 0.3, hr * 0.2, hr * 0.12, 0, 0, 7); c.fill(); } }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 11 * S * LW; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.stroke();
  if (hair !== "none" && hair !== "bob") {
    c.fillStyle = hair === "grey" ? "#a9aab4" : hc; c.lineWidth = 8 * S * LW; c.beginPath(); c.arc(hx, hy, hr - 4 * S, Math.PI * 1.04, Math.PI * 1.96);
    if (hair === "swept") c.quadraticCurveTo(hx + hr * 0.35, hy - hr * 0.7, hx - hr * 0.95, hy - hr * 0.18); else c.quadraticCurveTo(hx, hy - hr * 0.3, hx - hr * 0.95, hy - hr * 0.3);
    c.fill(); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 4 * S * LWI; c.beginPath(); c.arc(hx, hy, hr * 0.78, Math.PI * 1.2, Math.PI * 1.45); c.stroke(); c.strokeStyle = INK;
  }
  if (hair === "bob") { c.fillStyle = hc; c.lineWidth = 7 * S * LW; c.beginPath(); c.arc(hx, hy - hr * 0.1, hr * 0.85, Math.PI * 1.03, Math.PI * 1.97); c.quadraticCurveTo(hx, hy - hr * 0.4, hx - hr * 0.82, hy - hr * 0.1); c.fill(); }
  // face
  c.lineWidth = 6 * S * LWI; c.strokeStyle = INK; const m = p.mood ?? "smile";
  const blink = (p.t % 100) > 96, eyeY = hy + hr * 0.03, ex0 = hx - hr * 0.38, ex1 = hx + hr * 0.38;
  const dartX = (nerv ? Math.sin(p.t * 0.33) * 6 * S * nerv : 0) + (p.lookX ?? 0) * 7 * S;
  const eye = (ex: number) => {
    if (m === "grin" || m === "laugh") { c.beginPath(); c.arc(ex, eyeY + 9 * S, 16 * S, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
    if (blink) { c.beginPath(); c.moveTo(ex - 14 * S, eyeY); c.lineTo(ex + 14 * S, eyeY); c.stroke(); return; }
    const r = m === "shock" ? 23 * S : 14.5 * S; c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, eyeY, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(ex + dartX, eyeY + 1, m === "shock" ? 4.5 * S : 5.8 * S, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + dartX - 1.5 * S, eyeY - 1.5 * S, 1.6 * S, 0, 7); c.fill();
  };
  eye(ex0); eye(ex1);
  c.lineWidth = 6 * S * LWI; c.strokeStyle = INK; c.beginPath();
  if (m === "angry") { c.moveTo(ex0 - 20 * S, eyeY - 32 * S); c.lineTo(ex0 + 16 * S, eyeY - 17 * S); c.moveTo(ex1 + 20 * S, eyeY - 32 * S); c.lineTo(ex1 - 16 * S, eyeY - 17 * S); }
  else if (m === "worry" || m === "gulp") { const tw = nerv ? Math.sin(p.t * 0.7) * 3 * S : 0; c.moveTo(ex0 - 16 * S, eyeY - 16 * S + tw); c.lineTo(ex0 + 16 * S, eyeY - 32 * S); c.moveTo(ex1 + 16 * S, eyeY - 16 * S - tw); c.lineTo(ex1 - 16 * S, eyeY - 32 * S); }
  else if (m === "shock") { c.moveTo(ex0 - 16 * S, eyeY - 40 * S); c.lineTo(ex0 + 16 * S, eyeY - 40 * S); c.moveTo(ex1 - 16 * S, eyeY - 40 * S); c.lineTo(ex1 + 16 * S, eyeY - 40 * S); }
  else if (m === "deadpan") { c.moveTo(ex0 - 16 * S, eyeY - 26 * S); c.lineTo(ex0 + 16 * S, eyeY - 22 * S); c.moveTo(ex1 - 16 * S, eyeY - 22 * S); c.lineTo(ex1 + 16 * S, eyeY - 26 * S); }
  c.stroke();
  const my = hy + hr * 0.46; c.beginPath();
  if (m === "grin" || m === "laugh") { c.fillStyle = "#fff"; c.roundRect(hx - 34 * S, my - 12 * S, 68 * S, m === "laugh" ? 46 * S : 30 * S, 9 * S); c.fill(); c.stroke(); c.lineWidth = 3 * S * LWI; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(hx + i * 13 * S, my - 12 * S); c.lineTo(hx + i * 13 * S, my + 18 * S); c.stroke(); } }
  else if (m === "shock") { c.fillStyle = "#3a1020"; c.ellipse(hx, my + 8 * S, 13 * S, 21 * S, 0, 0, 7); c.fill(); c.stroke(); }
  else if (m === "worry" || m === "gulp") { const wob = nerv ? Math.sin(p.t * 1.9) * 3 * S : 0; c.moveTo(hx - 26 * S, my + 12 * S); c.quadraticCurveTo(hx, my - 6 * S + wob, hx + 26 * S, my + 12 * S); c.stroke(); }
  else if (m === "angry") { c.moveTo(hx - 26 * S, my + 14 * S); c.quadraticCurveTo(hx, my - 8 * S, hx + 26 * S, my + 14 * S); c.stroke(); }
  else if (m === "deadpan") { c.moveTo(hx - 20 * S, my + 4 * S); c.lineTo(hx + 20 * S, my + 4 * S); c.stroke(); }
  else { c.arc(hx, my - 14 * S, 30 * S, 0.35, Math.PI - 0.35); c.stroke(); }
  if (look.glasses) { c.lineWidth = 6 * S * LWI; c.fillStyle = "rgba(190,225,255,.28)"; for (const ex of [ex0, ex1]) { c.beginPath(); c.arc(ex, eyeY, 28 * S, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(ex0 + 28 * S, eyeY); c.lineTo(ex1 - 28 * S, eyeY); c.stroke(); }
  // sweat: drops sliding down the face + flung drops
  const sw = p.sweat ?? 0;
  if (sw > 0) {
    c.fillStyle = "#9bdcff"; c.strokeStyle = "#3f8fc4"; c.lineWidth = 3 * S * LWI;
    for (let k = 0; k < 3; k++) {
      const u = ((p.t * 0.035 + k / 3) % 1), x = hx + hr * (0.7 + 0.1 * k) * (k % 2 ? -1 : 1), y = hy - hr * 0.6 + u * hr * 1.4, r = (1 - u * 0.5) * 11 * S * sw;
      c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r, y, x, y + r * 0.6); c.quadraticCurveTo(x - r, y, x, y - r * 1.6); c.fill(); c.stroke();
    }
    if (sw > 0.6) for (let k = 0; k < 2; k++) { const u = ((p.t * 0.06 + k * 0.5) % 1), dir = k ? -1 : 1, x = hx + dir * (hr + u * 70 * S), y = hy - hr * 0.5 - Math.sin(u * Math.PI) * 40 * S + u * u * 60 * S; c.globalAlpha = 1 - u; c.beginPath(); c.arc(x, y, 6 * S, 0, 7); c.fill(); c.globalAlpha = 1; }
  }
  if (look.hat) { c.fillStyle = look.hat; c.lineWidth = 8 * S * LW; c.beginPath(); c.ellipse(hx, hy - hr * 0.8, hr * 0.95, hr * 0.28, 0, Math.PI, 0); c.fill(); c.stroke(); }
  c.restore();
}

// ===================== INK STYLE (matches the reference shorts) =====================
// white round head sitting straight on a bean body, small dot eyes + thick short brows, thin rubber-hose limbs, round dark hands.
// head silhouette traced from the reference frames: half-width per 5% of height (top→bottom), slight egg (narrower crown), h/w ≈ 1.03, widest at ~52%
const HEAD_PROFILE = [0, 0.40, 0.55, 0.67, 0.76, 0.83, 0.885, 0.93, 0.965, 0.99, 1, 1, 0.98, 0.95, 0.91, 0.86, 0.80, 0.725, 0.62, 0.46, 0];
function headPath(c: CanvasRenderingContext2D, hx: number, hy: number, R: number) {
  const n = HEAD_PROFILE.length - 1, Hh = R * 2.0, top = hy - Hh * 0.5, pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) pts.push([hx + HEAD_PROFILE[i] * R, top + (i / n) * Hh]);
  for (let i = n - 1; i >= 1; i--) pts.push([hx - HEAD_PROFILE[i] * R, top + (i / n) * Hh]);
  const P = (k: number) => pts[(k + pts.length) % pts.length]; c.beginPath(); c.moveTo((P(0)[0] + P(1)[0]) / 2, (P(0)[1] + P(1)[1]) / 2);
  for (let k = 1; k <= pts.length; k++) { const a = P(k), b2 = P(k + 1); c.quadraticCurveTo(a[0], a[1], (a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2); } c.closePath(); }
export function drawInk(c: CanvasRenderingContext2D, W: number, H: number, look: Look, p: Pose) {
  c.clearRect(0, 0, W, H); c.save(); const INK = "#2b1a1a";
  const L = W * 0.264 * (look.headK ?? 1) * 0.088; // ~6% of head width (user sample), head outline x1.2 // outline weight (~4.2% of head diameter, matches refs)
  const Li = L * 0.5;                   // inner detail weight
  const cx = W / 2, feetY = H * 0.985, nerv = p.nerv ?? 0, sq = p.squash ?? 0, tilt = p.tilt ?? 0;
  if (p.flip) { c.translate(W, 0); c.scale(-1, 1); }
  const jx = nerv > 0.5 ? Math.sin(p.t * 2.9) * 2 * (nerv - 0.5) * 2 : 0;
  c.translate(cx + jx, feetY); c.rotate(tilt); c.scale((1 - sq * 0.5) * 0.8, (1 + sq) * 0.8); c.translate(-cx, -feetY); /* 0.8: headroom for hats */
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
  const w = p.walk, amp = p.speed ?? 0, moving = w !== undefined && amp > 0;
  const breath = Math.sin(p.t * 0.12) * 0.01, hunch = p.hunch ?? 0;
  const R = W * 0.264 * (look.headK ?? 1);                                       // head radius
  const bodyLen = (look.bodyLen ?? 1) * H * 0.31, bodyW = W * 0.31 * (look.bodyW ?? 1);
  const legTop = feetY - H * 0.33 - (moving ? Math.abs(Math.sin(w!)) * 8 * amp : 0) - (p.air ?? 0) * 14;
  const bodyBot = legTop + R * 0.04, bodyTop = bodyBot - bodyLen * (1 + breath) + hunch * 10;
  const hx = cx + (moving ? Math.sin(w! * 2) * 2 : 0), hy = bodyTop - R * 0.86 + hunch * 6;
  // ---- legs: thin strokes, small dark shoes
  for (const sd of [-1, 1]) {
    const ph = moving ? Math.sin(w! + (sd > 0 ? Math.PI : 0)) : 0, lift = moving ? Math.max(0, Math.cos(w! + (sd > 0 ? Math.PI : 0))) : 0;
    const sw = moving ? ph * 46 * amp : sd * 10 + (p.air ? sd * 12 : 0);
    const x0 = cx + sd * bodyW * 0.17, y0 = bodyBot - 10, fy = feetY - 10 - lift * 16 * amp - (p.air ?? 0) * 16;
    c.lineWidth = L * 1.08; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + sw * 0.25 + sd * 2, (y0 + fy) / 2, x0 + sw, fy); c.stroke(); burn(c, L, p);
    c.fillStyle = INK; c.beginPath(); c.ellipse(x0 + sw + sd * 4, fy + 2, L * 1.0, L * 0.72, 0, 0, 7); c.fill();
  }
  // ---- arms (behind body when relaxed). IK target in puppet-height units (x from centre, y from feet up)
  const arms = p.arms ?? "down", armK = p.armK ?? 1;
  const shY = bodyTop + R * 0.32;
  const target = (sd: number): [number, number] => {
    const ik = sd > 0 ? p.armR : p.armL, ikK = sd > 0 ? (p.armRK ?? 1) : (p.armLK ?? 1);
    let tx = cx + sd * (bodyW * 0.78), ty = shY + R * 1.25;                                  // down
    if (moving && !ik) { tx += Math.sin(w! + (sd > 0 ? 0 : Math.PI)) * 22 * amp; }
    if (arms === "up") { tx = cx + sd * bodyW * 0.95; ty = shY - R * 1.4; }
    if (arms === "head") { tx = hx + sd * R * 0.95; ty = hy - R * 0.1; }
    if (arms === "point" && sd > 0) { tx = cx + bodyW * 1.15; ty = shY + R * 0.1; }
    if (arms === "chest") { tx = cx + sd * bodyW * 0.12; ty = shY + R * 0.75; }
    if (arms === "hold" || arms === "box") { tx = cx + sd * bodyW * 0.32; ty = shY + R * 0.95; }
    if (arms === "shrug") { tx = cx + sd * bodyW * 0.95; ty = shY + R * 0.05; }
    const dx = cx + sd * bodyW * 0.78, dy = shY + R * 1.25;
    let ox = arms === "down" ? tx : dx + (tx - dx) * armK, oy = arms === "down" ? ty : dy + (ty - dy) * armK;
    if (ik) { const ix = cx + ik[0] * H, iy = feetY - ik[1] * H; ox = ox + (ix - ox) * ikK; oy = oy + (iy - oy) * ikK; }
    return [ox, oy];
  };
  const drawArm = (sd: number) => { const [ex, ey] = target(sd), sx = cx + sd * bodyW * 0.44, sy = shY;
    c.lineWidth = L * 1.08; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2 + sd * R * 0.35, (sy + ey) / 2 - R * 0.05, ex, ey); c.stroke(); burn(c, L, p);
    c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, L * 1.25, 0, 7); c.fill(); };
  const front = (sd: number) => ["chest", "hold", "box", "head", "point", "up", "shrug"].includes(arms) || (sd > 0 ? !!p.armR : !!p.armL);
  for (const sd of [-1, 1]) if (!front(sd)) drawArm(sd);
  const hc = look.hairColor ?? "#2a1712", hair = look.hair ?? "short", hat = look.hatType ?? "none";
  // ---- back hair (long / bob)
    if (hair === "bob" || hair === "long") { c.fillStyle = hc; c.lineWidth = L; c.beginPath(); c.ellipse(hx, hy + R * (hair === "long" ? 0.5 : 0.18), R * 1.06, R * (hair === "long" ? 1.25 : 0.92), 0, 0, 7); c.fill(); c.stroke(); }
  if (hair === "bun") { c.fillStyle = hc; c.lineWidth = L; c.beginPath(); c.arc(hx, hy - R * 1.08, R * 0.38, 0, 7); c.fill(); c.stroke(); }
  // ---- body: tall rounded bean
  const body = () => { c.beginPath(); const t0 = bodyTop, b0 = bodyBot, hw = bodyW / 2;
    c.moveTo(cx - hw * 0.86, t0 + R * 0.12); c.bezierCurveTo(cx - hw * 1.0, t0 + (b0 - t0) * 0.3, cx - hw * 1.04, b0 - hw * 0.55, cx - hw * 0.78, b0 - hw * 0.12); c.quadraticCurveTo(cx, b0 + hw * 0.22, cx + hw * 0.78, b0 - hw * 0.12);
    c.bezierCurveTo(cx + hw * 1.04, b0 - hw * 0.55, cx + hw * 1.0, t0 + (b0 - t0) * 0.3, cx + hw * 0.86, t0 + R * 0.12); c.quadraticCurveTo(cx, t0 - R * 0.12, cx - hw * 0.86, t0 + R * 0.12); c.closePath(); };
  c.fillStyle = look.body; body(); c.fill();
  c.save(); body(); c.clip();
  const o = look.outfit ?? "shirt";
  c.strokeStyle = INK; c.lineWidth = Li;
  if (look.stripes) { c.fillStyle = look.stripes; for (let x = cx - bodyW; x < cx + bodyW; x += 22) c.fillRect(x, bodyTop, 8, bodyLen + 30); }
  if (o === "polo" || o === "shirt") { c.fillStyle = look.shirt ?? shadeHex(look.body, -0.15); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx, bodyTop + R * 0.22); c.lineTo(cx + sd * R * 0.42, bodyTop + R * 0.05); c.lineTo(cx + sd * R * 0.3, bodyTop + R * 0.38); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx, bodyTop + R * 0.25); c.lineTo(cx, bodyTop + R * 0.7); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(cx + 5, bodyTop + R * 0.5, 3.5, 0, 7); c.fill(); }
  if (o === "suit" || o === "blazer") { c.fillStyle = look.shirt ?? "#f6f1e6"; c.beginPath(); c.moveTo(cx - R * 0.35, bodyTop); c.lineTo(cx + R * 0.35, bodyTop); c.lineTo(cx, bodyTop + bodyLen * 0.4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(cx - R * 0.5, bodyTop); c.lineTo(cx - 4, bodyTop + bodyLen * 0.45); c.moveTo(cx + R * 0.5, bodyTop); c.lineTo(cx + 4, bodyTop + bodyLen * 0.45); c.stroke(); }
  if (o === "uniform") { c.fillStyle = look.shirt ?? shadeHex(look.body, 0.12); c.lineWidth = Li;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx, bodyTop + R * 0.28); c.lineTo(cx + sd * R * 0.55, bodyTop + R * 0.02); c.lineTo(cx + sd * R * 0.42, bodyTop + R * 0.46); c.closePath(); c.fill(); c.stroke();
      const px = cx + sd * R * 0.52; c.fillStyle = shadeHex(look.body, -0.06); c.beginPath(); c.rect(px - R * 0.22, bodyTop + bodyLen * 0.24, R * 0.44, R * 0.4); c.fill(); c.stroke(); c.beginPath(); c.rect(px - R * 0.24, bodyTop + bodyLen * 0.22, R * 0.48, R * 0.15); c.stroke();
      c.fillStyle = "#f4efe2"; c.beginPath(); c.arc(px, bodyTop + bodyLen * 0.3, 4, 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(cx, bodyTop + R * 0.3); c.lineTo(cx, bodyBot - R * 0.5); c.stroke();
    c.fillStyle = "#f4efe2"; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(cx, bodyTop + bodyLen * (0.42 + k * 0.13), 6, 0, 7); c.fill(); c.stroke(); }
    const by = bodyBot - bodyLen * 0.2; c.fillStyle = look.belt ?? "#1e1a1c"; c.fillRect(cx - bodyW, by, bodyW * 2, R * 0.2); c.fillStyle = "#e9e4da"; c.fillRect(cx - R * 0.14, by + 3, R * 0.28, R * 0.2 - 6); c.strokeRect(cx - R * 0.14, by + 3, R * 0.28, R * 0.2 - 6);
    c.fillStyle = "#e3b23c"; c.beginPath(); c.moveTo(cx + R * 0.66, bodyTop + R * 0.05); c.lineTo(cx + R * 0.8, bodyTop + R * 0.12); c.lineTo(cx + R * 0.72, bodyTop + R * 0.32); c.lineTo(cx + R * 0.6, bodyTop + R * 0.2); c.closePath(); c.fill(); c.stroke(); }
  if (o === "dress") { c.fillStyle = look.shirt ?? "#ffd166"; c.fillRect(cx - bodyW, bodyTop + bodyLen * 0.5, bodyW * 2, 12); c.strokeRect(cx - bodyW, bodyTop + bodyLen * 0.5, bodyW * 2, 12); }
  if (o === "hoodie") { c.fillStyle = shadeHex(look.body, -0.18); c.beginPath(); c.ellipse(cx, bodyTop + 4, R * 0.7, R * 0.22, 0, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = Li * 0.8; c.beginPath(); c.moveTo(cx - 10, bodyTop + 14); c.lineTo(cx - 10, bodyTop + 54); c.moveTo(cx + 10, bodyTop + 14); c.lineTo(cx + 10, bodyTop + 54); c.stroke(); c.strokeStyle = INK; }
  if ((o as string) === "swim") { const yb = bodyTop + bodyLen * 0.3, ys = bodyTop + bodyLen * 0.66;
    c.fillStyle = look.shirt ?? "#f1e6cf"; c.beginPath(); c.moveTo(cx - bodyW, yb); c.quadraticCurveTo(cx, yb + 12, cx + bodyW, yb); c.lineTo(cx + bodyW, yb + bodyLen * 0.13); c.quadraticCurveTo(cx, yb + bodyLen * 0.13 + 12, cx - bodyW, yb + bodyLen * 0.13); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = look.belt ?? "#1f3350"; c.beginPath(); c.moveTo(cx - bodyW, ys); c.quadraticCurveTo(cx, ys + 14, cx + bodyW, ys); c.lineTo(cx + bodyW, bodyBot + 60); c.lineTo(cx - bodyW, bodyBot + 60); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#f1e6cf"; c.beginPath(); c.moveTo(cx - 5, ys + 14); c.lineTo(cx - 12, ys + 40); c.moveTo(cx + 5, ys + 14); c.lineTo(cx + 10, ys + 36); c.stroke(); c.strokeStyle = INK; }
  if (look.buttons) { c.fillStyle = look.buttons; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(cx + sd * R * 0.22, bodyTop + bodyLen * (0.32 + k * 0.15), 5, 0, 7); c.fill(); } }
  const g = c.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0); g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(0.62, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(30,10,30,.22)"); c.fillStyle = g; c.fillRect(cx - bodyW, bodyTop - 20, bodyW * 2, bodyLen + 60);
  { const gv = c.createLinearGradient(0, bodyTop, 0, bodyBot); gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(0.75, "rgba(0,0,0,0)"); gv.addColorStop(1, "rgba(30,10,20,.08)"); c.fillStyle = gv; c.fillRect(cx - bodyW, bodyTop - 20, bodyW * 2, bodyLen + 60);
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(cx - bodyW * 0.28, bodyTop + bodyLen * 0.42, bodyW * 0.07, bodyLen * 0.22, 0.15, 0, 7); c.fill(); }
  c.restore();
  c.lineWidth = L; c.strokeStyle = INK; body(); c.stroke();
  if (look.strap) { c.save(); body(); c.clip(); c.strokeStyle = INK; c.lineWidth = R * 0.16 + Li * 2; c.beginPath(); c.moveTo(cx + bodyW * 0.38, bodyTop); c.quadraticCurveTo(cx + bodyW * 0.5, bodyTop + bodyLen * 0.4, cx + bodyW * 0.42, bodyBot - bodyLen * 0.18); c.stroke(); c.strokeStyle = look.strap; c.lineWidth = R * 0.16; c.stroke(); c.restore(); c.strokeStyle = INK; }
  if (look.flower) { c.fillStyle = look.flower; c.lineWidth = Li; c.beginPath(); c.arc(cx - R * 0.42, bodyTop + bodyLen * 0.22, 11, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#2f8f4a"; c.beginPath(); c.ellipse(cx - R * 0.55, bodyTop + bodyLen * 0.3, 9, 5, 0.6, 0, 7); c.fill(); c.stroke(); }
  if (look.bag) { c.lineWidth = Li; c.beginPath(); c.moveTo(cx - bodyW * 0.4, bodyTop + 6); c.lineTo(cx + bodyW * 0.36, bodyTop + bodyLen * 0.62); c.stroke(); c.fillStyle = look.bag; c.beginPath(); c.roundRect(cx + bodyW * 0.22, bodyTop + bodyLen * 0.58, 36, 28, 6); c.fill(); c.stroke(); }
  if (o === "dress") { const sway = Math.sin(p.t * 0.18) * 3 + (moving ? Math.sin(w!) * 7 : 0); c.fillStyle = look.body; c.lineWidth = L;
    c.beginPath(); c.moveTo(cx - bodyW * 0.44, bodyBot - 26); c.lineTo(cx + bodyW * 0.44, bodyBot - 26); c.lineTo(cx + bodyW * 0.66 + sway, bodyBot + 44); c.quadraticCurveTo(cx + sway, bodyBot + 54, cx - bodyW * 0.66 + sway, bodyBot + 44); c.closePath(); c.fill(); c.stroke(); }
  // ---- head
  c.fillStyle = "#ffffff"; headPath(c, hx, hy, R); c.fill();
  c.save(); headPath(c, hx, hy, R); c.clip(); { const rg = c.createRadialGradient(hx + R * 0.22, hy - R * 0.28, R * 0.5, hx + R * 0.1, hy - R * 0.1, R * 1.12); rg.addColorStop(0, "rgba(255,255,255,0)"); rg.addColorStop(0.72, "rgba(225,222,240,0.05)"); rg.addColorStop(1, "rgba(170,162,205,0.5)"); c.fillStyle = rg; c.fillRect(hx - R * 1.1, hy - R, R * 2.2, R * 2); }
  if (hair === "grey") { c.fillStyle = look.hairColor ?? "#bdb8b0"; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(hx + sd * R * 1.05, hy - R * 0.55); c.quadraticCurveTo(hx + sd * R * 0.62, hy - R * 0.62, hx + sd * R * 0.5, hy - R * 0.3); c.quadraticCurveTo(hx + sd * R * 0.8, hy - R * 0.34, hx + sd * R * 1.05, hy - R * 0.05); c.closePath(); c.fill(); } } c.restore();
  c.lineWidth = L; headPath(c, hx, hy, R); c.stroke();
  // ---- front hair under the hat / fringe
  c.fillStyle = hc; c.lineWidth = L * 0.8;
  if (hair === "short" || hair === "bob" || hair === "long") { // cap that hugs the traced skull, small tuft on top, scalloped hairline (as in refs)
    const Hh = R * 2.0, top = hy - Hh * 0.5, n = HEAD_PROFILE.length - 1, edge = (f: number) => { const k = Math.min(n - 1, Math.floor(f * n)), t = f * n - k; return (HEAD_PROFILE[k] * (1 - t) + HEAD_PROFILE[k + 1] * t) * R * 1.04; };
    const hp = new Path2D(), fl = 0.46, fy = (f: number) => top + f * Hh;
    hp.moveTo(hx - edge(fl), fy(fl));
    for (let f = fl; f >= 0.06; f -= 0.04) hp.lineTo(hx - edge(f), fy(f));
    hp.quadraticCurveTo(hx - R * 0.35, top - R * 0.1, hx - R * 0.02, top - R * 0.06); hp.quadraticCurveTo(hx + R * 0.12, top - R * 0.2, hx + R * 0.26, top - R * 0.04); hp.quadraticCurveTo(hx + R * 0.55, top, hx + edge(0.06), fy(0.06));
    for (let f = 0.1; f <= fl; f += 0.04) hp.lineTo(hx + edge(f), fy(f));
    const hl = 0.28, xs = [0.86, 0.5, 0.15, -0.2, -0.55, -0.86]; let px = hx + edge(fl) * 0.98, py = fy(fl);
    hp.quadraticCurveTo(hx + R * 0.9, fy(hl + 0.06), hx + R * xs[0], fy(hl)); px = hx + R * xs[0];
    for (let k = 1; k < xs.length; k++) { const nx = hx + R * xs[k]; hp.quadraticCurveTo((px + nx) / 2, fy(hl + 0.07), nx, fy(hl - 0.01 + (k % 2) * 0.02)); px = nx; }
    hp.quadraticCurveTo(hx - R * 0.92, fy(hl + 0.06), hx - edge(fl), fy(fl)); hp.closePath(); c.fill(hp);
    c.save(); c.clip(hp); c.strokeStyle = "rgba(255,225,170,.38)"; c.lineWidth = R * 0.04; for (let k = 0; k < 9; k++) { const x0 = hx - R * 0.9 + k * R * 0.22; c.beginPath(); c.moveTo(x0, fy(0.34)); c.quadraticCurveTo(x0 + R * 0.06, fy(0.18), x0 + R * 0.2, fy(0.04)); c.stroke(); }
    c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(hx - R * 1.1, fy(0.2), R * 2.2, Hh * 0.3); c.restore(); c.strokeStyle = INK; c.lineWidth = L * 0.75; c.stroke(hp); }
  if (hair === "tuft") { c.beginPath(); c.moveTo(hx - R * 0.3, hy - R * 0.92); c.lineTo(hx - R * 0.12, hy - R * 1.32); c.lineTo(hx, hy - R * 0.96); c.lineTo(hx + R * 0.16, hy - R * 1.36); c.lineTo(hx + R * 0.3, hy - R * 0.92); c.closePath(); c.fill(); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = L * 1.3; headPath(c, hx, hy, R); c.stroke(); // head outline on top of hair, heavier like refs
  // ---- face: small dot eyes, half lids, thick short brows
  const m = p.mood ?? "deadpan", lx = (p.lookX ?? 0) * R * 0.07;
  const ey = hy + R * 0.05, ex0 = hx - R * 0.32, ex1 = hx + R * 0.32;
  const eyeR = m === "shock" ? R * 0.17 : R * 0.1;
  c.lineWidth = Li;
  for (const ex of [ex0, ex1]) {
    if (m === "laugh" || m === "smile") { c.lineWidth = L * 0.7; c.beginPath(); c.arc(ex, ey + R * 0.06, R * 0.11, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); continue; }
    if (m === "shock" || m === "gulp") { c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, ey, eyeR, 0, 7); c.fill(); c.lineWidth = Li; c.stroke(); }
    c.fillStyle = INK; c.beginPath(); c.ellipse(ex + lx, ey, R * 0.085, R * 0.115, 0, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + lx + R * 0.03, ey - R * 0.04, R * 0.028, 0, 7); c.fill();
    if (m === "deadpan" || m === "worry" || m === "angry") { c.fillStyle = "#ffffff"; c.fillRect(ex - R * 0.14, ey - R * 0.16, R * 0.28, R * 0.13); c.lineWidth = Li * 1.2; c.beginPath(); c.moveTo(ex - R * 0.14, ey - R * 0.03); c.lineTo(ex + R * 0.14, ey - R * 0.03); c.stroke(); }
  }
  // brows
  c.lineWidth = L * 0.85; const by = ey - R * 0.27;
  const bt = m === "angry" ? 0.22 : m === "worry" || m === "gulp" ? -0.22 : m === "shock" ? -0.05 : 0.06;
  for (const [ex, sd] of [[ex0, -1], [ex1, 1]] as [number, number][]) { c.beginPath(); c.moveTo(ex - sd * R * 0.15, by + (m === "shock" ? -R * 0.08 : 0) - bt * R * 0.25 * -1); c.lineTo(ex + sd * R * 0.13, by + (m === "shock" ? -R * 0.08 : 0) - bt * R * 0.25); c.stroke(); }
  if (look.shades) { c.lineWidth = Li * 1.1; const sy = ey - R * 0.02;
    for (const [ex, sd] of [[ex0, -1], [ex1, 1]] as [number, number][]) { c.save(); c.translate(ex, sy); c.scale(1.35, 1.3); c.translate(-ex, -sy); const gr = c.createLinearGradient(0, sy - R * 0.17, 0, sy + R * 0.17); gr.addColorStop(0, "#2f6fd6"); gr.addColorStop(0.5, "#e9eef7"); gr.addColorStop(0.62, "#e07a2a"); gr.addColorStop(1, "#7a2a14"); c.fillStyle = gr;
      c.beginPath(); c.moveTo(ex - R * 0.22, sy - R * 0.14); c.lineTo(ex + R * 0.22, sy - R * 0.14); c.quadraticCurveTo(ex + R * 0.24, sy + R * 0.2, ex, sy + R * 0.2); c.quadraticCurveTo(ex - R * 0.24, sy + R * 0.2, ex - R * 0.22, sy - R * 0.14); c.closePath(); c.fill(); c.strokeStyle = "#d9a52a"; c.lineWidth = Li * 1.4; c.stroke(); c.strokeStyle = INK; c.lineWidth = Li * 0.6; c.stroke();
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = Li * 0.7; c.beginPath(); c.moveTo(ex - R * 0.1, sy - R * 0.08); c.lineTo(ex - R * 0.17, sy + R * 0.06); c.moveTo(ex + R * 0.02, sy - R * 0.08); c.lineTo(ex - R * 0.06, sy + R * 0.1); c.stroke(); c.strokeStyle = INK; c.restore(); }
    c.strokeStyle = "#d9a52a"; c.lineWidth = Li * 1.4; c.beginPath(); c.moveTo(ex0 + R * 0.26, sy - R * 0.15); c.quadraticCurveTo(hx, sy - R * 0.24, ex1 - R * 0.26, sy - R * 0.15); c.moveTo(ex0 + R * 0.26, sy - R * 0.07); c.lineTo(ex1 - R * 0.26, sy - R * 0.07); c.stroke(); c.strokeStyle = INK; }
  // mustache
  const my = hy + R * 0.48;
  if (look.mustache) { c.save(); c.translate(hx, my - R * 0.1); c.scale(1.35, 1.35); c.translate(-hx, -(my - R * 0.1)); c.fillStyle = INK; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(hx, my - R * 0.12); c.quadraticCurveTo(hx + sd * R * 0.25, my - R * 0.24, hx + sd * R * 0.42, my - R * 0.08); c.quadraticCurveTo(hx + sd * R * 0.5, my - R * 0.18, hx + sd * R * 0.46, my - R * 0.26); c.quadraticCurveTo(hx + sd * R * 0.6, my - R * 0.05, hx + sd * R * 0.35, my); c.quadraticCurveTo(hx + sd * R * 0.15, my - R * 0.02, hx, my - R * 0.06); c.fill(); } c.restore(); }
  // mouth
  c.lineWidth = Li * 1.2;
  if (m === "laugh" || m === "grin") { c.fillStyle = "#5a1e22"; c.beginPath(); c.moveTo(hx - R * 0.2, my); c.quadraticCurveTo(hx, my + R * (m === "laugh" ? 0.36 : 0.22), hx + R * 0.2, my); c.closePath(); c.fill(); c.stroke(); if (m === "grin") { c.fillStyle = "#fff"; c.fillRect(hx - R * 0.15, my + 1, R * 0.3, R * 0.06); } }
  else if (m === "talk") { c.fillStyle = "#4a1a1e"; c.beginPath(); c.moveTo(hx - R * 0.2, my - R * 0.02); c.quadraticCurveTo(hx, my + R * 0.32, hx + R * 0.2, my - R * 0.02); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#f08a9a"; c.beginPath(); c.ellipse(hx, my + R * 0.12, R * 0.1, R * 0.06, 0, 0, 7); c.fill(); }
  else if (m === "smile") { c.beginPath(); c.arc(hx, my - R * 0.08, R * 0.16, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
  else if (m === "shock" || m === "gulp") { c.fillStyle = "#5a1e22"; c.beginPath(); c.ellipse(hx, my + R * 0.04, R * 0.08, R * (m === "shock" ? 0.12 : 0.06), 0, 0, 7); c.fill(); c.stroke(); }
  else if (m === "worry" || m === "angry") { c.beginPath(); c.moveTo(hx - R * 0.12, my + R * 0.04); c.quadraticCurveTo(hx, my - R * 0.04, hx + R * 0.12, my + R * 0.04); c.stroke(); }
  else { c.beginPath(); c.moveTo(hx - R * 0.07, my); c.lineTo(hx + R * 0.07, my); c.stroke(); }
  if (look.glasses) { c.lineWidth = Li; c.fillStyle = "rgba(255,255,255,.25)"; for (const ex of [ex0, ex1]) { c.beginPath(); c.arc(ex, ey, R * 0.19, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(ex0 + R * 0.19, ey); c.lineTo(ex1 - R * 0.19, ey); c.stroke(); }
  // sweat drops
  if ((p.sweat ?? 0) > 0) { for (let i = 0; i < 2; i++) { const ph = (p.t * 0.02 + i * 0.5) % 1; const sx2 = hx + (i ? R * 0.95 : -R * 0.9), sy2 = hy - R * 0.3 + ph * R * 0.9; c.globalAlpha = 1 - ph; c.fillStyle = "#9fd8ff"; c.lineWidth = Li * 0.8; c.beginPath(); c.moveTo(sx2, sy2 - 12); c.quadraticCurveTo(sx2 + 9, sy2 + 4, sx2, sy2 + 8); c.quadraticCurveTo(sx2 - 9, sy2 + 4, sx2, sy2 - 12); c.fill(); c.stroke(); c.globalAlpha = 1; } }
  // ---- hats
  const HC = look.hat ?? "#d9a033"; c.lineWidth = L;
  if (hat === "beanie") { c.fillStyle = HC; c.beginPath(); c.moveTo(hx - R * 1.0, hy - R * 0.42); c.quadraticCurveTo(hx - R * 1.0, hy - R * 1.28, hx, hy - R * 1.3); c.quadraticCurveTo(hx + R * 1.0, hy - R * 1.28, hx + R * 1.0, hy - R * 0.42); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = Li * 0.7; for (let k = -6; k <= 6; k++) { c.beginPath(); c.moveTo(hx + k * R * 0.14, hy - R * 0.5); c.lineTo(hx + k * R * 0.11, hy - R * 1.2); c.stroke(); }
    c.lineWidth = L; c.fillStyle = shadeHex(HC, -0.12); c.beginPath(); c.roundRect(hx - R * 1.06, hy - R * 0.62, R * 2.12, R * 0.3, R * 0.1); c.fill(); c.stroke(); }
  if (hat === "tophat") { c.fillStyle = HC; c.beginPath(); c.ellipse(hx, hy - R * 0.8, R * 1.15, R * 0.2, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(hx - R * 0.72, hy - R * 1.95, R * 1.44, R * 1.15, R * 0.06); c.fill(); c.stroke(); c.fillStyle = INK; c.fillRect(hx - R * 0.72, hy - R * 1.05, R * 1.44, R * 0.18); }
  if (hat === "bowler") { c.fillStyle = HC; c.beginPath(); c.ellipse(hx, hy - R * 0.72, R * 1.12, R * 0.2, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(hx, hy - R * 0.76, R * 0.78, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
  if (hat === "ranger") { c.fillStyle = HC; c.beginPath(); c.ellipse(hx, hy - R * 0.7, R * 1.45, R * 0.28, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(hx - R * 0.7, hy - R * 0.75); c.quadraticCurveTo(hx - R * 0.7, hy - R * 1.55, hx, hy - R * 1.45); c.quadraticCurveTo(hx + R * 0.7, hy - R * 1.55, hx + R * 0.7, hy - R * 0.75); c.closePath(); c.fill(); c.stroke(); }
  if (hat === "guard") { c.save(); c.translate(hx, hy - R * 0.62); c.scale(1.24, 1.15); c.translate(-hx, -(hy - R * 0.62)); c.translate(0, R * 0.2); c.fillStyle = HC; c.beginPath(); c.moveTo(hx - R * 0.9, hy - R * 0.62); c.quadraticCurveTo(hx - R * 1.25, hy - R * 1.12, hx - R * 0.6, hy - R * 1.22); c.lineTo(hx + R * 0.6, hy - R * 1.22); c.quadraticCurveTo(hx + R * 1.25, hy - R * 1.12, hx + R * 0.9, hy - R * 0.62); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = shadeHex(HC, -0.25); c.beginPath(); c.roundRect(hx - R * 0.92, hy - R * 0.8, R * 1.84, R * 0.24, R * 0.06); c.fill(); c.stroke(); c.strokeStyle = "#e3b23c"; c.lineWidth = Li; c.beginPath(); c.moveTo(hx - R * 0.88, hy - R * 0.66); c.lineTo(hx + R * 0.88, hy - R * 0.66); c.stroke(); c.strokeStyle = INK;
    c.fillStyle = "#151417"; c.lineWidth = L * 0.8; c.beginPath(); c.moveTo(hx - R * 0.85, hy - R * 0.58); c.quadraticCurveTo(hx, hy - R * 0.36, hx + R * 0.85, hy - R * 0.58); c.lineTo(hx + R * 0.7, hy - R * 0.64); c.lineTo(hx - R * 0.7, hy - R * 0.64); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#e3b23c"; c.lineWidth = Li; c.beginPath(); c.moveTo(hx, hy - R * 1.08); c.lineTo(hx + R * 0.13, hy - R * 1.0); c.lineTo(hx + R * 0.1, hy - R * 0.84); c.lineTo(hx, hy - R * 0.78); c.lineTo(hx - R * 0.1, hy - R * 0.84); c.lineTo(hx - R * 0.13, hy - R * 1.0); c.closePath(); c.fill(); c.stroke(); c.lineWidth = L; c.restore(); }
  if (hat === "cap") { c.fillStyle = HC; c.beginPath(); c.arc(hx, hy - R * 0.45, R * 0.98, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(hx + R * 0.7, hy - R * 0.48, R * 0.55, R * 0.14, 0, 0, 7); c.fill(); c.stroke(); }
  // ---- front arms
  for (const sd of [-1, 1]) if (front(sd)) drawArm(sd);
  c.restore();
}
function shadeHex(hex: string, k: number) { const n = parseInt(hex.replace("#", ""), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; const f = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(r)},${f(g)},${f(b)})`; }

function burn(c: CanvasRenderingContext2D, L: number, p: any) { if (!p.burn) return; c.save(); c.shadowColor = "#ff4a1c"; c.shadowBlur = 46; c.strokeStyle = "#ff5a2a"; c.lineWidth = L * 0.62; c.stroke(); c.stroke(); c.shadowBlur = 0; c.strokeStyle = "#ffd08a"; c.lineWidth = L * 0.22; c.stroke(); c.restore(); }
