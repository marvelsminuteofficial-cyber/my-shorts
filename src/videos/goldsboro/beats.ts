export type SceneKind =
  | "breakup"
  | "wing-leak"
  | "bailout"
  | "release"
  | "fuse"
  | "parachute"
  | "switch"
  | "impact"
  | "two-switches"
  | "depth"
  | "report"
  | "easement";

export type CameraMove = "push" | "orbit" | "zoom" | "tilt" | "pull";

export type Beat = {
  id: string;
  from: number;
  to: number;
  /** The bespoke scene id for this beat — a component in ./scenes. */
  scene: SceneKind;
  /** The dominant camera choreography; the scene interprets it. */
  camera: CameraMove;
};

/**
 * GOLDSBORO — Faro, North Carolina, January 23-24, 1961.
 *
 * A B-52G breaks up over a tobacco county and drops two Mark 39 Mod 2 hydrogen
 * bombs, each good for 3.8 megatons. One bomb runs its whole firing chain and
 * stops at a single safe switch; the other sinks into the mud and buries its
 * fusion stage one hundred eighty feet down. Beat boundaries follow
 * audio/words.json (sentence starts; the picture cuts 4-6 frames early).
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  { id: "hook", from: 0, to: 187, scene: "breakup", camera: "orbit" },
  { id: "leak", from: 187, to: 304, scene: "wing-leak", camera: "orbit" },
  { id: "jump", from: 304, to: 440, scene: "bailout", camera: "tilt" },
  { id: "release", from: 440, to: 556, scene: "release", camera: "push" },
  { id: "chain", from: 556, to: 703, scene: "fuse", camera: "push" },
  { id: "landing", from: 703, to: 817, scene: "parachute", camera: "orbit" },
  { id: "switch", from: 817, to: 979, scene: "switch", camera: "push" },
  { id: "mud", from: 979, to: 1072, scene: "impact", camera: "zoom" },
  { id: "clocks", from: 1072, to: 1178, scene: "two-switches", camera: "orbit" },
  { id: "dig", from: 1178, to: 1318, scene: "depth", camera: "push" },
  { id: "report", from: 1318, to: 1481, scene: "report", camera: "push" },
  { id: "callback", from: 1481, to: 1587, scene: "easement", camera: "pull" },
];

export const TOTAL = BEATS[BEATS.length - 1].to;

export const TOPIC = {
  slug: "goldsboro",
  title: "The Two H-Bombs That Fell on a North Carolina Farm",
  description:
    "At 12:35 a.m. on January 24, 1961, a leaking B-52 broke up over Faro, North Carolina and dropped two Mark 39 hydrogen bombs, each good for 3.8 megatons. One bomb ran its entire firing chain and stopped dead at a single low-voltage safe switch; the other buried its fusion stage a hundred eighty feet under a plowed field, where it still sits. Engineers later wrote that one switch stood between America and catastrophe.",
};