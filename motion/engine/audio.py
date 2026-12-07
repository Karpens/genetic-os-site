"""python3 audio.py <slug>  -> <slug>/final.mp4
Music: an ambient pad in the key/mood from <slug>/cues.json, a soft pulse, and whoosh/boom/tick
hits at the cue times, mixed under the loudness-normalised voice."""
import json, sys, wave, subprocess, os
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', sys.argv[1])
w = json.load(open(f'{D}/words.json'))['words']
cfg = json.load(open(f'{D}/cues.json'))
sr = 44100; DUR = w[-1][0] + w[-1][1] + 1.6; n = int(sr * DUR); t = np.arange(n) / sr; rs = np.random.RandomState(cfg.get('seed', 3))
mix = np.zeros(n)
moods = {'minor': [[220, 261.63, 329.63], [174.61, 220, 261.63], [130.81, 196, 261.63], [196, 246.94, 293.66]],
         'bright': [[261.63, 329.63, 392.0], [196.0, 246.94, 293.66], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63]],
         'deep': [[146.83, 174.61, 220], [116.54, 146.83, 174.61], [130.81, 164.81, 196], [110, 138.59, 164.81]]}
ch = moods[cfg.get('mood', 'minor')]
for k in range(int(DUR / 4) + 1):
    a = int(k * 4 * sr); b = min(n, int((k + 1) * 4 * sr) + int(.8 * sr)); tt = np.arange(b - a) / sr
    env = np.minimum(1, tt / .8) * np.minimum(1, np.maximum(0, (b - a) / sr - tt) / .8)
    for f in ch[k % 4]:
        for det in (-.7, .7): mix[a:b] += .12 * np.sin(2 * np.pi * f * (1 + det / 440) * tt + rs.rand() * 6) * env
    mix[a:b] += .18 * np.sin(2 * np.pi * ch[k % 4][0] / 2 * tt) * env
mix = np.convolve(mix, np.ones(30) / 30, 'same')
bpm = cfg.get('bpm', 100); bt = 60 / bpm
x = np.arange(int(.3 * sr)) / sr; kick = np.sin(2 * np.pi * (50 + 80 * np.exp(-x * 30)) * x) * np.exp(-x * 12)
tk = cfg.get('pulse_from', 4.0)
while tk < DUR - 1.5:
    i = int(tk * sr); L = min(len(kick), n - i); mix[i:i + L] += .33 * kick[:L]; tk += bt
def whoosh(t0, dur=.7, amp=.2):
    i = int(t0 * sr); L = min(int(dur * sr), n - i)
    if L <= 0: return
    nz = np.convolve(rs.randn(L), np.ones(20) / 20, 'same'); mix[i:i + L] += amp * nz * np.linspace(0, 1, L) ** 2
def boom(t0, amp=.5):
    i = int(t0 * sr); x = np.arange(int(1.2 * sr)) / sr; s = np.sin(2 * np.pi * (40 + 60 * np.exp(-x * 8)) * x) * np.exp(-x * 3); L = min(len(s), n - i)
    if L > 0: mix[i:i + L] += amp * s[:L]
def tick(t0, amp=.25, f=1800):
    i = int(t0 * sr); x = np.arange(int(.06 * sr)) / sr; s = np.sin(2 * np.pi * f * x) * np.exp(-x * 80); L = min(len(s), n - i)
    if L > 0: mix[i:i + L] += amp * s[:L]
def wt(v): return w[v][0] if isinstance(v, int) else float(str(v).lstrip('t'))
for c in cfg.get('cues', []):
    kind, at = c[0], wt(c[1]); amp = c[2] if len(c) > 2 else None
    if kind == 'boom': boom(at, amp or .5)
    elif kind == 'whoosh': whoosh(at - .6, .7, amp or .2)
    elif kind == 'tick': tick(at, amp or .25)
mix *= np.minimum(1, t / 1.0) * np.minimum(1, np.maximum(0, DUR - t) / 1.5)
mix = mix / np.abs(mix).max() * .2
with wave.open(f'{D}/music.wav', 'wb') as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(sr); wv.writeframes((np.clip(np.stack([mix, mix], 1), -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{D}/silent.mp4', '-i', f'{D}/vo.mp3', '-i', f'{D}/music.wav', '-filter_complex',
                '[1:a]aresample=44100,pan=stereo|c0=c0|c1=c0,loudnorm=I=-15:TP=-1.5:LRA=11[v];[v][2:a]amix=inputs=2:duration=longest:normalize=0[a]',
                '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{D}/final.mp4'], check=True)
print('final', DUR)
