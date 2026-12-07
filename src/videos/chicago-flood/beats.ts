export type SceneKind =
  | "pile"
  | "coal-tunnel"
  | "deep-town"
  | "wall"
  | "mud-weeks"
  | "april-bridge"
  | "breach"
  | "under-loop"
  | "fish-drain"
  | "truckloads"
  | "reopen"
  | "fibre";

export type CameraMove = "push" | "orbit" | "pull" | "drift";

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
 * CHICAGO FLOOD — 5:57 a.m., April 13, 1992.
 *
 * A pile driven into the Chicago River bed three and a half feet from a freight
 * tunnel abandoned in 1959 lets 250 million gallons into sixty miles of tunnel
 * forty feet under the Loop; nobody dies and the bill is two billion dollars.
 * Beat boundaries follow audio/words.json (sentence starts; the picture cuts a
 * few frames early). Every beat is a camera position inside one continuous
 * world: the Kinzie Street bridge, the river, the Loop block and the tunnel.
 */
export const FPS = 30;

export const BEATS: Beat[] = [
  { id: "hook", from: 0, to: 188, scene: "pile", camera: "orbit" },
  { id: "coal-tunnel", from: 188, to: 379, scene: "coal-tunnel", camera: "orbit" },
  { id: "forty-feet", from: 379, to: 476, scene: "deep-town", camera: "pull" },
  { id: "clay", from: 476, to: 601, scene: "wall", camera: "push" },
  { id: "mud-weeks", from: 601, to: 717, scene: "mud-weeks", camera: "orbit" },
  { id: "bid", from: 717, to: 806, scene: "april-bridge", camera: "drift" },
  { id: "breach", from: 806, to: 973, scene: "breach", camera: "pull" },
  { id: "basements", from: 973, to: 1094, scene: "under-loop", camera: "pull" },
  { id: "fish", from: 1094, to: 1244, scene: "fish-drain", camera: "orbit" },
  { id: "truckloads", from: 1244, to: 1357, scene: "truckloads", camera: "push" },
  { id: "bill", from: 1357, to: 1486, scene: "reopen", camera: "orbit" },
  { id: "callback", from: 1486, to: 1620, scene: "fibre", camera: "pull" },
];

export const TOTAL = BEATS[BEATS.length - 1].to;

export const TOPIC = {
  slug: "chicago-flood",
  title: "The Piling That Flooded the Chicago Loop",
  description:
    "On April 13, 1992, a pile driven into the Chicago riverbed three and a half feet from a freight tunnel abandoned in 1959 let 250 million gallons of river into sixty miles of tunnel forty feet under the Loop. Downtown flooded from below while the street stayed dry, the damage bill came in near two billion dollars, nobody died, and the city still fights insurers over one word: leak, or flood.",
};