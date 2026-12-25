// Episode: "THE DAD WHO SAID 'I'M FINE'". One rope, one house on one back. Every "I'M FINE" snaps a strand. 33.5 s, cut to the supplied track.
export default {
  slug: 'the-dad-who-said-im-fine', duration: 33.5,
  title: ["THE DAD WHO SAID", "“I'M FINE”"],
  snaps: [2.0, 8.1, 13.05, 17.25, 27.15],                 // the rope has five strands
  loads: [['bills', 6.55], ['desk', 11.54], ['car', 15.78]],  // and the roof keeps filling
  worlds: [['dawn', -1], ['snow', 9.55], ['city', 14.3], ['storm', 19.0], ['gold', 28.21]],
  sets: [28.21, 28.75, 29.28, 29.99, 30.34],              // caught, then three steps up, then home
  bubbles: [
    { t: 0.0, who: 'girl', text: 'DAD, ARE YOU OK?', end: 1.12 },
    { t: 1.28, who: 'dad', text: "I'M FINE!", end: 2.35 },
    { t: 5.95, who: 'stork', text: 'BILLS!', end: 6.9 },
    { t: 7.35, who: 'dad', text: "I'M FINE!", end: 8.6 },
    { t: 10.4, who: 'boss', text: 'WORK SUNDAY?', end: 11.75 },
    { t: 12.3, who: 'dad', text: "I'M FINE!", end: 13.5 },
    { t: 14.95, who: 'mech', text: 'YOUR CAR DIED!', end: 15.75 },
    { t: 16.55, who: 'dad', text: "I'M... FINE!", end: 17.8 },
    { t: 20.0, who: 'mom', text: 'HONEY?!', end: 21.0 },
    { t: 21.3, who: 'dad', text: 'FINE!!', end: 22.3 },
    { t: 24.25, who: 'girl', text: 'DAD. ARE YOU REALLY OK?', end: 25.65 },
    { t: 25.85, who: 'dad', text: "NO. I'M NOT.", end: 27.12 },
    { t: 30.62, who: 'jesus', text: 'YOU CARRY THEM. I CARRY YOU.', end: 31.95 },
    { t: 32.05, who: 'girl', text: 'ASK YOUR DAD TWICE.', end: 33.4 },
  ],
};
