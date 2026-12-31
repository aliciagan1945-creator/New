import * as E from './engine.js';
import { shots, CUTS, fits, FPS, H } from './shots.js';
window.fits = fits;
window.boot = async (w, h) => { await E.init(w, h); return true; };
export function renderAt(t, frame, fast) { // same t, same picture
  let n = 0; while (n < shots.length - 1 && t >= CUTS[n + 1] - 1e-4) n++; const s = shots[n], K = fast ? 1 : (s.K ? s.K(t) : 1), sh = (s.shutter ? s.shutter(t) : .65) / FPS; const t0 = CUTS[n], t1 = CUTS[n + 1] - 1e-3;
  E.clearAcc(); E.setEnv(s.env(t)); for (let i = 0; i < K; i++) { const q = Math.min(t1, Math.max(t0, K > 1 ? t + (i / K - .5) * sh : t)); E.begin(); s.draw(q); E.setCam(s.cam(q)); E.drawPass(E.rt, true); E.addAcc(1 / K); } E.finish(frame);
}
window.shot = (f, fast) => { renderAt((f + 1) / FPS, f, fast); // the original's first frame carries the time stamp 1/60 s
  return E.renderer.domElement.toDataURL('image/jpeg', .97).slice(23); };
window.ready = true;
