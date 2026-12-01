import React, { useId } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export const DRYLY = {
  paper: "#F5EFE6",
  ink: "#241726",
  red: "#D94E41",
  teal: "#2E6F73",
  gold: "#E8A838",
  cork: "#C9A46A",
  manila: "#E8D8B8",
  chalk: "#FFFDF8",
  skin: "#FBF6DC",
  skinShade: "#EFE7C8",
  navy: "#2C3444",
  navyDark: "#232A38",
} as const;

export type MascotExpression =
  | "deadpan"
  | "skeptical"
  | "alarmed"
  | "explaining"
  | "sipping"
  | "smug"
  | "exhausted";

type Hold = "none" | "mug" | "polaroid" | "pin";

export type DrylyMascotProps = {
  expression?: MascotExpression;
  /** Width in px. Height follows the 600x800 design canvas. */
  width?: number;
  /** Mirror the cap brim / lean. */
  flip?: boolean;
  /** Degrees of head tilt, -6..6. */
  tilt?: number;
  /** What the mitten is holding. */
  hold?: Hold;
  /** Disable the idle blink (for a frozen reaction frame). */
  blink?: boolean;
  style?: React.CSSProperties;
};

type Face = {
  lid: number; // how far the upper lid covers the eye, 0..1
  lidLeft: number;
  lidRight: number;
  pupil: number; // pupil radius
  pupilX: number;
  pupilY: number;
  browY: number;
  browLeftY: number;
  browRightY: number;
  mouth: "line" | "flat" | "o" | "smirk" | "hidden";
  mouthY: number;
};

const FACES: Record<MascotExpression, Face> = {
  deadpan: { lid: 0.5, lidLeft: 0.5, lidRight: 0.5, pupil: 19, pupilX: -2, pupilY: 8, browY: 328, browLeftY: 328, browRightY: 328, mouth: "line", mouthY: 562 },
  skeptical: { lid: 0.58, lidLeft: 0.66, lidRight: 0.44, pupil: 18, pupilX: -11, pupilY: 10, browY: 326, browLeftY: 314, browRightY: 332, mouth: "flat", mouthY: 564 },
  alarmed: { lid: 0.16, lidLeft: 0.16, lidRight: 0.16, pupil: 15, pupilX: 0, pupilY: 2, browY: 306, browLeftY: 300, browRightY: 300, mouth: "o", mouthY: 566 },
  explaining: { lid: 0.46, lidLeft: 0.46, lidRight: 0.46, pupil: 19, pupilX: -6, pupilY: 7, browY: 324, browLeftY: 320, browRightY: 326, mouth: "flat", mouthY: 564 },
  sipping: { lid: 0.55, lidLeft: 0.55, lidRight: 0.55, pupil: 19, pupilX: -4, pupilY: 8, browY: 326, browLeftY: 326, browRightY: 326, mouth: "hidden", mouthY: 566 },
  smug: { lid: 0.54, lidLeft: 0.56, lidRight: 0.5, pupil: 19, pupilX: -1, pupilY: 7, browY: 322, browLeftY: 320, browRightY: 318, mouth: "smirk", mouthY: 562 },
  exhausted: { lid: 0.78, lidLeft: 0.8, lidRight: 0.76, pupil: 17, pupilX: -5, pupilY: 12, browY: 334, browLeftY: 336, browRightY: 336, mouth: "line", mouthY: 568 },
};

const EYE = { leftX: 212, rightX: 388, y: 424, rx: 64, ry: 52 };

