// action.js: the action layer on top of stick3d.js. You do not edit stick3d.js; this file adds to it.
//  1. Fight poses: guard, jab, cross, uppercut, kick, block, dodge, hit, stagger, knockout, victory.
//  2. Time warp: slow motion and fast forward, written in episode.js as  warp: [[from, to, speed], ...]
//     from/to are STORY seconds (the times the shots use) or spoken words; speed 0.25 = four times slower, 3 = three times faster.
// It also runs in Node (scripts/sync.mjs loads it) so stills, length and sound follow the warp.
(function () {
  const W = typeof window !== "undefined" ? window : globalThis;

  // ---------------------------------------------------------------- time warp
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  function timeOf(x, after) {
    if (typeof x === "number") return x;
    const m = String(x).match(/^(.*?)(>?)\s*([+-]\s*\d*\.?\d+)?$/), off = m[3] ? parseFloat(m[3].replace(/\s/g, "")) : 0, key = m[1].trim();
    if (key[0] === "@") return parseFloat(key.slice(1)) + off;
    const words = ((W.WORDS && W.WORDS.words) || []), p = key.split(/\s+/).map(norm).filter(Boolean);
    const k = words.findIndex((w, j) => w.a >= after - 0.06 && p.every((q, i) => words[j + i] && norm(words[j + i].w) === q));
    if (k < 0) throw new Error(`warp: the words "${key}" are not spoken after ${after.toFixed(2)} s`);
    return (m[2] ? words[k + p.length - 1].b : words[k].a) + off;
  }
  let cache = null, cacheKey = null;
  function segs() {
    const ep = W.EPISODE || {}, raw = ep.warp || [], key = JSON.stringify(raw) + (W.WORDS ? W.WORDS.duration : "");
    if (key === cacheKey) return cache;
    let prev = 0; const out = [];
    for (const [a0, b0, k] of raw) {
      const a = timeOf(a0, prev), b = timeOf(b0, a);
      if (!(b > a) || !(k > 0)) throw new Error(`warp: [${a0}, ${b0}, ${k}] needs from < to and a speed above 0`);
      if (a < prev - 1e-6) throw new Error(`warp: parts overlap or are out of order at ${a0}`);
      out.push([a, b, k]); prev = b;
    }
    cacheKey = key; cache = out; return out;
  }
  /** video seconds -> story seconds */
  function story(v) {
    let s = 0, vv = 0;
    for (const [a, b, k] of segs()) {
      if (v < vv + (a - s)) return s + (v - vv);
      vv += a - s; s = a; const L = (b - a) / k;
      if (v < vv + L) return a + (v - vv) * k;
      vv += L; s = b;
    }
    return s + (v - vv);
  }
  /** story seconds -> video seconds */
  function video(t) {
    let s = 0, vv = 0;
    for (const [a, b, k] of segs()) {
      if (t < a) return vv + (t - s);
      vv += a - s; s = a;
      if (t < b) return vv + (t - a) / k;
      vv += (b - a) / k; s = b;
    }
    return vv + (t - s);
  }

  // ---------------------------------------------------------------- fight poses
  // Same coordinates as stick3d.js: hands in chest space (x- = right hand, y up from the shoulders, z+ forward), feet f* in body space.
  const S3 = W.Stick3D;
  if (S3 && S3.POSE) {
    const sin = Math.sin;
    const R_ = (x, y, z, ex = -0.6, ey = -0.8, ez = 0, shape) => Object.assign({ rx: x, ry: y, rz: z, erx: ex, ery: ey, erz: ez, busyR: 1 }, shape ? { $R: shape } : {});
    const L_ = (x, y, z, ex = 0.6, ey = -0.8, ez = 0, shape) => Object.assign({ lx: x, ly: y, lz: z, elx: ex, ely: ey, elz: ez, busyL: 1 }, shape ? { $L: shape } : {});
    const guardR = () => R_(-0.09, 0.1, 0.24, -0.7, -0.9, 0, "fist"), guardL = () => L_(0.11, 0.13, 0.27, 0.7, -0.9, 0, "fist");
    const stance = { frz: -0.13, flz: 0.15, frx: -0.13, flx: 0.11 };
    Object.assign(S3.POSE, {
      guard: (t, s) => ({ ...guardR(), ...guardL(), ...stance, lean: 0.1, twist: 0.12, hy: -0.03 + sin(t * 7 + s) * 0.012, hp: 0.08 }),
      jab: () => ({ ...guardR(), ...L_(0.05, 0.12, 0.62, 0.3, -0.3, 0, "fist"), ...stance, lean: 0.16, twist: 0.3, hy: -0.03, hp: 0.06 }),
      cross: () => ({ ...R_(-0.04, 0.1, 0.64, -0.3, -0.3, 0, "fist"), ...guardL(), ...stance, frp: 0.35, lean: 0.22, twist: -0.42, hy: -0.04, hp: 0.06 }),
      uppercut: () => ({ ...R_(-0.02, 0.48, 0.5, -0.4, -0.9, 0.2, "fist"), ...guardL(), ...stance, lean: -0.08, twist: -0.3, hy: 0.02, hp: -0.12 }),
      kick: (t, s) => ({ ...guardR(), ...guardL(), frx: -0.06, frz: 0.62, fry: 0.55, frp: -0.4, flx: 0.1, flz: -0.06, lean: -0.32, twist: 0.25, hp: 0.12 }),
      block: () => ({ ...R_(-0.06, 0.24, 0.2, -0.7, -0.5, 0.4, "fist"), ...L_(0.06, 0.26, 0.21, 0.7, -0.5, 0.4, "fist"), ...stance, lean: -0.06, hp: 0.22, hy: -0.04, sh: 0.03 }),
      dodge: () => ({ ...guardR(), ...guardL(), ...stance, side: -0.26, hx: 0.08, hy: -0.12, lean: 0.18, hp: 0.1 }),
      hit: (t, s) => ({ ...R_(-0.34, 0.12, -0.06, -1, 0, 0, "open"), ...L_(0.34, 0.18, -0.06, 1, 0, 0, "open"), lean: -0.32, hp: -0.34, hr: 0.22, twist: 0.25, frz: 0.1, flz: -0.12 }),
      stagger: (t, s) => ({ ...R_(-0.3, -0.05 + sin(t * 9 + s) * 0.06, 0.08, -1, -0.3, 0, "open"), ...L_(0.3, -0.02 + sin(t * 8 + s + 2) * 0.06, 0.08, 1, -0.3, 0, "open"), lean: -0.12 + sin(t * 5 + s) * 0.08, side: sin(t * 4 + s) * 0.14, hr: sin(t * 6 + s) * 0.18, frx: -0.16, flx: 0.16 }),
      knockout: () => ({ ...R_(-0.32, -0.1, 0.05, -1, 0, 0, "open"), ...L_(0.32, -0.05, 0.05, 1, 0, 0, "open"), lie: 1, hp: 0.5, hr: 0.25, frx: -0.14, flx: 0.14 }),
      victory: (t, s) => ({ ...R_(-0.24, 0.42, 0.06, -1, 0, 0, "fist"), ...L_(0.14, -0.36, 0.04, 1, 0, -0.15), lean: -0.1, hp: -0.18, frx: -0.13, flx: 0.13, hop: Math.max(0, sin(t * 6 + s)) * 0.05 }),
    });
  }

  W.Action = { story, video, segs, timeOf };
})();
