---
name: patula-shorts
description: Gumagawa ng patayong (9:16) Tagalog na patula o spoken word animated Short na gaya ng PAYONG - hugot, kilig at Pinoy humor, flat na cartoon na tauhan sa detalyadong 3D na baryo, naka-sync sa boses ng user, may captions at SFX. Kasama ang gumaganang three.js engine, SFX library, thumbnail maker at buong halimbawa. Gamitin tuwing humihingi ang user ng bagong script, tula, hugot o "binibini" story, animated Short/Reel/TikTok sa Tagalog, video "katulad ng PAYONG" o "gaya ng Siyang Tunay", o kapag nagbigay siya ng ElevenLabs o ibang voiceover na gagawan ng animation, SFX, thumbnail o title, kahit hindi binanggit ang pangalan ng skill. Use for Tagalog/Taglish spoken-word cartoon Shorts from script to finished MP4.
---

# Patula Shorts

Script → boses ng user → timing → eksena → render → SFX → thumbnail at title. The finished reference is PAYONG (104.5 s, 38 lines, 50 shots), included in `example-payong/` (script, timing, shots, effects; not the voice recording).

Reply in Taglish, short, no jargon. The user usually sends one-line requests; when a new message changes direction, follow the newest one instead of defending the plan.

## Where to start
| The user gives | Do |
|---|---|
| a topic, or "bigyan mo ako ng script" | step 1, then stop and wait for the voice |
| a voice file (with or without the script) | step 2 onward, all the way to the finished video |
| a finished video, asks for thumbnail/title or SFX | step 7 or 5 only |

If a voice comes without a script, transcribe it, show the text once, and continue.

## 1. Script
Read `references/script.md`. Give it in one code block, one spoken line per row, so it can be pasted into ElevenLabs. The user records the voice; every cut hangs on that recording, so don't animate before it arrives. Offer a generated sample voice only if asked.

## 2. Project and timing
```bash
bash <skill>/new.sh proj && cd proj        # add "payong" to start from the finished example
cp <user voice> voice.mp3                  # and save the script as script.txt
python3 align.py voice.mp3 script.txt      # -> t.json, and the frame range of every line
python3 stub.py                            # -> episode.js + sfx.py, one placeholder shot per line, already on time
```
`align.py` uses Whisper through the Groq API (`GROQ_API_KEY`, or a proxy that supplies the key), or a local `faster-whisper`. In a fresh cloud session run this first: `pip install numpy scipy soundfile opencv-python-headless faster-whisper 'av<17'` and `export HF_HUB_DISABLE_XET=1` (Groq is blocked there; the local model downloads about 3 GB once per session). Its captions keep the script's spelling. Check the reported match: under ~90 %, the voice says something the script doesn't, so fix `script.txt` to match the voice. If the recording has a pause in a wrong place, move silence only inside real gaps; cutting inside a word is audible.

## 3. Shots
Read `references/engine.md` (every field) and skim `example-payong/episode.js` for shots close to what you need. Rewrite each placeholder in `episode.js`:

- **Show exactly what the line says, done by the character himself.** "Kumaway siya" = the arm waves on that word. A viewer with the sound off should follow the story.
- **Hook, first 3 s:** the strongest picture in the whole story, moving from frame 0, camera rushing in.
- Cut on line starts. Split any line over ~3 s into two shots or give it a second action. Alternate wide, waist and face; never the same `w` twice in a row.
- Something moves in every shot: a slow push-in is automatic; add a blink every 1–2 s, a `pop` when the expression changes, hair, rain, steam, leaves.
- **New story, new places and things.** Build the sets, clothes and props this story needs. Reusing the barangay for one scene is fine; reusing it for the whole video looks like a rerun.

The look the user has approved:
- warm brown skin; every character has hair and patterned clothes
- detailed, textured sets with no empty walls and no borders; never too dark, even at night or in a storm
- faces towards the camera, whole heads in frame, nothing crossing a face, captions clear of the mouth
- hand-held props with thick outline and layered colour; big things (jeep, roof, umbrella overhead) real 3D
- own characters and own story. References are for style: don't copy another channel's characters, lines, watermark or voice

For exact stroke, colour, camera and caption numbers, see `references/style-measured.md`.

## 4. Look before rendering
```bash
node render.js "14,84,175" st && python3 grid.py 14,84,175 g.png 6 st     # then open g.png
```
Look at one frame per shot, then at the first, middle and last frame of anything that moves. Fix, re-render those, look again. Usual faults: head cut by the top edge, caption over a mouth (lower `yH`), pole behind a head, sign text cropped, hand away from the prop, prop hidden by hair, figure on top of something that should be in front of it, a feeling that doesn't match the line. Send the user a sheet of stills if the set or the characters are new.

## 5. Sound: effects only
No music unless the user asks; they add their own. Edit `sfx.py` with frame numbers from `episode.js`. Read `sfx_library/GABAY.md`: twelve effects the user supplied for all their videos.

- Beds first (`rain_bed`, `wind_bed`), then small real sounds: step, cloth, drip, door, ding, horn. Aim for something on most shots, landing on the frame of the action.
- Use a library sound only where the scene calls for it; three or four in a video is plenty. The ones with speech (`crazy`, `what_the_hell`) only while the narrator is silent. No effect may give away the twist.
- Levels: small effects −30 to −20 dB, hits −14 to −10. `finish()` sets the voice loudness and dips the effects 5 dB under it.

`python3 sfx.py` → `mix.wav`. Then `python3 align.py --check mix.wav`: the match should equal that of `voice.wav`; if it drops, an effect is covering a word.

Makers: `whoosh poof thunder clang wobble drip splash thud boing bird spark tone sniff engine sneeze buzz ding tick horn sea`, and `lib(name,frame,length,dB)`.

## 6. Render
On 4 cores expect about 3–5 frames per second, 10–17 min for 100 s. Run in the background, in two halves:
```bash
node render.js 0-1567 frames 2 & node render.js 1568-3134 frames 2 & wait
python3 check.py            # missing, dark, wrong cuts, flashes, background jumps
bash finish.sh pamagat         # pamagat.mp4 (1080p) + pamagat_small.mp4 (720p for upload)
```
After changing a shot, re-render only its frames. `node render.js missing frames` fills gaps after an interruption. `check.py` also lists intended things (lightning, a lamp switching on, the black ending card): look at each listed frame and decide.

Send both files; the small one is for slow uploads. Say plainly what was checked and what wasn't: you see frames, you don't watch the video with sound.

## 7. Thumbnail and title
Set `THUMB` in `episode.js` and run `node thumb.js`. One big face with a clear feeling, the story's object, one question of 2–5 words in two lines, readable when shrunk to 120 px wide (shrink it and look). It asks what the hook asks and never hints at the twist. Then give 3 titles in Tagalog, under ~60 characters, your pick first, plus a short description with 3–5 hashtags.

## Lessons already paid for
- Load the font before building any 3D text, or signs come out in Times. `main.js` does this; keep the order.
- Sets use a fixed random seed per set, and wide blurs are drawn over a solid copy. Without both, frames rendered in different tabs flicker. Never use `Math.random()` or the clock: motion comes from `f`.
- Open umbrellas are 3D and hang from the hand coordinates; when a body tumbles, turn the umbrella the other way or the handle vanishes behind the head.
- Rain needs both speed and number: below 1.0 it doesn't read as a storm.
- Yellow and red turn muddy in blue light; raise `emissive` instead of brightening the whole scene.
