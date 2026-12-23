---
name: the-dumbest-one-shorts
description: The full process for making a vertical cartoon short for the channel "The Dumbest One" (the calm bandana boy with his hot dog, drawn in C++), from one idea to the finished video with thumbnail, title and description. Use it whenever the user gives a video idea ("what if the dumbest man alive...", "0 IQ vs ...", "next episode", "make a video about ..."), asks for a script, scene plan or ElevenLabs text for this channel, uploads a voiceover MP3, or asks for scenes, stills, a render, a critique by the annoying director, or a thumbnail in this style, even if they do not name the skill.
---

# The Dumbest One: from an idea to a finished short

The show: a calm boy who understands nothing walks into the worst moment in history, causes every disaster himself, and never notices. The comedy is the gap between total chaos behind him and his sleepy face. Keep that gap in every scene, in the camera and in the thumbnail.

Two things the user cares about most, learned from the first episode: **he keeps moving in every scene**, and **scene changes are smooth, never obvious**. Plan both from the script on (`references/movement_and_joins.md`).

Do all the work in this session, send files into the chat, and write in short, plain words with no technical terms. A message can be only a picture or an MP3: work out which step it belongs to.

## The steps

| # | Step | The user gives | You give back |
|---|---|---|---|
| 1 | Story | an idea | title, script, one or two questions that matter |
| 2 | Scene plan | "ok" | table: every scene 2 to 3 s, what appears, what his body does, expression, camera, join |
| 3 | Voice text | - | clean text for ElevenLabs and settings, then wait for the MP3 |
| 4 | Word times | MP3 | the second of every word, scene lengths |
| 5 | Scenes in C++ | - | new library pieces and all scenes, timed to the words |
| 6 | Look, fix, director | - | worst problems fixed, two director rounds at most |
| 7 | Draft | - | half-size video with the voice, captions, tags and music |
| 8 | Thumbnail | - | 1080x1920 picture in the channel style |
| 9 | Delivery | - | video, thumbnail, title, description |
| 10 | After approval | "approved" | full-size video, library updated |

Stop for the user after steps 1, 2 and 3 (the voice can only come from them) and after the draft. Otherwise go on by yourself and report briefly. If the user says to skip a stop, skip it.

Copy the steps into a task list, because one episode is long and may run past the memory of one conversation.

## Before you start

- The engine is `cpp/library/` in the project repository (read its `README.md`: every character, object and background, and how to place them). The finished example is `episodes/dumbest_man_cavemen/`. The look in numbers is `style.md`.
- If they are missing, unpack `assets/engine.tar.gz` of this skill into the project folder (only the packaged copy of the skill has it). If that is missing too, ask for the repository.
- Tools: g++, ffmpeg, node with playwright, python with numpy and opencv (`pip install numpy opencv-python-headless pocketsphinx fonttools` in a venv; set `PY` to its python).
- Read the user's saved notes and preferences too. They hold standing wishes about videos, and they win over this file.

## 1. Story

Read `references/story.md`. In short: one idea, about 185 words, 60 to 70 seconds. The danger is in the first sentence, he travels from place to place and makes everything worse by himself, one running joke (his hot dog), and a last line that sends him into the next disaster so the video loops. Use new places and new gags in every episode.

## 2. Scene plan

Read `references/movement_and_joins.md` first: he moves in every scene, and every change of place is covered. One line of voice = one scene of 2 to 3 seconds (1.3 s is fine for a two-word joke). A table with: number, time, voice, what appears, what his body does, his expression, camera, how it joins the next scene. One clear action per scene, readable on a phone in half a second.

## 3. Voice text

Give a clean copy block with only the words to speak: numbers written as words, no labels, no scene numbers. Suggested settings: a dry, serious male narrator, stability about 50%, similarity about 75%, style 0 to 10%, speed 1.0 to 1.05. Point out the one joke that needs a small pause. Then ask for the MP3.

## 4. Word times

Write `scenes.txt` with the spoken words, one line for each scene, then:

```bash
$PY scripts/align_voice.py voice.mp3 scenes.txt episodes/<name>
```

It listens freely first and says how well the recording matches the script (90% is normal; the caveman episode had that, and its text was right). If the match is low, compare the lines it heard and ask the user, since they may have changed the text. It writes `timing.hpp`, which the film uses. Tell the user the length and any scene over 3.2 s.

## 5. Scenes in C++

