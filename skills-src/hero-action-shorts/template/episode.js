// This file IS the film. Change the data, never the engine.
// The hero line in `cast` is the main character: keep it exactly as it is in every film.
// Fight poses, slow motion (warp) and bird's eye cameras: references/action.md. Everything else: references/scene-cookbook.md
window.EPISODE = {
  title: "Fight demo",
  size: [1080, 1920], fps: 30, style: "classic", accent: "#2f5fb3",
  voice: null, duration: 10, // story seconds; the video is longer or shorter by the warp
  // Slow motion on the jab and the uppercut, fast forward while the hero walks away.
  warp: [[2.45, 3.05, 0.25], [5.3, 5.95, 0.3], [7.6, 10, 3]],
  cast: {
    hero: { wear: ["shirt", "tuft", "glasses"], color: "#ffc93c", pants: "#2f5fb3", shorts: true, accent: true },
    brute: { wear: ["vest", "cap", "beard"], color: "#5b4a8a", pants: "#2b2b33", scale: 1.08 },
  },
  shots: [
    // 1. Face off. Both in guard, the camera low and slowly closing in.
    { at: 0, set: "street", cam: { from: [0, 0.8, 4.2], look: [0, 1.15, 0], to: [0, 0.85, 3.5], fov: 44 }, focus: [0, 1.3, 0], blur: 0.5,
      actors: [{ who: "hero", at: [-0.5, 0], face: 50, look: "brute", pose: "guard", mood: "angry" },
               { who: "brute", at: [0.5, 0], face: -50, look: "hero", pose: "guard", mood: "sly" }] },
    // 2. The brute swings, the hero ducks and jabs back: slow motion on the hit.
    { at: 1.6, set: "street", cam: { from: [1.35, 1.3, 2.4], look: [-0.25, 1.3, 0], to: [1.15, 1.25, 2.05], fov: 42, shake: [[0, 0.35], [2.6 - 1.6, 1.4], [3.2 - 1.6, 0.35]] }, focus: "hero", blur: 0.7,
      actors: [{ who: "hero", at: [-0.5, 0], face: 50, look: "brute", pose: [[0, "guard"], [0.4, "dodge"], [1.0, "jab"], [1.4, "guard"]], mood: [[0, "angry"], [0.4, "worried"], [1.0, "angry"]] },
               { who: "brute", at: [0.5, 0], face: -50, look: "hero", pose: [[0, "guard"], [0.35, "cross"], [1.05, "hit"], [1.5, "stagger"]], mood: [[0, "angry"], [1.05, "shock"]] }] },
    // 3. Bird's eye: the hero kicks, the brute staggers back.
    { at: 3.4, set: "street", cam: { keys: [[0, [0.3, 4.2, 1.0], [0, 0, 0], 44], [1.6, [-0.2, 3.7, 0.8], [0, 0, 0], 44]] }, focus: [0, 0.8, 0], blur: 0.3,
      actors: [{ who: "hero", at: [-0.5, 0], face: 50, look: "brute", pose: [[0, "guard"], [0.35, "kick"], [0.9, "guard"]], mood: "angry" },
               { who: "brute", at: [0.5, 0], face: -50, look: "hero", pose: [[0, "stagger"], [0.45, "hit"], [0.8, "stagger"]], mood: "shock" }] },
    // 4. Uppercut in slow motion, the brute goes down.
    { at: 5.0, set: "street", cam: { from: [1.5, 0.7, 2.9], look: [0.4, 1.0, 0], to: [1.35, 0.65, 2.6], fov: 50, shake: [[0, 0.35], [0.45, 1.6], [0.9, 0.35]] }, focus: "brute", blur: 0.6,
      actors: [{ who: "hero", at: [-0.2, 0], face: 50, look: "brute", pose: [[0, "guard"], [0.35, "uppercut"], [1.1, "guard"]], mood: "angry" },
               { who: "brute", at: [0.65, 0], face: -50, look: "ahead", pose: [[0, "stagger"], [0.45, "hit"], [0.9, "knockout"]], mood: [[0, "shock"], [0.9, "asleep"]] }] },
    // 5. Victory, then fast forward while the hero walks off.
    { at: 6.6, set: "street", cam: { on: "hero", size: "full", angle: 18, follow: true }, focus: "hero", blur: 0.6,
      actors: [{ who: "hero", at: [0, 0.2], face: 10, look: [[0, "cam"], [1.0, "ahead"]], pose: [[0, "victory"], [1.0, "idle"]], mood: "joy", move: [1.0, null, [3.2, 0.2], "walk"] }] },
  ],
};
