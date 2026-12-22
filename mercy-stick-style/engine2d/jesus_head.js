// JESUS head, traced 1:1 from the reference (V2 "He loves you by grace", t = 18.00 s, 720x1280 frame).
// Every coordinate below is a reference-frame pixel, measured from zoomed crops and pixel scans
// (see analysis/jesus_head_measurements.md). The design space is 720 px wide, so 1 ref px = 1 design px.
// Anchor JA = (390, 690) = eye line / face centre; the rig pins it to F + (3, 1).
// Layers: hair mass (drawn BEHIND the body and the near arm) → right lock → face window → blush, nose
//         → ear → eyes, brows → beard (moustache band, mouth).
import { INK, ink, ell } from './paint.js';

// ---------- smooth outlines through measured points (Catmull-Rom → cubic Bézier)
function crTo(p, pts) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(i - 1, 0)], b = pts[i], d = pts[i + 1], e = pts[Math.min(i + 2, pts.length - 1)];
    p.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
}
// runs = arrays of points; each run starts where the previous one ended (that joint is a sharp corner)
export function spl(runs, close = true) {
  const p = new Path2D(); p.moveTo(runs[0][0][0], runs[0][0][1]);
  for (const r of runs) crTo(p, r);
  if (close) p.closePath();
  return p;
}
function sl(c, runs, col, w) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w;
  c.stroke(spl(Array.isArray(runs[0][0]) ? runs : [runs], false)); c.restore();
}

// ---------- measured colours
const C = {
  hair: '#7d502d', hairLow: '#6f4428', line: '#2c0e02', lineSoft: '#5a3216', hl: '#c4936a', hlCore: '#dcaa82',
  lock: '#5f3c28', beard: '#643f28', moustache: '#77503a', skin: '#f8cb9e', blush: 'rgba(214,150,112,', nose: '#c0946a',
  ear: '#f6e0ca', earLine: '#c09a7e', eye: '#2a0b00', brow: '#1c0600', mouth: '#f3c5ae', mouthTop: '#1e0500', mouthBot: '#3a1406',
};