/** One eye with a heavy, hand-inked upper lid (the channel's deadpan signature). */
const Eye: React.FC<{
  cx: number;
  cy: number;
  face: Face;
  side: "left" | "right";
  clipId: string;
  closed: boolean;
}> = ({ cx, cy, face, side, clipId, closed }) => {
  const lid = closed ? 1 : side === "left" ? face.lidLeft : face.lidRight;
  const top = cy - EYE.ry;
  const lidCurveY = top + EYE.ry * 2 * lid;
  // Lid is a cream mask over the top of the eye, with a plum line along its edge.
  const mask = `M ${cx - EYE.rx - 10} ${top - 12} L ${cx + EYE.rx + 10} ${top - 12} L ${cx + EYE.rx + 10} ${lidCurveY} Q ${cx} ${lidCurveY + 16} ${cx - EYE.rx - 10} ${lidCurveY} Z`;
  return (
    <g>
      <clipPath id={clipId}>
        <ellipse cx={cx} cy={cy} rx={EYE.rx} ry={EYE.ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={EYE.rx} ry={EYE.ry} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={5} />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={cx + face.pupilX} cy={cy + face.pupilY} r={face.pupil} fill={DRYLY.ink} />
        <circle cx={cx + face.pupilX - 4} cy={cy + face.pupilY - 5} r={3.4} fill={DRYLY.chalk} opacity={0.9} />
      </g>
      <path d={mask} fill={DRYLY.skin} />
      <path
        d={`M ${cx - EYE.rx - 2} ${lidCurveY} Q ${cx} ${lidCurveY + 16} ${cx + EYE.rx + 2} ${lidCurveY}`}
        fill="none"
        stroke={DRYLY.ink}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </g>
  );
};

export const DrylyMascot: React.FC<DrylyMascotProps> = ({
  expression = "deadpan",
  width = 420,
  flip = false,
  tilt = 0,
  hold = "none",
  blink = true,
  style,
}) => {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, "");
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const face = FACES[expression];

  // Slow idle blink every 4.6 s, 4 frames closed. Never on the alarm take.
  const cycle = Math.round(4.6 * fps);
  const phase = frame % cycle;
  const closed = blink && expression !== "alarmed" && phase >= cycle - 4 && phase < cycle - 0;

  const holdMug = hold === "mug" || expression === "sipping";
  const height = (width / 600) * 800;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 600 800"
      aria-hidden="true"
      style={{ display: "block", overflow: "visible", ...style }}
    >
      <defs>
        <clipPath id={`${uid}-head`}>
          <path d="M300 220 C 178 220 82 288 76 402 C 70 522 148 640 300 640 C 452 640 530 522 524 402 C 518 288 422 220 300 220 Z" />
        </clipPath>
      </defs>

      <g transform={`translate(300 430) rotate(${(flip ? -1 : 1) * tilt}) translate(-300 -430)`}>
        {/* shoulders + collar (behind the head) */}
        <path
          d="M96 652 L226 596 L270 652 L300 702 L330 652 L374 596 L504 652 L584 800 L16 800 Z"
          fill={DRYLY.navy}
          stroke={DRYLY.ink}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M258 628 L300 712 L342 628 L322 606 L300 660 L278 606 Z" fill={DRYLY.skin} stroke={DRYLY.ink} strokeWidth={5} strokeLinejoin="round" />

        {/* head */}
        <path
          d="M300 220 C 178 220 82 288 76 402 C 70 522 148 640 300 640 C 452 640 530 522 524 402 C 518 288 422 220 300 220 Z"
          fill={DRYLY.skin}
          stroke={DRYLY.ink}
          strokeWidth={6}
        />
        {/* flat right-cheek shade, hand-inked not gradient */}
        <g clipPath={`url(#${uid}-head)`}>
          <path d="M398 262 C 500 330 506 500 406 606 C 470 566 510 470 510 392 C 510 316 462 276 398 262 Z" fill={DRYLY.skinShade} opacity={0.95} />
        </g>

        {/* cap */}
        <path
          d="M300 108 C 170 108 62 158 58 244 C 56 264 70 278 92 282 L508 282 C 530 278 544 264 542 244 C 538 158 430 108 300 108 Z"
          fill={DRYLY.navy}
          stroke={DRYLY.ink}
          strokeWidth={6}
        />
        <path
          d="M120 262 C 240 300 420 300 520 266 C 548 276 552 290 540 304 C 460 336 220 336 120 306 Z"
          fill={DRYLY.navy}
          stroke={DRYLY.ink}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M64 248 C 180 290 420 290 536 248 L542 274 C 420 316 180 316 58 274 Z" fill={DRYLY.navyDark} stroke={DRYLY.ink} strokeWidth={4} />
        <path d="M404 258 C 460 264 512 276 540 292 C 518 310 464 314 420 300 Z" fill={DRYLY.navy} stroke={DRYLY.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M300 110 C 300 166 268 226 160 258" fill="none" stroke={DRYLY.ink} strokeWidth={4} opacity={0.65} />
        <path d="M300 110 C 300 166 332 226 440 258" fill="none" stroke={DRYLY.ink} strokeWidth={4} opacity={0.65} />
        <ellipse cx={300} cy={104} rx={20} ry={13} fill={DRYLY.navy} stroke={DRYLY.ink} strokeWidth={5} />

        {/* brows */}
        <path d={`M146 ${face.browLeftY} Q 212 ${face.browLeftY - 5} 278 ${face.browLeftY}`} fill="none" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />
        <path d={`M322 ${face.browRightY} Q 388 ${face.browRightY - 5} 454 ${face.browRightY}`} fill="none" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />

        <Eye cx={EYE.leftX} cy={EYE.y} face={face} side="left" clipId={`${uid}-eyeL`} closed={closed} />
        <Eye cx={EYE.rightX} cy={EYE.y} face={face} side="right" clipId={`${uid}-eyeR`} closed={closed} />

        {/* mouth */}
        {face.mouth === "line" && (
          <path d={`M258 ${face.mouthY} Q 300 ${face.mouthY + 2} 342 ${face.mouthY}`} fill="none" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />
        )}
        {face.mouth === "flat" && (
          <path d={`M262 ${face.mouthY} L 338 ${face.mouthY}`} fill="none" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />
        )}
        {face.mouth === "smirk" && (
          <path d={`M262 ${face.mouthY + 2} Q 300 ${face.mouthY - 2} 342 ${face.mouthY - 9}`} fill="none" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />
        )}
        {face.mouth === "o" && <ellipse cx={300} cy={face.mouthY} rx={16} ry={22} fill={DRYLY.ink} />}

        {/* props held by the mitten */}
        {holdMug && (
          <g>
            <path d="M330 556 C 330 540 350 532 380 532 L 420 532 C 438 532 446 544 446 562 L 446 622 C 446 640 436 650 418 650 L 360 650 C 342 650 332 640 332 622 Z" fill={DRYLY.gold} stroke={DRYLY.ink} strokeWidth={6} />
            <path d="M446 566 C 476 560 492 576 490 598 C 488 620 470 632 446 626" fill="none" stroke={DRYLY.ink} strokeWidth={7} />
            <path d="M344 548 L 436 548" stroke={DRYLY.ink} strokeWidth={4} opacity={0.5} />
            <path d="M362 512 C 354 500 366 492 360 480" fill="none" stroke={DRYLY.ink} strokeWidth={4} opacity={0.55} strokeLinecap="round" />
            <path d="M392 508 C 384 496 396 488 390 476" fill="none" stroke={DRYLY.ink} strokeWidth={4} opacity={0.45} strokeLinecap="round" />
            <path d="M386 646 C 392 672 430 676 444 654 C 452 642 438 632 424 638 C 414 644 406 646 400 642 Z" fill={DRYLY.skin} stroke={DRYLY.ink} strokeWidth={5} />
          </g>
        )}

        {hold === "polaroid" && (
          <g transform="translate(120 470) rotate(-7)">
            <rect x={0} y={0} width={188} height={212} rx={3} fill={DRYLY.chalk} stroke={DRYLY.ink} strokeWidth={5} />
            <rect x={14} y={14} width={160} height={146} fill={DRYLY.teal} stroke={DRYLY.ink} strokeWidth={4} />
            <path d="M14 118 L 62 78 L 104 112 L 142 70 L 174 96 L 174 160 L 14 160 Z" fill={DRYLY.cork} stroke={DRYLY.ink} strokeWidth={3} />
            <path d="M78 172 L 120 172" stroke={DRYLY.ink} strokeWidth={3} opacity={0.5} />
          </g>
        )}
        {hold === "pin" && (
          <g>
            <circle cx={394} cy={632} r={20} fill={DRYLY.red} stroke={DRYLY.ink} strokeWidth={5} />
            <circle cx={388} cy={626} r={5} fill={DRYLY.chalk} opacity={0.8} />
            <path d="M414 632 L 446 632" stroke={DRYLY.ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M416 674 C 430 692 462 692 472 674 C 478 662 464 654 452 660 C 440 666 430 668 424 664 Z" fill={DRYLY.skin} stroke={DRYLY.ink} strokeWidth={5} />
          </g>
        )}

        {/* explaining arm: a thick navy sleeve, a cuff, then one clean rounded hand */}
        {expression === "explaining" && hold === "none" && (
          <g>
            {/* sleeve, shoulder to wrist */}
            <path
              d="M424 748 C 498 732 552 690 578 634 L 612 650 C 584 716 518 768 444 784 Z"
              fill={DRYLY.navy}
              stroke={DRYLY.ink}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            {/* cuff */}
            <path
              d="M572 626 L 608 644 L 618 620 L 582 602 Z"
              fill={DRYLY.navyDark}
              stroke={DRYLY.ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {/* open hand, aligned with the forearm */}
            <g transform="translate(596 620) rotate(26)">
              <path
                d="M-33 15 C -41 -3 -31 -21 -13 -27 C -2 -31 10 -27 17 -19 C 24 -27 36 -26 42 -16 C 48 -6 44 7 36 14 C 38 24 30 34 18 37 C 4 40 -11 34 -20 24 C -26 18 -31 16 -33 15 Z"
                fill={DRYLY.skin}
                stroke={DRYLY.ink}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              {/* four finger creases */}
              <path d="M-9 -27 C -7 -16 -10 -5 -15 3" fill="none" stroke={DRYLY.ink} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
              <path d="M6 -28 C 8 -17 5 -5 0 2" fill="none" stroke={DRYLY.ink} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
              <path d="M22 -21 C 24 -12 21 -2 16 5" fill="none" stroke={DRYLY.ink} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
              {/* thumb */}
              <path d="M-31 11 C -47 3 -53 20 -38 27 C -30 31 -24 26 -25 20" fill={DRYLY.skin} stroke={DRYLY.ink} strokeWidth={5} strokeLinejoin="round" />
              {/* wrist crease */}
              <path d="M-19 31 C -5 35 11 32 21 25" fill="none" stroke={DRYLY.ink} strokeWidth={3} strokeLinecap="round" opacity={0.35} />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};
