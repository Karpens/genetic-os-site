# Full Marks motion videos

Premium motion-design reels (three.js + GSAP + SVG), rendered frame by frame in headless Chromium.

- `queue.json`: reels waiting to be posted, in order. The daily run posts the first one whose `key` is not in the last 25 Instagram captions.
- `history.json`: every video made so far (subject, level, topic, format). Pick a different subject, level, topic and format for each new one.
- `engine/`: shared page, captions, CTA (`base.js`), renderer (`rec.js`) and music/mix (`audio.py`).
- `<slug>/`: one folder per video: `scene.js`, `words.json` and `vo.mp3` (edge-tts en-US-AndrewNeural with word timings), `cues.json` (music mood and hits).

Make a new one:
1. Write an accurate script (about 45 s) and make `vo.mp3` + `words.json` with edge-tts in the Composio workbench.
2. `mkdir -p ~/videos/motion && cp -r engine ~/videos/motion/ && (cd ~/videos/motion/engine && npm i three@0.160.0 gsap@3.12.5)`
3. Write `<slug>/scene.js` (see the others), check frames with `node rec.js <slug> test 1,5,9,...`, then `node rec.js <slug> render 3` and `python3 audio.py <slug>` (writes `<slug>/final.mp4`).
4. Copy to `videos/<slug>.mp4` + a cover `videos/<slug>.jpg`, add it to `queue.json` and `history.json`, commit and push.
