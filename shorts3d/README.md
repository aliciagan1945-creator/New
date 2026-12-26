# shorts3d

Vertical 3D shorts: 1080x1920, 30 fps.

- **Three.js** draws the 3D characters, rooms and camera.
- **Remotion** adds captions, sound and timing, and makes the final MP4.

## Commands (run them inside this folder)

| Command | What it does |
| --- | --- |
| `npm install` | Installs everything. Needed once on each new computer. |
| `npm run preview` | Opens the preview in your browser. |
| `npm run test-video` | Makes `out/test-cube.mp4`. |
| `npm run check` | Looks for mistakes in the code. |

## Files

- `src/video.ts`: video size and speed
- `src/Root.tsx`: the list of videos
- `src/TestCube.tsx`: the test video
- `src/Caption.tsx`: the caption style
- `public/`: sounds, music, voiceovers and pictures
- `out/`: finished videos (only the test video is saved to GitHub)
