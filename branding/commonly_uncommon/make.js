// Commonly Uncommon: Facebook profile picture + cover photo. Run: node make.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const INK = '#14213A';
const C = { sky:'#FFB21F', sun:'#FFD25C', far:'#F79A1B', near:'#E87A14',
  body:'#A9B4C2', shade:'#8592A5', head:'#6C7A90', lid:'#4F5C72', bar:'#36435A',
  f1:'#0B7F7B', f2:'#12A08F', f3:'#0C6A80' };
let uid = 0;

// Pigeon in side view facing right. Origin = feet, y up is negative, about 316 tall.
function pigeon({ x, y, s = 1, flip = false, hero = false, look = [0, 0], lid = 0.45, tilt = 0, duck = 0, tone = 0, wide = false, crown = false }) {
  const id = 'p' + uid++;
  const body = hero
    ? 'M62,-316 C100,-316 114,-288 110,-262 C107,-240 106,-226 114,-205 C142,-150 132,-84 72,-50 C40,-32 -20,-32 -56,-54 C-104,-84 -84,-150 -30,-198 C0,-225 8,-240 8,-268 C8,-300 30,-316 62,-316 Z'
    : 'M62,-316 C100,-316 114,-288 110,-262 C107,-240 106,-226 114,-205 C142,-150 132,-84 72,-50 C40,-32 -10,-32 -48,-46 L-170,-14 L-190,-54 C-140,-92 -74,-150 -30,-198 C0,-225 8,-240 8,-268 C8,-300 30,-316 62,-316 Z';
  const wing = hero
    ? 'M8,-186 C58,-150 40,-80 -22,-68 C-50,-62 -78,-66 -96,-60 C-98,-106 -52,-172 8,-186 Z'
    : 'M8,-186 C58,-150 34,-82 -32,-68 L-150,-40 C-126,-96 -58,-172 8,-186 Z';
  const er = wide ? 24 : 21, ex = 74, ey = -272;
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s * (1 - duck)}) rotate(${tilt})">
  <defs><clipPath id="${id}"><path d="${body}"/></clipPath><clipPath id="${id}e"><circle cx="${ex}" cy="${ey}" r="${er}"/></clipPath></defs>
  <g stroke="${INK}" stroke-width="21" stroke-linecap="round"><path d="M10,-44 V-6 M52,-44 V-6"/></g>
  <g stroke="#F0705E" stroke-width="10" stroke-linecap="round"><path d="M10,-44 V-6 M52,-44 V-6"/></g>
  <path d="${body}" fill="${C.body}"/>
  <g clip-path="url(#${id})">
    <path d="M150,-190 C140,-90 60,-60 -90,-70 L-200,-20 L-80,0 L150,0 Z" fill="${C.shade}"/>
    <path d="M-60,-330 H160 V-226 H-60 Z" fill="${C.head}"/>
    <path d="M-60,-236 H160 V-196 L128,-180 L104,-194 L78,-176 L52,-192 L26,-174 L0,-190 L-60,-180 Z" fill="${hero ? '#7C4BB0' : '#7A6C96'}"/>
    <path d="M-60,-240 H160 V-218 L128,-204 L104,-217 L78,-201 L52,-215 L26,-199 L0,-213 L-60,-205 Z" fill="${hero ? '#17A98F' : '#5E8F8D'}"/>
    ${hero ? '' : `<path d="M-200,-60 L-146,-84 L-128,-20 L-200,0 Z" fill="${C.bar}"/>`}
    ${tone ? `<rect x="-220" y="-340" width="400" height="360" fill="${tone > 0 ? '#fff' : INK}" opacity="${Math.abs(tone)}"/>` : ''}
  </g>
  <path d="${body}" fill="none" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
  <defs><clipPath id="${id}w"><path d="${wing}"/></clipPath></defs>
  <path d="${wing}" fill="#BCC6D2"/>
  <g clip-path="url(#${id}w)" fill="none" stroke="${C.bar}" stroke-width="17">
    <path d="${hero ? 'M-62,-150 C-28,-120 -26,-90 -40,-50 M-94,-124 C-66,-104 -62,-80 -74,-46' : 'M-76,-150 C-44,-118 -46,-84 -62,-40 M-116,-120 C-90,-98 -90,-70 -104,-34'}"/></g>
  <path d="${wing}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
  <path d="M106,-274 C130,-272 150,-262 152,-242 C140,-248 122,-246 107,-246 Z" fill="${C.bar}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
  <path d="M104,-280 C118,-286 130,-276 126,-266 C118,-262 110,-263 104,-265 Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="${ex}" cy="${ey}" r="${er}" fill="#FF7A1A"/>
  <circle cx="${ex + look[0]}" cy="${ey + look[1]}" r="${wide ? 8 : 10.5}" fill="${INK}"/>
  <circle cx="${ex + look[0] + 4}" cy="${ey + look[1] - 4}" r="3.4" fill="#fff"/>
  ${lid ? `<g clip-path="url(#${id}e)"><rect x="${ex - 30}" y="${ey - 30}" width="60" height="${30 - er + 2 * er * lid}" fill="${C.lid}"/><path d="M${ex - 30},${ey - er + 2 * er * lid} h60" stroke="${INK}" stroke-width="6"/></g>` : ''}
  <circle cx="${ex}" cy="${ey}" r="${er}" fill="none" stroke="${INK}" stroke-width="7"/>
  <g stroke="${INK}" stroke-width="19" stroke-linecap="round"><path d="M0,-3 H30 M42,-3 H72"/></g>
  <g stroke="#F0705E" stroke-width="9" stroke-linecap="round"><path d="M0,-3 H30 M42,-3 H72"/></g>${crown ? crownArt() : ''}</g>`;
}

// Gold crown sitting on the head, tipped back a little. Origin = middle of the band.
function crownArt() {
  const ball = (x, y, k) => `<circle cx="${x}" cy="${y}" r="${k}" fill="#FFF1B8" stroke="${INK}" stroke-width="7"/>`;
  return `<g transform="translate(55,-318) rotate(-9)" stroke-linejoin="round">
  <path d="M-46,-10 C-56,-66 56,-66 46,-10 Z" fill="#B3202E" stroke="${INK}" stroke-width="8"/>
  <path d="M-50,10 L-62,-52 L-31,-26 L0,-72 L31,-26 L62,-52 L50,10 C22,20 -22,20 -50,10 Z" fill="#FFCB2E" stroke="${INK}" stroke-width="10"/>
  <path d="M38,-26 L56,-44 L46,7 C38,9 30,11 24,12 Z" fill="#F09A12"/>
  <path d="M-52,-8 C-22,2 22,2 52,-8" fill="none" stroke="${INK}" stroke-width="6"/>
  <path d="M0,-44 L11,-28 L0,-12 L-11,-28 Z" fill="#E02B3C" stroke="${INK}" stroke-width="6"/>
  ${ball(-62, -56, 9)}${ball(0, -78, 11)}${ball(62, -56, 9)}</g>`;
}

// One peacock feather pointing up from the origin.
function feather(a, L, w, col, sw) {
  const e = w * .62, cy = -L + w * 1.02;
  let barbs = '';
  for (let t = .42; t < .74; t += .085) { const y = -L * t, k = w * (.25 + .62 * t); barbs += `M0,${y} L${-k},${y - w * .42} M0,${y} L${k},${y - w * .42} `; }
  return `<g transform="rotate(${a})">
  <path d="M0,0 C${-w * .5},${-L * .4} ${-w * 1.12},${-L * .62} ${-w},${-L + w * .95} C${-w * .95},${-L + w * .3} ${-w * .5},${-L} 0,${-L} C${w * .5},${-L} ${w * .95},${-L + w * .3} ${w},${-L + w * .95} C${w * 1.12},${-L * .62} ${w * .5},${-L * .4} 0,0 Z" fill="${col}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
  <path d="${barbs}M0,0 V${-L + w}" stroke="${INK}" stroke-opacity=".38" stroke-width="${sw * .5}" fill="none" stroke-linecap="round"/>
  ${eye(0, cy, e)}</g>`;
}
function eye(x, y, e) {
  return `<g transform="translate(${x},${y})"><ellipse rx="${e}" ry="${e * 1.12}" fill="#FFC93C"/><ellipse rx="${e * .76}" ry="${e * .86}" cy="${e * .1}" fill="#E8590C"/><ellipse rx="${e * .57}" ry="${e * .64}" cy="${e * .18}" fill="#2FD6C3"/><ellipse rx="${e * .34}" ry="${e * .38}" cy="${e * .26}" fill="#1B2A80"/></g>`;
}
function fan(x, y, R, spread, sw) {
  let o = `<g transform="translate(${x},${y})">`;
  const row = (n, L, w, c, sp) => { // draw from the outside in so the middle feather sits on top
    const idx = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
    for (const i of idx) o += feather(-sp + 2 * sp * i / (n - 1), L, w, c, sw);
  };
  row(15, R, R * .145, C.f1, spread);
  row(12, R * .76, R * .125, C.f2, spread * .93);
  row(9, R * .53, R * .1, C.f3, spread * .86);
  return o + '</g>';
}

const css = `@font-face{font-family:Disp;src:url(file://${__dirname}/fonts/BowlbyOne.ttf)}@font-face{font-family:Txt;src:url(file://${__dirname}/fonts/Outfitwght600.ttf)}*{margin:0}svg{display:block}`;

function profile() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="${C.sky}"/>
  ${fan(512, 548, 478, 128, 8)}
  ${pigeon({ x: 392, y: 1228, s: 2.75, hero: true, crown: true, look: [4, 5], lid: .42 })}</svg>`;
}

function skyline(col, base, items) {
  return `<g fill="${col}">` + items.map(([x, w, h, t]) => {
    const y = base - h; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h + 200}"/>`;
    if (t === 'tank') { const c = x + w / 2; s += `<path d="M${c - 26},${y - 26} h52 v-52 l-26,-24 l-26,24 Z"/><path d="M${c - 20},${y - 28} v30 M${c + 20},${y - 28} v30 M${c},${y - 28} v30" stroke="${col}" stroke-width="5"/>`; }
    if (t === 'step') s += `<rect x="${x + w * .2}" y="${y - 34}" width="${w * .6}" height="40"/><rect x="${x + w * .47}" y="${y - 80}" width="${w * .06}" height="60"/>`;
    if (t === 'chim') s += `<rect x="${x + w * .15}" y="${y - 26}" width="22" height="30"/><rect x="${x + w * .65}" y="${y - 18}" width="30" height="20"/>`;
    return s; }).join('') + '</g>';
}

