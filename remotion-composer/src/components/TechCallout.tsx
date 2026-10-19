import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveAsset } from "../lib/resolveAsset";

/**
 * Technical callout over footage: a marker on the real spot where a part sits,
 * a guide line, a reference + name label and a card holding a drawing of the
 * part. It is the overlay an industrial-parts maker uses to say "this piece is
 * in here" without the footage having to show it.
 *
 * Geometry is in % of the frame, so the same cut can be re-pointed at another
 * clip by changing the anchor. The card image comes from the cut's `images[0]`
 * (staged like any other media).
 */
interface TechCalloutProps {
  /** Where the marker sits on the footage, in % of frame width / height. */
  anchorX?: number;
  anchorY?: number;
  /** Top-left of the card, in % of the frame. */
  cardX?: number;
  cardY?: number;
  /** Card width in % of the frame width; height follows the image ratio. */
  cardWidth?: number;
  cardAspect?: number;
  /** Product reference, big and bold, e.g. "GN 949-200-*20-D". */
  reference?: string;
  /** Product name under the reference, small caps. */
  name?: string;
  cardImage?: string;
  accentColor?: string;
  textColor?: string;
  /** Frames at the end during which everything fades out. */
  outFrames?: number;
}

export const TechCallout: React.FC<TechCalloutProps> = ({
  anchorX = 35,
  anchorY = 35,
  cardX = 65,
  cardY = 42,
  cardWidth = 31,
  cardAspect = 1.2,
  reference = "",
  name = "",
  cardImage,
  accentColor = "#E2001A",
  textColor = "#FFFFFF",
  outFrames = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const u = Math.min(width, height * (16 / 9)) / 1280; // type scales with the frame

  const px = (pctX: number) => (pctX / 100) * width;
  const py = (pctY: number) => (pctY / 100) * height;

  const markerPop = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 160 } });
  const lineDraw = interpolate(frame, [16, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const labelIn = spring({ frame: frame - 30, fps, config: { damping: 18, stiffness: 110 } });
  const cardWipe = interpolate(frame, [34, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [durationInFrames - outFrames, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ax = px(anchorX);
  const ay = py(anchorY);
  const cx = px(cardX);
  const cy = py(cardY);
  const cw = px(cardWidth);
  const ch = cw / cardAspect;
  // guide line: horizontal from the marker, then vertical onto the card's nearest
  // horizontal edge (its bottom edge when the card sits above the marker)
  const cardAbove = cy + ch < ay;
  const elbowX = cx + cw / 2;
  const endY = cardAbove ? cy + ch : cy;
  const path = `M ${ax} ${ay} H ${elbowX} V ${endY}`;
  const marker = 11 * u;

  return (
    <AbsoluteFill style={{ opacity: fadeOut, pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {/* a dark underlay first: a white line alone disappears on bright footage */}
        <path d={path} fill="none" stroke="rgba(0,0,0,.55)" strokeWidth={5.2 * u} pathLength={1}
          strokeDasharray={1} strokeDashoffset={1 - lineDraw} />
        <path d={path} fill="none" stroke={textColor} strokeWidth={2.4 * u} pathLength={1}
          strokeDasharray={1} strokeDashoffset={1 - lineDraw} />
        <rect
          x={ax - (marker * markerPop) / 2}
          y={ay - (marker * markerPop) / 2}
          width={marker * markerPop}
          height={marker * markerPop}
          fill={textColor}
          stroke="rgba(0,0,0,.55)"
          strokeWidth={2.4 * u}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy - 76 * u,
          opacity: labelIn,
          transform: `translateY(${(1 - labelIn) * 10 * u}px)`,
          color: textColor,
          textShadow: "0 2px 10px rgba(0,0,0,.7)",
          fontFamily: "'Helvetica Neue', Arial, sans-serif",
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ fontSize: 33 * u, fontWeight: 800, letterSpacing: 0.4 * u }}>{reference}</div>
        <div style={{ fontSize: 16 * u, fontWeight: 500, letterSpacing: 1.4 * u, opacity: 0.9, marginTop: 4 * u }}>
          {name}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          width: cw,
          height: ch,
          background: accentColor,
          clipPath: `inset(0 ${(1 - cardWipe) * 100}% 0 0)`,
          boxShadow: "0 8px 30px rgba(0,0,0,.35)",
          overflow: "hidden",
        }}
      >
        {cardImage ? (
          <Img src={resolveAsset(cardImage)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
