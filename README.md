# SHATTERED SUNS: Part I, The Battle of Kepler's Crown

A 3-minute animated short (1920x1080, 60 fps) about a war between two galactic empires,
made entirely in code with [Remotion](https://www.remotion.dev/). The flat, saturated
vector look with soft gradient fields and film grain is inspired by modern
science-explainer animation.

**The Solari Dominion** (molten magentas and ambers) and **the Azure Covenant**
(teals, cyans and lime) both claim the star Kepler's Crown. Covenant ace Cmdr. Ayla Ren
and her AI companion Pip fight through a fleet battle, a dogfight, the Sunforge's
star-burning beam, and a fall into a gas giant, then take down the Sunforge.

| Time | Scene |
| --- | --- |
| 0:00 | Cold open |
| 0:10 | The Solari Dominion |
| 0:24 | The Azure Covenant |
| 0:38 | War map: Kepler's Crown |
| 0:50 | Cmdr. Ayla Ren |
| 1:04 | The Solari fleet arrives |
| 1:16 | Fleet battle |
| 1:40 | Cockpit dogfight |
| 1:58 | Sunforge vs Halo Ark |
| 2:14 | The fall |
| 2:28 | Climax |
| 2:44 | Aftermath |
| 2:54 | End title |

## Sound

Every sound (score, lasers, explosions, warps, alarms, the beam, wind) is synthesized
by `scripts/make-audio.mts`. No samples are used. Effects are placed from the same cue
list the video uses (`src/timeline.ts`), so they land on the exact frame.

## Rendering in the cloud

Rendering runs on GitHub Actions, not on a local machine:

- **Render film** (`.github/workflows/render.yml`, run manually) renders 10 chunks of
  1080 frames in parallel, synthesizes the soundtrack, then stitches everything with
  ffmpeg. The MP4 is published as a GitHub Release and uploaded as an artifact.
- **Preview stills** (`.github/workflows/preview.yml`) renders half-size stills of
  selected frames for a quick look.

```bash
gh workflow run render.yml
```

## Local editing

```bash
npm install
npm run studio
```