// 1640x720. Phones show the middle 1280 px of the width, computers the middle 624 px of the height.
function cover() {
  const wire = x => 596 + 16 * (1 - ((x - 820) / 820) ** 2);
  const P = o => pigeon({ ...o, y: wire(o.x) - 3 });
  const hx = 1116;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="720" viewBox="0 0 1640 720"><rect width="1640" height="720" fill="${C.sky}"/>
  <circle cx="${hx - 10}" cy="400" r="392" fill="${C.sun}"/>
  ${skyline(C.far, 620, [[-10, 130, 150, 'chim'], [150, 90, 165, "step"], [270, 150, 120, 'tank'], [450, 110, 170], [590, 140, 110, 'chim'], [760, 100, 190, 'tank'], [900, 160, 130], [1080, 120, 180], [1230, 150, 120, 'chim'], [1400, 100, 230, 'step'], [1520, 140, 160, 'tank']])}
  <rect y="560" width="1640" height="160" fill="${C.far}"/>
  ${skyline(C.near, 700, [[-10, 200, 90], [190, 170, 60, 'chim'], [380, 190, 84], [570, 160, 56], [740, 210, 92, 'chim'], [950, 200, 62], [1160, 180, 86], [1340, 170, 58, 'chim'], [1510, 150, 96]])}
  <path d="M-20,${wire(-20)} Q820,${wire(820) + 16} 1660,${wire(1660)}" stroke="${INK}" stroke-width="8" fill="none"/>
  ${fan(hx - 8, 490, 346, 108, 6)}
  ${P({ x: 66, s: .54, look: [6, 2], lid: .4, tone: -.08 })}
  ${P({ x: 256, s: .57, look: [7, 0], lid: .3 })}
  ${P({ x: 434, s: .54, flip: true, look: [-7, 0], lid: .5, tone: .1 })}
  ${P({ x: 664, s: .56, look: [8, -2], lid: 0, wide: true, tone: -.05 })}
  ${P({ x: 1560, s: .55, flip: true, look: [8, 0], lid: .35, tone: -.06 })}
  ${pigeon({ x: hx - 14, y: wire(hx) - 3, s: .98, hero: true, look: [4, 5], lid: .42 })}
  <g font-family="Disp" fill="${INK}"><text id="t1" x="212" y="176" font-size="80">COMMONLY</text><text id="t2" x="212" y="272" font-size="80">UNCOMMON</text></g>
  <text id="t3" x="216" y="330" font-family="Txt" font-size="35" fill="${INK}">Ordinary people. Unusual stories.</text></svg>`;
}

(async () => {
  const b = await chromium.launch();
  for (const [name, svg, w, h] of [['facebook_profile_picture', profile(), 1024, 1024], ['facebook_cover_photo', cover(), 1640, 720]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const f = path.join(__dirname, '.tmp.html');
    fs.writeFileSync(f, `<meta charset=utf8><style>${css}</style>${svg}`);
    await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready);
    console.log(name, await p.evaluate(() => [...document.querySelectorAll('text')].map(t => { const r = t.getBBox(); return [t.id, r.x, r.y, r.width, r.height].join(' '); })));
    await p.screenshot({ path: path.join(__dirname, name + '.png') });
    fs.unlinkSync(f);
  }
  await b.close();
})();