// ---------- traced shapes (outline centre lines)
const HAIR = spl([ // starts at the V-notch where the centre part meets the crown outline, runs clockwise
  [[392.5, 655.8], [396.5, 657.2], [400.5, 658.6], [404, 660.4], [407.2, 663.2], [409.8, 667], [411.8, 671.2], [413.2, 676], [413.9, 681], [413.9, 687], [413, 692.5], [411.8, 697.5], [410.2, 701], [408.6, 705]],
  [[408.6, 705], [406, 716], [402, 726], [392, 729], [378, 729], [366, 727]], // hidden behind the beard / neck
  [[366, 727], [362, 735], [358.5, 741], [355, 743.4]], // lock end (behind the near shoulder in the reference)
  [[355, 743.4], [352.5, 741.2]],
  [[352.5, 741.2], [350, 744], [346.5, 745.2], [343, 743.6], [340.2, 739.8]],
  [[340.2, 739.8], [336.5, 737.2], [332.5, 736], [329, 733.6]], // bottom edge of the big left lock → its tip
  [[329, 733.6], [331.2, 730.4], [333.4, 728], [335.4, 726], [337.3, 724], [339, 722.3]],
  [[339, 722.3], [338.1, 720], [337.2, 717], [337.2, 714], [338.2, 711.6], [339.6, 709.6], [341.5, 707.6], [343.2, 706]],
  [[343.2, 706], [345.2, 704.4]],
  [[345.2, 704.4], [345.2, 700], [344.3, 696.5], [343.4, 692], [343.2, 686], [343.4, 681], [344.3, 677.5], [345.6, 673.6], [347.4, 669.8], [349.4, 666],
    [351.4, 663], [353.6, 660.2], [356.2, 658.2], [359.5, 656.3], [363.5, 654.8], [368, 653.7], [373, 653.2], [378, 653.1], [383, 653.2], [387.4, 653.6], [390.4, 654.4], [392.5, 655.8]],
]);
const PART = [[392.2, 656.8], [392, 660], [392.2, 664], [392.6, 668]];
const STRONG = [ // ink-dark strand lines (pixel class L<45)
  [[390, 655.9], [385, 656.3], [379, 657.6], [374, 658.6], [370.5, 660], [367, 662], [365, 664], [363, 666], [361, 668], [360, 670], [359, 672], [358, 674], [357, 676], [356, 678], [355, 680], [354, 682], [353.5, 684]], // A
  [[390.5, 662], [383, 662.2], [378.5, 663.4], [375.5, 665.6], [373, 668], [371, 670], [369, 672], [367.4, 674], [366, 676], [365, 678]], // B
];
const SOFT = [ // softer brown strand lines (L 45-80)
  [[353.5, 684], [353, 688], [352.5, 692], [352, 696], [352.5, 700], [354, 703], [353.6, 708], [354, 713], [353.6, 720], [353.2, 726], [353.6, 731]], // A lower
  [[365, 678], [363.6, 680], [362.6, 682], [361.6, 684], [361, 686], [360.5, 688], [359.6, 690], [359, 692], [358.5, 694], [357.2, 696], [356.6, 698], [356, 700], [354.6, 703]], // B lower
  [[375, 662.4], [372, 664], [369.6, 666], [367.6, 668], [365.6, 670], [364, 672], [362.6, 674], [361.5, 676], [360.4, 678], [359.8, 680], [359, 682.5]], // C (shadow side of H1)
  [[378.5, 672.5], [375.5, 674.5], [373.2, 677], [371.6, 680], [370.2, 683]], // E, hugs the face
  [[393.5, 660], [396.8, 662], [397.6, 664], [399.5, 666], [401.5, 668], [403.5, 670], [404.6, 672], [405.4, 674], [405.3, 677], [405.8, 680]], // D3 right of the part
  [[401, 660.5], [403.6, 663], [405, 666], [407, 668], [408.3, 670.6]], // D4
];
const LOCK_LINES = [ // ink outlines that split the lower-left flow into locks
  [[345.2, 704.6], [343.5, 708], [343, 710], [342, 712], [340.6, 714], [340, 716], [340.5, 718], [341.5, 720], [343, 722], [344.5, 724], [345, 726], [344.2, 728], [343.6, 730], [343, 732], [342.6, 734], [342.6, 736.5]],
  [[352, 708.5], [350.5, 712], [349.5, 714], [348.2, 716], [347.6, 718], [347.1, 720], [347.4, 722], [347.2, 724.5], [348, 727], [348.6, 730], [350, 733], [351, 735]],
  [[346, 735.6], [348.5, 734.2], [351, 734.6], [353.5, 734]],
];
const HIGHLIGHTS = [
  [[380, 660], [375.5, 660], [371.5, 662], [368.5, 664], [366.5, 666], [364.5, 668], [362.8, 670], [361.5, 672], [360.5, 674], [359.5, 676], [358.5, 678], [357.7, 680], [356.8, 682], [356.5, 684], [356, 686.5]], // H1
  [[400.5, 664], [402.5, 666], [404.3, 668], [405.8, 670], [407, 672], [408, 674], [408.5, 677], [408.6, 681], [409, 685]], // H3
  [[350, 709.5], [348.6, 712], [347.5, 714], [346.6, 716], [346, 718.5]], // H4
];
const HL_DOTS = [[388.5, 658], [338.2, 714], [341, 724], [345, 733.8], [351.5, 736.2], [349, 738.2], [346, 740.2]];

