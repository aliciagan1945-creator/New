// The calico cat, the rider's bike + gloves, and the neighbours (white round heads, Filipino street clothes).
import { THREE, canvas, mat, wall, wood, texMat, add, box, cyl, ball, torus, tube, limb, group, outline, mesh, TX, mottle, clamp, lerp } from './kit.js';
const fur = (g, w, h, s) => { mottle(g, w, h, s, 500, 4, 22, .06); };
// ---------- cat ----------
function catHeadTex(eyes) { return canvas(1024, 512, (g, w, h) => { // front of the face is u=.25
  const W = '#f7f1ea', O = '#e2912f', B = '#5b3a2a', cx = 256; g.fillStyle = W; g.fillRect(0, 0, w, h);
  const blob = (c, p) => { g.fillStyle = c; g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; g.quadraticCurveTo(...a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); g.fill(); };
  g.fillStyle = O; g.fillRect(cx + 26, 0, w, 262); g.fillRect(0, 0, cx - 26, 262); blob(O, [[cx + 20, 0], [cx + 18, 150], [cx + 90, 270], [cx + 190, 290], [cx + 260, 262], [cx + 260, 0]]);
  blob(O, [[cx - 20, 0], [cx - 20, 170], [cx - 90, 285], [cx - 200, 300], [cx - 260, 262], [cx - 260, 0]]);
  blob(O, [[430, 200], [520, 320], [640, 300], [760, 326], [880, 290], [1030, 310], [1030, 100], [430, 100]]);
  g.fillStyle = B; g.fillRect(560, 0, 470, 196); g.fillRect(0, 0, cx - 46, 150); blob(B, [[500, 0], [520, 170], [640, 232], [780, 214], [900, 238], [1030, 200], [1030, 0]]); blob(B, [[0, 0], [0, 205], [90, 222], [190, 190], [cx - 34, 60], [cx - 30, 0]]);
  g.fillStyle = W; blob(W, [[cx - 24, 0], [cx - 40, 170], [cx - 110, 300], [cx - 150, 420], [cx + 150, 420], [cx + 110, 300], [cx + 38, 170], [cx + 24, 0]]);
  fur(g, w, h, 11);
  const eye = s => { const x = cx + s * 66, y = 258; g.lineCap = 'round'; if (eyes === 'open' || eyes === 'wide') { const k = eyes === 'wide' ? 1.18 : 1; g.fillStyle = '#160d08'; g.beginPath(); g.ellipse(x, y, 37 * k, 40 * k, 0, 0, 7); g.fill(); const q = g.createRadialGradient(x, y + 10, 4, x, y, 34); q.addColorStop(0, '#c9ef62'); q.addColorStop(.7, '#6fae2c'); q.addColorStop(1, '#34641a'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, 31 * k, 34 * k, 0, 0, 7); g.fill(); g.fillStyle = '#0b0705'; g.beginPath(); g.ellipse(x, y, eyes === 'wide' ? 10 : 14, 24, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 11, y - 13, 9, 10, 0, 0, 7); g.fill(); }
    else { g.strokeStyle = '#2a1710'; g.lineWidth = 9; g.beginPath(); if (eyes === 'happy') g.arc(x, y + 14, 27, Math.PI * 1.12, Math.PI * 1.88); else { g.moveTo(x - s * 26, y - 14); g.lineTo(x + s * 6 - s * 26 + s * 0, y - 14); g.moveTo(x + s * 28, y - 18); g.lineTo(x - s * 22, y + 2); g.lineTo(x + s * 28, y + 16); } g.stroke(); } };
  eye(-1); eye(1); g.fillStyle = '#d9818a'; g.beginPath(); g.moveTo(cx - 13, 296); g.lineTo(cx + 13, 296); g.lineTo(cx, 311); g.fill();
  g.strokeStyle = '#3a211a'; g.lineWidth = 5; if (eyes === 'happy' || eyes === 'wide') { g.fillStyle = '#8c2f33'; g.beginPath(); g.ellipse(cx, 334, eyes === 'wide' ? 18 : 22, eyes === 'wide' ? 24 : 16, 0, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(cx - 30, 318); g.quadraticCurveTo(cx - 14, 334, cx, 314); g.quadraticCurveTo(cx + 14, 334, cx + 30, 318); g.stroke();
  g.lineWidth = 2.5; g.strokeStyle = 'rgba(70,50,40,.75)'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx + s * 60, 312 + i * 9); g.lineTo(cx + s * 150, 296 + i * 20); g.stroke(); }
}); }
export function makeCat() {
  const root = group(), white = mat('#f7f1ea'), org = mat('#e2912f'), brn = mat('#5b3a2a'), pink = mat('#e59a97');
  const bodyT = canvas(1024, 512, (g, w, h) => { g.fillStyle = '#f7f1ea'; g.fillRect(0, 0, w, h); const e = (c, x, y, a, b, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }; e('#e2912f', 215, 250, 120, 270, .12); e('#e2912f', 420, 260, 70, 220, -.1); e('#e2912f', 610, 330, 70, 120); e('#e2912f', 930, 330, 70, 120); e('#5b3a2a', 190, 215, 58, 66); e('#5b3a2a', 395, 300, 46, 60); e('#5b3a2a', 280, 100, 60, 46); e('#5b3a2a', 60, 300, 40, 60); fur(g, w, h, 12); });
  const bm = texMat(bodyT), body = group(root);
  add(body, ball(.096, bm, .95, .82), -.016, .084, 0); add(body, ball(.042, bm, 1.1, 1.0), -.07, .05, .02); const chest = add(body, ball(.066, bm, 1.35, .95), .004, .148, -.012);
  const tail = add(body, tube([[.04, .03, .05], [.078, .03, .045], [.09, .035, 0], [.08, .04, -.04]], .015, org)); 
  for (const s of [-1, 1]) add(body, ball(.028, white, .8, 1.3), s * .035, .02, -.068);
  const head = group(root, 0, .245, -.01), mats = {}; for (const e of ['open', 'wide', 'shut', 'happy']) mats[e] = texMat(catHeadTex(e));
  const hm = add(head, ball(.082, mats.open, .92, .95));
  for (const s of [-1, 1]) { const c = s < 0 ? brn : org, e = group(head, s * .05, .064, 0); e.rotation.set(-.12, 0, -s * .38); const o = add(e, cyl(.03, .054, c, .004, 14), 0, .018, 0); o.scale.z *= .55; const n = add(e, cyl(.02, .044, pink, .002, 12), 0, .014, .011); n.scale.z *= .4; n.userData.noInk = true; }
  const collar = add(root, torus(.052, .009, mat('#c92a2a', { rough: .5 })), 0, .188, -.012, Math.PI / 2); add(root, ball(.013, mat('#f1c232', { rough: .3, metal: .6 })), 0, .172, -.066);
  outline(root, 1.7);
  return { root, head, body, chest, face: e => { hm.material = mats[e]; } };
}
// ---------- bike (origin = steering axis at bar height) ----------
export function makeBike() {
  const root = group(), steer = group(root), blk = mat('#17191d', { rough: .28, metal: .55 }), chr = mat('#d9dce0', { rough: .18, metal: .9 }), red = mat('#d3130f', { rough: .3, metal: .15 }), grip = mat('#a0601f', { rough: .6 }), glove = mat('#fbf5ea', { rough: .7 }), sleeve = mat('#6b4a2c');
  add(steer, tube([[-.29, .035, .10], [-.2, .045, .05], [-.145, .03, .015], [-.115, -.045, 0], [-.06, -.075, 0], [0, -.078, 0], [.06, -.075, 0], [.115, -.045, 0], [.145, .03, .015], [.2, .045, .05], [.29, .035, .10]], .0115, blk, 70));
  for (const s of [-1, 1]) {
    add(steer, limb([s * .19, .046, .055], [s * .32, .03, .118], .0185, grip)); add(steer, limb([s * .168, .042, .03], [s * .195, .046, .057], .022, mat('#1c1410')));
    add(steer, limb([s * .16, .052, .02], [s * .225, .035, .012], .005, blk));
    add(steer, ball(.009, chr), s * .145, .045, .012);
    const h = group(steer, s * .285, .045, .105); add(h, ball(.046, glove, .82, .95)); for (let i = 0; i < 4; i++) add(h, ball(.02, glove, .9, 1.25), s * (-.034 + i * .021), -.004 - i * .002, -.036 + i * .008); add(h, ball(.021, glove, .8, 1.5), -s * .034, -.012, .02); add(h, ball(.036, glove, .8, .9), s * .03, -.008, .03); outline(h, 2.2);
    add(steer, limb([s * .305, .02, .15], [s * .43, -.16, .42], .03, sleeve));
  }
  // basket: open, tapered, woven
  const bk = group(steer, 0, -.075, -.17), wv = texMat(TX.weave, { side: THREE.DoubleSide, color: '#ffdf96', emissive: '#7a4a10', emissiveIntensity: .32, bumpMap: TX.weave, bumpScale: 1.2 }), W = .175, D = .125, H = .165, k = .8, P = [];
  const N = 40, vs = [], uv = [], ix = []; const rr = a => { const c = Math.cos(a), s = Math.sin(a), p = 6; return Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), -1 / p); };
  for (let j = 0; j <= 4; j++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, q = rr(a), t = j / 4, sc = lerp(k, 1, t); vs.push(Math.cos(a) * q * W * sc, t * H - H * .62, Math.sin(a) * q * D * sc); uv.push(i / N * 4, t); if (j < 4 && i < N) { const o = j * (N + 1) + i; ix.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(ix); bg.computeVertexNormals(); add(bk, mesh(bg, wv));
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, q = rr(a); P.push([Math.cos(a) * q * W, H * .38, Math.sin(a) * q * D]); } add(bk, tube(P, .0085, mat('#d9a548'), 80)); add(bk, box(W * 1.6, .006, D * 1.6, wv), 0, -H * .6, 0);
  // stem, fork, wheel
  add(steer, cyl(.017, .05, chr), 0, -.09, 0); add(steer, cyl(.0165, .11, blk), 0, -.15, .004); add(steer, cyl(.021, .02, chr), 0, -.205, .006);
  add(steer, cyl(.021, .16, red, .034), 0, -.285, 0); add(steer, box(.075, .03, .05, red), 0, -.345, 0); for (const s of [-1, 1]) { add(steer, limb([s * .028, -.33, 0], [s * .042, -.72, -.09], .013, red)); add(steer, box(.014, .05, .02, blk), s * .05, -.38, -.01); }
  const wheel = add(steer, group(null), 0, -.72, -.09); add(wheel, torus(.3, .022, mat('#8a5a24')), 0, 0, 0, 0, Math.PI / 2, 0); add(wheel, torus(.28, .008, chr), 0, 0, 0, 0, Math.PI / 2, 0);
  const cat = makeCat(); bk.add(cat.root); cat.root.position.set(.012, -.082, -.012); bk.scale.setScalar(1.27); bk.position.y = -.098; bk.position.z = -.2; cat.root.scale.setScalar(.92);
  return { root, steer, basket: bk, wheel, cat };
}
// ---------- neighbours ----------
export function faceTex(f) { return canvas(1024, 512, (g, w, h) => { g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, w, h); const cx = 256, cy = 262; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of [-1, 1]) { const x = cx + s * 44, y = cy - 6; g.fillStyle = 'rgba(240,120,120,.42)'; g.beginPath(); g.ellipse(cx + s * 72, cy + 32, 20, 12, 0, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#17110f'; g.lineWidth = 7;
    if (f.eyes === 'happy') { g.beginPath(); g.arc(x, y + 8, 15, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else if (f.eyes === 'shock') { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 19, 23, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#17110f'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } else { g.beginPath(); g.ellipse(x, y, 11, 17, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, y - 7, 4, 0, 7); g.fill(); }
    g.lineWidth = f.brow || 6; g.strokeStyle = f.browC || '#17110f'; g.beginPath(); const u = f.eyes === 'shock' ? -44 : f.eyes === 'angry' ? -28 : -34; g.moveTo(x - s * 17, y + u + (f.eyes === 'angry' ? 12 : 0)); g.lineTo(x + s * 17, y + u + (f.eyes === 'shock' ? 8 : 2)); g.stroke();
    if (f.glasses) { g.lineWidth = 5; g.strokeStyle = '#3b2a1c'; g.beginPath(); g.arc(x, y, 29, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 16, y); g.lineTo(cx + 16, y); g.stroke(); } }
  g.strokeStyle = '#17110f'; g.lineWidth = 6; const my = cy + 46; if (f.mouth === 'o') { g.fillStyle = '#5b1717'; g.beginPath(); g.ellipse(cx, my + 4, 15, 21, 0, 0, 7); g.fill(); g.stroke(); } else { g.fillStyle = '#7a1f1f'; g.beginPath(); g.moveTo(cx - 26, my - 8); g.quadraticCurveTo(cx, my + 44, cx + 26, my - 8); g.quadraticCurveTo(cx, my + 2, cx - 26, my - 8); g.fill(); g.stroke(); g.fillStyle = '#ef7d7d'; g.beginPath(); g.ellipse(cx, my + 12, 9, 6, 0, 0, 7); g.fill(); }
  if (f.stache) { g.fillStyle = f.stache; g.beginPath(); g.moveTo(cx, my - 24); g.quadraticCurveTo(cx - 40, my - 32, cx - 46, my - 6); g.quadraticCurveTo(cx - 20, my - 10, cx, my - 14); g.quadraticCurveTo(cx + 20, my - 10, cx + 46, my - 6); g.quadraticCurveTo(cx + 40, my - 32, cx, my - 24); g.fill(); }
}); }
export function cloth(fn, rep) { return texMat(canvas(256, 256, fn, { rep: rep || [1, 1] }), { side: THREE.DoubleSide }); }
export const plaid = (a, b, c) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = b; g.globalAlpha = .55; g.fillRect(i * 64 + 8, 0, 22, h); g.fillRect(0, i * 64 + 8, w, 22); g.globalAlpha = .9; g.fillStyle = c; g.fillRect(i * 64 + 44, 0, 4, h); g.fillRect(0, i * 64 + 44, w, 4); } g.globalAlpha = 1; };
export const floral = (a, cs) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 25; i++) { const x = (i % 5) * 51 + 26 + (i % 2) * 8, y = (i / 5 | 0) * 51 + 26; g.fillStyle = cs[i % cs.length]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 9, y + Math.sin(k * 1.257) * 9, 7, 0, 7); g.fill(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } };
// o: {top, pants, skirt, sleeve, arms:[[lx,ly],[rx,ry]] hand targets, face, hat(head,mats), h}
// supplied cartoon heads, used as cut-out cards on the 3D bodies: [file, height in m, chin position from the bottom of the picture 0..1, sideways shift]
const HEADS = { salamin: [.80, .02, 0], mvp: [.86, .02, 0], ngiti: [.80, .02, 0], ginang: [.90, .13, .06] }, headTex = {};
await Promise.all(Object.keys(HEADS).map(async k => { const t = await new THREE.TextureLoader().loadAsync(`heads/${k}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; headTex[k] = t; }));
function headCard(k) { const [h, chin, dx] = HEADS[k], t = headTex[k], w = h * t.image.width / t.image.height, m = new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: .85, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .1 }); const o = mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(dx, h * (.5 - chin), 0); o.userData.noInk = true; o.receiveShadow = false; const g = group(); g.add(o); return g; }
const front = (base, fn) => texMat(canvas(1024, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); fn(g, 256, h); })); // x = 256 is the middle of the chest
export const JERSEY = front('#6a35a8', (g, x) => { g.fillStyle = '#ffd23a'; g.fillRect(x - 172, 0, 20, 512); g.fillRect(x + 152, 0, 20, 512); g.font = '88px Lilita'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#1c120d'; g.strokeText('MVP', x, 300); g.fillText('MVP', x, 300); });
export const BARONG = front('#e2cf9f', (g, x) => { g.strokeStyle = '#9a7c46'; g.lineWidth = 4; for (const s of [-1, 1]) { g.strokeRect(x + s * 66 - 24, 100, 48, 330); for (let i = 0; i < 6; i++) { g.save(); g.translate(x + s * 66, 130 + i * 54); g.rotate(Math.PI / 4); g.strokeRect(-13, -13, 26, 26); g.restore(); } } g.beginPath(); g.moveTo(x, 60); g.lineTo(x, 330); g.stroke(); g.fillStyle = '#a98a55'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, 130 + i * 60, 7, 0, 7); g.fill(); } });
export const TERNO = front('#ead9b0', (g, x) => { g.fillStyle = '#6fa777'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 70 + q * 15, 180 + i * 76, 19, 12, q * .7, 0, 7); g.fill(); } g.fillStyle = '#b9b6a8'; g.beginPath(); g.moveTo(x - 40, 60); g.lineTo(x + 40, 60); g.lineTo(x, 260); g.fill(); });
export function person(o) {
  const root = group(), k = (o.h || 1.68) / 1.68, r = group(root); r.scale.setScalar(k);
  const top = o.top?.isMaterial ? o.top : mat(o.top || '#fff'), pants = mat(o.pants || '#2b2b33'), blk = mat('#1b1512'), shoe = mat(o.shoe || '#3a2a20'), hand = mat(o.skin || '#fbfaf7'), sl = o.sleeve ? mat(o.sleeve) : blk;
  const body = add(r, ball(.2, top, 1.38, .72), 0, .83, 0); const low = o.low ? mat(o.low) : top; add(r, cyl(.175, .2, low, .15), 0, .68, 0).scale.z *= .74;
  if (o.skirt) add(r, cyl(.27, .52, low, .16, 24), 0, .5, 0).scale.z *= .8; else add(r, cyl(.17, .2, pants, .17), 0, .55, 0).scale.z *= .74;
  for (const s of [-1, 1]) { const st = (o.stride || 0) * s; add(r, limb([s * .085, .5, 0], [s * .1, .06, st], o.skirt ? .03 : .045, o.skirt || o.shorts ? blk : pants)); add(r, ball(.075, shoe, .6, 1.5), s * .11, .045, st + .03); }
  const A = o.arms || [[-.38, .7], [.38, .7]]; A.forEach((h, i) => { const s = i ? 1 : -1, sh = [s * .17, .98, 0], H = [h[0], h[1], h[2] || .06], e = [(sh[0] + H[0]) / 2 + s * .05, (sh[1] + H[1]) / 2 - .05, .02]; add(r, limb(sh, e, .036, sl)); add(r, ball(.036, sl), ...e); add(r, limb(e, H, .032, o.long ? sl : blk)); add(r, ball(.068, hand), ...H); });
  if (o.card) { add(r, cyl(.05, .1, hand), 0, 1.07, 0); const c = headCard(o.card); c.position.set(0, 1.07, .03); r.add(c); root.userData.card = c; o.extra && o.extra(r); outline(r, 2.6); return root; }
  const head = group(r, 0, 1.36, 0), ft = faceTex(o.face || {}), hm = add(head, ball(.29, texMat(ft, { roughness: .75, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: .16 }), .97, .93)); if (o.tilt) head.rotation.z = o.tilt; o.hat && o.hat(head); if (o.turn) head.rotation.y = o.turn;
  o.extra && o.extra(r); outline(r, 2.6); return root;
}
// hats and hair
export const HAT = {
  hair: (c, tuft = 1) => h => { const m = mat(c); const o = add(h, ball(.3, m, .8, .95), 0, .075, -.06); for (let i = 0; i < 6 * tuft; i++) add(h, ball(.075, m, .8), Math.cos(i * 1.05) * .15, .24 + Math.sin(i * 2) * .02, .05 + Math.sin(i * 1.05) * .12); },
  cap: c => h => { const m = mat(c); add(h, ball(.302, m, .72, .97), 0, .095, -.02); add(h, cyl(.19, .02, m), 0, .13, .24, .15).scale.z *= .8; },
  salakot: h => { const m = mat('#d9b26a', { tex: 'wood' }); add(h, cyl(.46, .26, m, .02, 28), 0, .27, 0); add(h, torus(.45, .014, mat('#8b5a24')), 0, .145, 0, Math.PI / 2); },
  buri: h => { const m = mat('#e4c37c', { tex: 'wood' }); add(h, cyl(.44, .025, m, .44, 28), 0, .16, 0); add(h, cyl(.24, .17, m, .2, 24), 0, .24, 0); add(h, cyl(.243, .045, mat('#b03a2e')), 0, .19, 0); },
  bun: c => h => { const m = mat(c); add(h, ball(.302, m, .82, .95), 0, .07, -.06); add(h, ball(.12, m), 0, .33, -.08); },
  curlers: h => { const m = mat('#3a2418'); add(h, ball(.3, m, .82, .95), 0, .075, -.06); for (let i = 0; i < 7; i++) { const a = -1.1 + i * .366; add(h, cyl(.045, .13, mat(i % 2 ? '#ff7fb0' : '#7fd0ff')), Math.sin(a) * .27, Math.cos(a) * .25 + .06, .07, 0, 0, Math.PI / 2 - a); } },
  police: h => { const m = mat('#1f3d2e'); add(h, cyl(.25, .1, m, .3), 0, .2, 0); add(h, cyl(.31, .05, m), 0, .27, 0); add(h, cyl(.2, .02, mat('#111')), 0, .16, .2, .25).scale.z *= .7; add(h, ball(.035, mat('#f1c232', { metal: .7, rough: .3 })), 0, .22, .26); },
  helmet: c => h => { const m = mat(c, { rough: .25 }); add(h, ball(.335, m, .92, 1), 0, .07, -.045); add(h, torus(.31, .022, mat('#e8f5e8')), 0, .02, .05, -.25).scale.y *= .95; add(h, cyl(.24, .02, m), 0, .17, .24, .35).scale.z *= .6; },
  towel: c => h => { const m = mat(c); add(h, torus(.262, .06, m), 0, .14, -.01, Math.PI / 2 - .12); add(h, ball(.27, mat('#231a16'), .78, .95), 0, .1, -.03); add(h, box(.09, .2, .03, m), .25, .02, -.12, 0, 0, .3); },
  apronhat: h => { const m = mat('#ffffff'); add(h, ball(.31, m, .66, .97), 0, .13, -.04); add(h, torus(.27, .035, mat('#e5484d')), 0, .11, -.02, Math.PI / 2); },
  hard: h => { const m = mat('#ffc21a', { rough: .4 }); add(h, ball(.31, m, .78, .97), 0, .09, -.01); add(h, cyl(.34, .025, m), 0, .1, .02); add(h, box(.05, .04, .5, m), 0, .32, 0); },
  grey: h => { const m = mat('#c9c6c1'); add(h, ball(.3, m, .8, .92), 0, .06, -.07); add(h, ball(.11, m), 0, .3, -.12); },
};

// ---------- flying chickens ----------
export function makeChicken(c) {
  const root = group(), m = mat(c.body), w = mat(c.wing, { side: THREE.DoubleSide }), t = mat(c.tail, { side: THREE.DoubleSide }), red = mat('#d3201c', { rough: .5 }), yel = mat('#f0a92a'), blk = mat('#140d0a');
  add(root, ball(.17, m, .92, 1.3)); add(root, ball(.12, m, 1.15, 1), 0, .13, .15); add(root, ball(.088, m, 1.05), 0, .27, .2);
  for (let i = 0; i < 4; i++) add(root, ball(.033, red, 1.25, .8), 0, .372 - i * i * .006, .255 - i * .042); add(root, ball(.028, red, 1.6, .8), 0, .19, .285);
  const bk = add(root, cyl(.028, .09, yel, .002, 10), 0, .265, .31, Math.PI / 2); for (const s of [-1, 1]) { const e = add(root, ball(.024, mat('#fff')), s * .062, .295, .245); e.userData.noInk = true; const p = add(root, ball(.013, blk), s * .078, .297, .258); p.userData.noInk = true; }
  const fan = (n, len, wd, mt) => { const g = group(); for (let i = 0; i < n; i++) { const s = new THREE.Shape(); s.moveTo(-wd * .3, 0); s.quadraticCurveTo(-wd, len * .7, 0, len); s.quadraticCurveTo(wd, len * .7, wd * .3, 0); g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }), mt)); } return g; };
  const tail = fan(6, .32, .05, t); tail.children.forEach((f, i) => { f.rotation.set(-.55 - i * .1, 0, (i - 2.5) * .16); }); tail.position.set(0, .06, -.17); root.add(tail);
  const wings = [-1, 1].map(s => { const g = group(root, s * .13, .07, .03), f = fan(6, .36, .062, w); f.children.forEach((q, i) => { q.rotation.set(Math.PI / 2, 0, 0); q.scale.y = 1 - i * .1; const h = new THREE.Group(); f.add(h); h.add(q); h.rotation.y = s * (Math.PI / 2 + .28 - i * .24) ; q.rotation.set(Math.PI / 2, 0, 0); }); f.position.y = .01; g.add(f); return g; });
  const legs = [-1, 1].map(s => { const g = group(root, s * .06, -.13, -.02); add(g, limb([0, 0, 0], [0, -.13, -.05], .012, yel)); for (const a of [-.5, 0, .5]) add(g, limb([0, -.13, -.05], [a * .07, -.165, .0], .009, yel)); return g; });
  outline(root, 1.8); return { root, flap: (t, k = 1) => { const a = Math.sin(t * 2 * Math.PI * 8.5); wings[0].rotation.z = -(a * .95 + .25) * k; wings[1].rotation.z = (a * .95 + .25) * k; legs.forEach((l, i) => l.rotation.x = .5 + .45 * Math.sin(t * 38 + i * 2)); tail.rotation.x = .12 * a; } };
}
