# Baburam Sapure: 3D Music Video

A 9:16 animated video (1080×1920, 60 FPS) made with Remotion and Three.js.
The poem is "Baburam Sapure" by Sukumar Ray.

## Features
- 3D toy-style snake charmer and two cobras
- Vowel-based, loudness-driven lip sync
- Bengali captions with word highlight
- Procedural village, instanced lanterns and lamps
- Bloom, colour grading, soft shadows, particles and film grain

## Requirements
- Node.js 22 or newer
- The voiceover at `public/audio.wav`

## Run locally
```bash
npm install
npm run typecheck
npm run dev       # preview in Remotion Studio
npm run render    # writes out/baburam.mp4
```

## Render on GitHub
Push to `main`, or open **Actions → Render video → Run workflow**.
The video is rendered in 16 parallel parts, joined, and the audio is loudness-normalised.
Download `baburam-video` from the run's Summary page.

## Project structure
```
public/audio.wav      voiceover
src/Video.tsx         timeline, camera, lights
src/config.ts         colours, moods, camera cuts
src/data/srt.ts       caption timing and text
src/Captions.tsx      caption style
src/audio.ts          loudness analysis
src/three/            characters, set, props, effects
```

## Common edits
| Change | File |
|---|---|
| Caption text or timing | `src/data/srt.ts` |
| Mood colours and camera cuts | `src/config.ts` |
| Camera positions | `view()` in `src/Video.tsx` |
| Bloom and grading | `src/three/fx.tsx` |