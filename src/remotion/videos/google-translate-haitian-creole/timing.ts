/**
 * Exact scene + caption timeline for
 * "You Can't Just Google-Translate Haitian Creole".
 * 45s @ 30fps = 1350 frames total.
 *
 * Series companion to "Why Haitian Creole Is Not Broken French": video 1
 * established that Haitian Creole is a real, rule-governed language — so it
 * deserves real translation, not a literal machine guess. Niche-first language
 * & culture content that ties gently back to JHBRIDGE's human translation work.
 */

export const FPS = 30;
export const DURATION_IN_FRAMES = 1350; // 45s exactly
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export type CaptionSegment = { text: string; emphasis?: boolean };

export type SceneDef = {
  id: number;
  from: number; // start frame
  duration: number; // length in frames
};

const s = (sec: number) => Math.round(sec * FPS);

/** Scene boundaries (frames). 0:00,0:04,0:08,0:14,0:20,0:27,0:33,0:39,0:45 */
export const SCENES: SceneDef[] = [
  { id: 1, from: s(0), duration: s(4) }, // 0–4   (120f)  hook
  { id: 2, from: s(4), duration: s(4) }, // 4–8   (120f)  the catch
  { id: 3, from: s(8), duration: s(6) }, // 8–14  (180f)  what MT misses
  { id: 4, from: s(14), duration: s(6) }, // 14–20 (180f)  literal vs meaning
  { id: 5, from: s(20), duration: s(7) }, // 20–27 (210f)  where accuracy matters
  { id: 6, from: s(27), duration: s(6) }, // 27–33 (180f)  meaning merge
  { id: 7, from: s(33), duration: s(6) }, // 33–39 (180f)  what humans keep
  { id: 8, from: s(39), duration: s(6) }, // 39–45 (180f)  resolve + CTA
];

/** SFX cue points (frames). */
export const SFX_CUES = {
  pop: [s(0) + 4],
  glitch: [s(4) + 18, s(14) + 6], // machine "gets it wrong" moments
  whoosh: [s(8), s(14), s(20), s(33)],
  softImpact: [s(4), s(27), s(39)],
  sparkle: [s(27) + 40, s(39) + 14],
  // small pops as the four feature cards / stake bubbles appear
  cardPops: [s(8) + 14, s(8) + 38, s(8) + 62, s(8) + 86],
  bubblePops: [s(20) + 26, s(20) + 56, s(20) + 86, s(20) + 116],
};
