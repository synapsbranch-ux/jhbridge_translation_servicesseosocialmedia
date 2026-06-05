/**
 * Exact scene + cue timeline for "One Language Workflow".
 * 28s @ 30fps = 840 frames total. Vertical 1080×1920.
 */

export const FPS = 30;
export const DURATION_IN_FRAMES = 840; // 28s exactly
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

/** seconds → frames */
export const f = (sec: number) => Math.round(sec * FPS);

export type SceneDef = {
  id: number;
  from: number; // start frame
  duration: number; // length in frames
};

/** Scene boundaries (frames). 0,3,6,9,13,17,21,24,28s */
export const SCENES: SceneDef[] = [
  { id: 1, from: 0, duration: 90 }, // 0:00–0:03  complexity
  { id: 2, from: 90, duration: 90 }, // 0:03–0:06  chaos
  { id: 3, from: 180, duration: 90 }, // 0:06–0:09  dashboard reveal
  { id: 4, from: 270, duration: 120 }, // 0:09–0:13  upload
  { id: 5, from: 390, duration: 120 }, // 0:13–0:17  interpreter calendar
  { id: 6, from: 510, duration: 120 }, // 0:17–0:21  secure workflow board
  { id: 7, from: 630, duration: 90 }, // 0:21–0:24  global network
  { id: 8, from: 720, duration: 120 }, // 0:24–0:28  logo lockup
];

/** A tiny overlap so cross-fades never flash the bare background. */
export const SCENE_OVERLAP = 12;

/** SFX cue points (absolute frames). */
export const SFX = {
  digitalPulse: [2],
  shimmer: [16, 742],
  whoosh: [88, 268, 388, 508, 628],
  magneticSnap: [180],
  softImpact: [184, 720],
  // scene 2 light clicks as chaos cards appear
  clicks: [104, 120, 136, 152, 168],
  // scene 4 upload
  uploadTick: [330],
  glassClick: [360, 470],
  dragWhoosh: [300],
  // scene 5 calendar
  calendarPop: [430],
  successChime: [486, 612],
  // scene 6 checklist + lock
  ticks: [540, 558, 576, 594],
  lockChime: [600],
  // scene 7 network
  networkPulse: [636, 654, 672, 690],
  // scene 8 final
  finalHit: [722],
} as const;

/** Caption copy per scene (kept here so timing + words live together). */
export const CAPTIONS = {
  s1: "Language work gets complex.",
  s2: "Documents. Interpreters. Tools. Deadlines.",
  s3: "JHBRIDGE brings it into one workflow.",
  s4: "Upload a document. Choose the service.",
  s5: "Book interpretation in seconds.",
  s6: "Track every step securely.",
  s7: "Built for real multilingual moments.",
  s8: "Translation and interpretation without friction.",
  s8cta: "Follow the language bridge.",
} as const;
