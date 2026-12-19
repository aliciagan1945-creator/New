// 5-second sample: "Cash under your mattress? Years later, it buys less."
window.EPISODE = {
  title: "Cash under your mattress?",
  size: [1080, 1920],
  fps: 30,
  style: "classic",
  accent: "#ffc23d",
  voice: null,
  cast: {
    you: { wear: ["hoodie", "beanie"], color: "#ffc23d", accent: true },
    keeper: { wear: ["shirt", "apron", "bald", "moustache"], color: "#7d93a8" },
  },
  shots: [
    // 1. You stuff cash under the mattress and wink at the camera.
    { at: 0, set: "bedroom", values: { lamp: 1 },
      cam: { from: [2.3, 1.35, 2.6], look: [0.4, 0.95, -0.4], to: [2.0, 1.3, 2.1], fov: 46 },
      focus: "you", blur: 0.7,
      actors: [{ who: "you", at: [1.05, 0.1], face: [[0, -70], ["mattress", -20]], look: [[0, [0.3, 0.6, -0.6]], ["mattress", "cam"]],
        pose: [[0, "give"], ["mattress", "hips"]], mood: [[0, "calm"], ["mattress", "sly"]], hold: { R: [[0, "cashfan"], ["mattress", null]] } }],
      props: [{ prop: "stack", n: 4, at: [0.65, 0.55, -0.35], rot: [0, 20, 0], scale: 0.9 }] },

    // 2. Years spin past on a big clock.
    { at: "Years", set: "stage", values: { disc: 1 },
      cam: { from: [0.6, 1.2, 5.6], look: [0, 1.5, 0], to: [0.3, 1.3, 4.8], fov: 42 },
      focus: [0, 1.6, -0.4], blur: 0.5,
      props: [{ prop: "clock", r: 0.9, at: [0.45, 1.9, -0.6], keys: { hour: [[0, 9], ["end", 81, "linear"]] } }],
      actors: [{ who: "you", at: [-0.75, 0.5], face: 25, look: [0.45, 1.9, -0.6], pose: "think", mood: "worried" }] },

    // 3. At the shop the same cash buys a tiny bag: the strongest picture, held to the end.
    { at: "buys", set: "shop", values: { awning: 1 },
      cam: { from: [-0.15, 1.05, 3.9], look: [0.55, 1.0, -0.1], to: [0.0, 1.0, 3.4], fov: 46 },
      focus: "you", blur: 0.6,
      actors: [
        { who: "you", at: [0.05, 0.7], face: 25, look: [[0, "keeper"], ["less", "cam"]], pose: [[0, "give"], ["less", "panic"]], mood: [[0, "happy"], ["less", "shock"]], hold: { R: "cashfan" } },
        { who: "keeper", at: [1.15, -0.5], face: -20, look: "you", pose: [[0, "idle"], ["less", "shrug"]], mood: "calm" },
      ],
      props: [{ prop: "bags", at: [0.72, 0.4, 0.75], rot: [0, -20, 0], scale: 1.3 }] },
  ],
};