const LOCK = spl([ // right lock, in front of the body (behind the beard); its top melts into the hair mass
  [[403, 696.5], [411.7, 697.3], [410.3, 701], [408.8, 704.6], [408.6, 707.6], [410.4, 710], [412, 712], [413, 714.5], [413.4, 717.5], [413, 720.5], [412.2, 722.6], [410.6, 724.4], [410.4, 727], [410.9, 730], [410.4, 733], [408.8, 735.4], [406.4, 736.6]],
  [[406.4, 736.6], [404.4, 734], [403.4, 732], [402, 730], [401, 728], [400, 726], [399.4, 724], [399.2, 720], [401.5, 712], [403, 696.5]],
]);
const LOCK_EDGE = [ // outline only on the visible sides (no line across the top)
  [[411.7, 697.3], [410.3, 701], [408.8, 704.6], [408.6, 707.6], [410.4, 710], [412, 712], [413, 714.5], [413.4, 717.5], [413, 720.5], [412.2, 722.6], [410.6, 724.4], [410.4, 727], [410.9, 730], [410.4, 733], [408.8, 735.4], [406.4, 736.6]],
  [[406.4, 736.6], [404.4, 734], [403.4, 732], [402, 730], [401, 728], [400, 726], [399.4, 724]],
];
const FACE = spl([ // small skin window; peak under the part, temple at the left, straight right cheek; bottom hidden by the beard
  [[371.6, 682], [372.2, 684], [373.4, 686], [374, 688.5], [373.9, 691], [373.3, 694], [373, 696.5], [373.6, 699], [374.2, 700.6], [375.2, 702.4], [377, 704.2], [381, 708.5], [394, 710.5], [404, 708.5], [405.4, 703.5]],
  [[405.4, 703.5], [405.5, 698], [405.5, 690], [405.3, 686], [405, 682.5], [404.2, 680], [403.4, 678], [402.2, 676], [401, 674], [399.5, 672], [397.4, 670], [395.4, 668.8], [392, 668.4],
    [388.6, 668.8], [385, 670], [381, 672], [378, 674], [375.5, 676], [374, 678], [372.4, 680], [371.6, 682]],
]);
const EAR = spl([
  [[372.4, 684.4], [369.6, 685.9], [367.6, 687.9], [366, 690.1], [365, 692.2], [364.6, 694.2], [364.9, 696.1], [365.9, 697.6], [367.6, 698.3], [370.4, 698.4], [373.2, 697.8]],
  [[373.2, 697.8], [373.6, 691], [372.4, 684.4]],
]);
const EAR_LINE = [[371, 689], [369.8, 691.5], [369.6, 694], [371.2, 696.3]];
const BEARD = spl([ // top edge = face bottom: dips under the near cheek (382,706), rises under the nose (394,702), dips again at 401-404
  [[365, 699.4], [367.6, 698.8], [371, 698.9], [373.6, 700], [375.3, 702.4], [377, 704.1], [379.5, 705.4], [382, 706.1], [384.5, 705.7], [386.5, 704.7], [388, 703.7], [389.5, 702.7], [391.5, 702.1],
    [394.5, 701.9], [397.5, 702], [398.9, 702.7], [400.1, 703.7], [402, 704.3], [404, 704.1], [405.6, 703.5]],
  [[405.6, 703.5], [406.6, 706.5], [407, 709.5], [406.3, 712.5], [405.2, 715], [403.6, 717.6], [401.5, 720.2], [399.2, 722.6], [396.4, 724.2], [392.5, 724.9], [388.5, 725.9], [384, 726.6],
    [378, 726.4], [371, 724.4], [365.2, 720.8], [361.2, 716.6], [360.6, 713.6], [361.2, 710.6], [362.4, 707.6], [363.6, 704], [365, 699.4]],
]);
const BROWS = [
  [[380.8, 681.5], [382.6, 680.2], [384.8, 679.2], [387, 679.1], [389, 679.8], [389.9, 680.6]],
  [[398.6, 681.2], [400, 680.4], [402, 680.5], [403.6, 681.1]],
];
const NOSE = [[395, 688.3], [395.2, 691.5], [395.8, 694], [396.6, 696.6], [397, 698.3]];

const JA = [390, 690];
function inJ(c, F, fn) { c.save(); c.translate(F[0] + 3 - JA[0], F[1] + 1 - JA[1]); fn(); c.restore(); }

// hair mass: drawn before the near arm and the body, so the shoulder hides the ends like in the reference
export function jesusHeadBack(c, F) {
  inJ(c, F, () => {
    ink(c, HAIR, {
      fill: C.hair,
      shade: C.hairLow, shadeFn: (x) => { const g = x.createLinearGradient(0, 712, 0, 746); g.addColorStop(0, 'rgba(111,68,40,0)'); g.addColorStop(1, C.hairLow); x.fillStyle = g; x.fillRect(320, 700, 100, 50); },
      detail: (x) => {
        for (const s of SOFT) sl(x, s, C.lineSoft, 1.3);
        for (const s of HIGHLIGHTS) { sl(x, s, C.hl, 2.2); sl(x, s, C.hlCore, 1.1); }
        x.fillStyle = C.hl; for (const [px, py] of HL_DOTS) x.fill(ell(px, py, 1.1, 1.1));
        for (const s of STRONG) sl(x, s, C.line, 1.5);
        for (const s of LOCK_LINES) sl(x, s, INK, 1.9);
        sl(x, PART, C.line, 1.8);
      },
    });
  });
}