Copy `assets/film_template.cpp` to `episodes/<name>/film.cpp` and write one `case` for each scene. Read `references/scenes.md` first: it has the helpers, the motion and camera rules, and the mistakes that cost time in the first episode.

- New characters, objects and places go into `cpp/library/`, one file each, so later episodes can use them. Keep the bandana boy as he is; he is approved.
- Every gag happens on its word: use `cue(word)`, never a typed-in time.
- Build movement and joins in from the first version of each scene. `T` runs on through a cut, so `b.walk(T*7.4f)` keeps his steps going from one scene to the next.

```bash
scripts/film.sh episodes/<name> build
scripts/film.sh episodes/<name> stills s05 7.6 8.0 8.5
```

Then really look at the picture. A scene that is not looked at is a scene with a broken hand in it.

## 6. Look, fix, then the annoying director

1. `film.sh episodes/<name> sheets` draws the whole film. Look at every sheet, zoom in on faces, hands, feet and places where things touch, and fix what looks worst.
2. Start one separate agent as the director, with the brief in `references/director.md`. The user asked for this step, so it needs no new permission.
3. Fix the complaints, draw the same moments again, and look. A fix can make things worse; the breath in the caveman episode did.
4. Send it back to the same director for round 2, and fix what that finds. Two rounds is the limit the user set.
5. Tell the user both scores and what changed, and be honest about what was only partly solved and that nobody re-judged the last fixes.

## 7. Draft

```bash
scripts/film.sh episodes/<name> check      # camera never freezes, no blank picture, which scenes hardly move, and a sheet of every cut
scripts/film.sh episodes/<name> render     # run in the background; about 1.6 s a picture on 4 cores, 50 min for 65 s
scripts/film.sh episodes/<name> join voice.mp3 videos/<name>_draft.mp4
```

Fix everything `check` reports before the render, since a render costs almost an hour. Look at its `joins.jpg`: three pictures before and three after every cut. A new place that is not covered, or a movement that stops at the cut, goes back to step 5. For movement, aim for half of the picture moving and under 10% quiet time (the reference has 55% and 5%; the caveman draft had only 20% and 26%, and the user noticed). A scene it lists may stay only when standing still is the joke. Get the user's yes before a long render. After joining, take pictures out of the finished MP4 at five or more punch words and compare them with the words, look at the first and last picture (they should match, for the loop), and only then call it finished. After changing one scene, delete only its clip and run `render` again.

**Captions and tags are always part of the draft** (the user's standing wish). Tags are small cream labels near the top, like "FRIES FOUND: 0". Write them in `episodes/<name>/tags.txt`, one a line: `scene.word  seconds  TEXT` (word 0 = the scene's first word). Use them only where they add something: a running count, a label for somebody who is not obvious, a dry joke the voice does not say. About one in three scenes, up to 4 words, at least 0.5 s, never the same words as the caption under it. `captions.py` draws both. Look at each tag on its picture: it must not cover a face. Music goes in too when the user has sent some. None of this needs a new render:

```bash
$PY scripts/captions.py episodes/<name> /tmp/caps.ass                         # captions + tags; then join with CAPS=/tmp/caps.ass in front
scripts/music.sh joined.mp4 voice.mp3 music.mp3 videos/<name>_draft_v2.mp4    # music 17 dB under the voice, last number changes it
```

Keep the user's music file itself out of a public repository.

Work on the thumbnail while it renders. Give the user a time based on the scenes already done.

## 8. Thumbnail

Read `references/thumbnails.md` and look at the pictures in `references/thumbnails/` if that folder is there. It is a separately composed picture with a big 3D title on top, the boy calm in front, and total chaos behind him.

## 9. Delivery

Send in one message:
- the video file and the thumbnail,
- a title (up to about 70 characters, a "What if" question or the thumbnail words),
- a description, written the way the user's saved notes ask, with a question for the comments and a few hashtags,
- two or three lines on what to look at, and the one next step.

Say what was checked and what was not. Say so if there is no music or no sound effects.

## 10. After approval

- Full size: `H=1920 film.sh ... render`, then `join` (about four times as long as the draft, so tell the user first).
- `cpp/library/build.sh` redraws the library pictures. Add new pieces to `cpp/library/make_pictures.cpp` and its `README.md`.
- Commit and push the episode folder and the library. Check whether the repository is public: no private details, uploads or other people's pictures go into it.
