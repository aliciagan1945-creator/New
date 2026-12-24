// MAIN CHARACTER TEST: face, blink, emotions, walk (feet planted), hand to object.
// Copy the `hero` line in `cast` into every future episode to keep the same character.
window.EPISODE = {
  title: "Main character test",
  size: [1080, 1920], fps: 30, style: "classic", accent: "#2f5fb3",
  voice: null, duration: 14,
  cast: {
    hero: { wear: ["shirt", "tuft", "glasses"], color: "#ffc93c", pants: "#2f5fb3", shorts: true, accent: true },
  },
  shots: [
    // 1. Portrait: calm, looks into the camera, blinks and breathes by itself.
    { at: 0, set: "stage", values: { disc: 1 }, cam: { on: "hero", size: "close", angle: 8, push: 0.08 },
      actors: [{ who: "hero", at: [0, 0], look: "cam", pose: "idle", mood: "calm" }] },
    // 2. Emotions: face AND body change together.
    { at: 2.5, set: "stage", values: { disc: 1 }, cam: { on: "hero", size: "medium", angle: -8, push: 0.05 },
      actors: [{ who: "hero", at: [0, 0], look: "cam",
        mood: [[0, "happy"], [0.6, "joy"], [1.2, "worried"], [1.8, "shock"], [2.5, "sad"], [3.1, "angry"], [3.8, "sly"], [4.4, "suspicious"]],
        pose: [[0, "wave"], [0.6, "cheer"], [1.2, "cower"], [1.8, "panic"], [2.5, "slump"], [3.1, "hips"], [3.8, "coinflip"], [4.4, "think"]] }] },
    // 3. Walk: the feet stay planted on the floor on every step.
    { at: 7.5, set: "morning", cam: { on: "hero", size: "full", angle: 25, follow: true, height: -0.15 }, focus: "hero",
      actors: [{ who: "hero", at: [-2.4, -2.2], face: 90, look: "ahead", mood: "happy", move: [0, null, [2.4, -2.2], "walk"] }] },
    // 4. Hand to object: the hand goes to the cup, grips it, lifts it.
    { at: 10.5, set: "stage", values: { disc: 0 }, cam: { from: [-0.9, 1.3, 2.7], look: [-0.15, 0.95, 0], to: [-0.75, 1.25, 2.35], fov: 44 }, focus: "hero", blur: 0.5,
      actors: [{ who: "hero", at: [-0.55, 0.2], face: 60, look: [[0, [-0.05, 0.8, 0.05]], [1.6, "cam"]],
        pose: [[0, "idle"], [1.3, "hold"]], mood: [[0, "calm"], [1.3, "happy"]],
        reach: { R: { at: [-0.05, 0.82, 0.05], k: [[0.3, 0], [1.1, 1], [1.3, 1], [1.7, 0]] } }, hold: { R: [[0, null], [1.25, "cup"]] } }],
      props: [{ prop: "desk", at: [0.55, 0, -0.1], rot: [0, -10, 0] }, { prop: "cup", at: [-0.05, 0.77, 0.05], to: 1.25 }] },
  ],
};
