// node events.mjs <film>  → JSON of timed sound events for audio.py (shared by every disaster film).
const KEY = process.argv[2];
const { FILM } = await import(`./${KEY}/film.js`);
const SND = FILM.sound || {};
const ev = [], H = FILM.hook;
for (const e of (SND.hook || [])) ev.push(e(H));
ev.push(['smash', H.smash, 1.0], ['pop', H.skull, 0.5], ['whoosh', FILM.lanesAt - 0.1, 0.6]);
const words = (s) => s.replace(/\|/g, '').split(/\s+/).filter(Boolean).length;
FILM.lanes.forEach((L, li) => {
  const pan = [-0.3, 0.1, -0.1, 0.3][li]; let env = null;
  for (const b of L.beats) {
    if (b.say) { const n = words(b.say); for (let k = 0; k < n; k++) ev.push(['tick', b.t + k * 5 / 30, 0.25, pan]); }
    if (b.env && env && b.env !== env) ev.push(['swish', b.t, 0.3, pan]); if (b.env) env = b.env;
    const o = b.ogre || {};
    if (o.surge) for (const e of (SND.surge || [['whoosh', 0.2, 0.5], ['thud', 0.8, 0.7]])) ev.push([e[0], b.t + e[1], e[2], pan]);
    if (o.burst) for (const e of (SND.burst || [['boom', 0, 0.7]])) ev.push([e[0], b.t + e[1], e[2], pan]);
    if (o.pull) for (const e of (SND.pull || [['wind', 0, 0.7]])) ev.push([e[0], b.t + e[1], e[2], pan]);
    if (b.flash && b.flash.color[0] < 0.8 && b.flash.color[1] < 0.2) ev.push(['bonk', b.t, 0.55, pan]);
    if (b.label) ev.push(['power', b.t - 0.6, 0.9, pan]);
    if (b.act === 'flail') ev.push(['boing', b.t, 0.5, pan]);
    if (b.act === 'orbit') ev.push(['whoosh', b.t, 0.5, pan], ['scream', b.t + 0.1, 0.35, pan]);
    if (b.props) for (const p of b.props) if (p.breakAt) ev.push([SND.break || 'crash', p.breakAt, 0.5, pan]);
    if (b.act && SND.acts && SND.acts[b.act]) for (const e of SND.acts[b.act]) ev.push([e[0], b.t + e[1], e[2], pan]);
  }
});
for (const L of FILM.storm) ev.push([SND.storm || 'thunder', L, 0.55]);
ev.push(['ding', 32.8, 0.5, -0.2], ['type', FILM.endA, 0.3], ['finale', FILM.endB, 1.0]);
console.log(JSON.stringify({ duration: FILM.duration, flavor: SND.flavor || KEY, events: ev }));
