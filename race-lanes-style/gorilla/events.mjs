// Dump timed sound events from film.js as JSON for the audio synth.
import { FILM } from './film.js';
const ev = [];
ev.push(['thunder', 0.12, 1.0], ['roar', 0.3, 1.0], ['whoosh', 0.62, 0.8], ['thunder', FILM.hook.smash, 0.7], ['smash', FILM.hook.smash, 1.0], ['pop', FILM.hook.skull, 0.5], ['whoosh', FILM.lanesAt - 0.1, 0.6]);
const splitWords = (s) => s.replace(/\|/g, '').split(/\s+/).filter(Boolean).length;
FILM.lanes.forEach((L, li) => {
  const pan = [-0.3, 0.1, -0.1, 0.3][li];
  for (const b of L.beats) {
    if (b.say) { const n = splitWords(b.say); for (let k = 0; k < n; k++) ev.push(['tick', b.t + k * 5 / 30, 0.25, pan]); }
    if (b.ogre?.swing) ev.push(['whoosh', b.t + 0.2, 0.5, pan], ['thud', b.t + 0.35, 0.7, pan]);
    if (b.ogre?.roar) ev.push(['pound', b.t, 0.6, pan], ['roar', b.t + 0.1, 0.4, pan]);
    if (b.ogre?.trip) ev.push(['thud', b.t + 0.4, 0.5, pan]);
    if (b.flash && b.flash.color[0] < 0.8 && b.flash.color[1] < 0.2) ev.push(['bonk', b.t, 0.55, pan]);
    if (b.label) ev.push(['power', b.t - 0.6, 0.9, pan]);
    if (b.act === 'tangled') ev.push(['crash', b.t, 0.4, pan]);
    if (b.act === 'pound') ev.push(['pound', b.t, 0.45, pan]);
    if (b.props) for (const p of b.props) if (p.breakAt) ev.push(['crash', p.breakAt, 0.5, pan]);
    if (b.act === 'flail') ev.push(['boing', b.t, 0.5, pan]);
    if (b.act === 'dangle') ev.push(['whoosh', b.t - 0.1, 0.35, pan]);
  }
});
for (const L of FILM.storm) ev.push(['thunder', L, 0.6]);
ev.push(['ding', 32.8, 0.5, -0.2], ['type', FILM.endA, 0.3], ['finale', FILM.endB, 1.0]);
console.log(JSON.stringify({ duration: FILM.duration, events: ev }));
