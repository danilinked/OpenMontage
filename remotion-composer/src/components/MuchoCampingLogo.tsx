import { loadFont } from "@remotion/google-fonts/Baloo2";

const { fontFamily } = loadFont();

interface MuchoCampingLogoProps {
  fontSize?: number;
  color?: string;
  accentColor?: string;
}

// Faithful recreation of the MuchoCamping wordmark: the brand replaces the
// "A" in "CAMPING" with a mountain + sun glyph. Source raster is 266x28px
// (site's only asset) — too small to use directly at hero size, so this is
// rebuilt as crisp vector text + SVG icon instead of upscaling the pixels.
export const MuchoCampingLogo: React.FC<MuchoCampingLogoProps> = ({
  fontSize = 96,
  color = "#137C61",
  accentColor = "#F1DD30",
}) => {
  const iconSize = fontSize * 0.62;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        fontFamily,
        fontWeight: 800,
        fontSize,
        color,
        lineHeight: 1,
      }}
    >
      <span>MUCHOC</span>
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: iconSize,
          height: iconSize,
          transform: `translateY(${fontSize * 0.06}px)`,
        }}
      >
        <svg width={iconSize} height={iconSize} viewBox="0 0 64 64">
          <polygon points="32,4 60,58 4,58" fill={color} />
          <circle cx="32" cy="42" r="9" fill={accentColor} />
        </svg>
      </span>
      <span>MPING</span>
    </div>
  );
};
