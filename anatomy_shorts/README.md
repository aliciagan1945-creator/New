# Anatomy shorts

Vertical 1080x1920, 30 fps shorts in the "build the animal" style. Every picture is drawn by our own C++ renderer (no outside models or footage).

| Folder | Videos | Number in the program |
|---|---|---|
| `birds/` | Philippine Eagle, Woodpecker, Tandang | 7, 10, 2 |
| `mammals/` | Hamster, Bear | 1, 2 |

- Build: `bash b.sh` inside the folder. Needs `g++` and `ffmpeg`.
- Look at one moment: `bash sheet.sh 1 .3 5.0 12.5` writes `st/1.png` (make `st/` first).
- Full render: `bash all.sh 1080 1920 full 55` writes `full/v<number>.mp4` without sound.
- Sound: `python snd.py <number> [voice.mp3]` writes `a<number>.wav`.
- `mammals/vo/s_1.txt` and `s_2.txt` are the scripts: `|` starts a shot, `^` marks the word an action waits for, `*word*` is yellow in the caption.
- New voice for a mammal video: get word times (`birds/vo/stt.py`), then `python beats.py <number> words.json <seconds>`. Shots, actions and captions move to the voice.