// everything in front of the body: lock, face, ear, features, beard
export function jesusHeadFront(c, F) {
  inJ(c, F, () => {
    // right lock: fill fades from the hair colour (top, where it leaves the mass) to its shadowed brown
    ink(c, LOCK, { fill: C.lock, noStroke: true, detail: (x) => { const g = x.createLinearGradient(0, 697, 0, 713); g.addColorStop(0, C.hair); g.addColorStop(1, 'rgba(125,80,45,0)'); x.fillStyle = g; x.fillRect(396, 694, 22, 20); sl(x, [[409, 713], [408.5, 722], [406.5, 731]], C.lineSoft, 1.2); } });
    sl(c, LOCK_EDGE, INK, 2.5);
    // face window (flat skin) + near-cheek blush + soft nose line
    ink(c, FACE, {
      fill: C.skin,
      detail: (x) => {
        const g = x.createRadialGradient(380.5, 697.8, 0, 380.5, 697.8, 5.6); g.addColorStop(0, C.blush + '.8)'); g.addColorStop(0.55, C.blush + '.55)'); g.addColorStop(1, C.blush + '0)');
        x.save(); x.translate(380.5, 697.8); x.scale(1, 0.76); x.translate(-380.5, -697.8); x.fillStyle = g; x.fillRect(370, 688, 22, 20); x.restore();
        sl(x, NOSE, C.nose, 1.6);
      },
    });
    ink(c, EAR, { fill: C.ear, line: 2.2, detail: (x) => sl(x, EAR_LINE, C.earLine, 1.2) });
    // eyes: solid dark ovals, no white, no glint
    c.fillStyle = C.eye; c.fill(ell(384.6, 690.1, 3.0, 4.6)); c.fill(ell(400.7, 691.3, 2.1, 4.3));
    for (const b of BROWS) sl(c, b, C.brow, 1.7);
    // beard + moustache band + crescent smile
    ink(c, BEARD, {
      fill: C.beard,
      detail: (x) => {
        x.save(); x.globalAlpha = 0.85; x.fillStyle = C.moustache; x.fill(ell(394.2, 704.2, 4.4, 1.5)); x.restore();
        sl(x, [[365.8, 711.4], [366.5, 714.8]], C.line, 1.4);
      },
    });
    const m = new Path2D(); m.moveTo(388.5, 709.3); m.quadraticCurveTo(395, 714.6, 401.2, 709.4); m.quadraticCurveTo(395, 720.4, 388.5, 709.3); m.closePath();
    c.fillStyle = C.mouth; c.fill(m);
    c.save(); c.lineCap = 'round';
    c.strokeStyle = C.mouthBot; c.lineWidth = 1.5; c.beginPath(); c.moveTo(389.2, 710.6); c.quadraticCurveTo(395, 720.4, 400.6, 710.6); c.stroke();
    c.strokeStyle = C.mouthTop; c.lineWidth = 1.8; c.beginPath(); c.moveTo(388.5, 709.3); c.quadraticCurveTo(395, 714.6, 401.2, 709.4); c.stroke();
    c.restore();
  });
}

// halo, measured: outer ring 61 x 23 px, inner hole 51 x 7.6 px filled with a muted grey-gold, bright gold near the hole
export function jesusHalo(c, x, y) {
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, 46); g.addColorStop(0, 'rgba(255,214,100,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.translate(x, y); c.scale(1, 0.5); c.translate(-x, -y); c.fillRect(x - 46, y - 46, 92, 92); c.restore();
  c.save();
  const outer = ell(x, y, 30.5, 11.3), inner = ell(x, y, 25.5, 3.8);
  c.fillStyle = '#fff36e'; c.fill(outer);
  c.lineWidth = 2.6; c.strokeStyle = '#c9a227'; c.stroke(outer);
  c.lineWidth = 1.8; c.strokeStyle = '#341c00'; c.stroke(outer);
  c.save(); c.clip(outer); c.lineWidth = 5; c.strokeStyle = '#ffff86'; c.stroke(ell(x, y, 26.5, 5.6)); c.restore();
  const ig = c.createLinearGradient(0, y - 3.8, 0, y + 3.8); ig.addColorStop(0, '#b7a57c'); ig.addColorStop(0.5, '#8b8a77'); ig.addColorStop(1, '#b39b74');
  c.fillStyle = ig; c.fill(inner);
  c.fillStyle = 'rgba(222,216,190,.55)'; c.fill(ell(x + 6, y + 0.2, 12, 0.9));
  c.lineWidth = 2.6; c.strokeStyle = '#a37b05'; c.stroke(inner);
  c.lineWidth = 1.4; c.strokeStyle = '#4a2800'; c.stroke(inner);
  c.restore();
}
export const JESUS_SKIN = C.skin;
