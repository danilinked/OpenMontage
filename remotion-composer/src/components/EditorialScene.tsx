import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

// Cargar las fuentes explícitamente: si dependen de que el host las tenga
// instaladas (Inter en un Mac sí, en un VPS Linux no), el render cae en silencio
// a DejaVu Sans y la plantilla cambia de aspecto según dónde se renderice.
const { fontFamily: INTER } = loadInter("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] });
const { fontFamily: MONO } = loadJetBrainsMono("normal", { weights: ["500", "700"], subsets: ["latin"] });

interface EditorialSceneProps {
  kicker?: string;
  text: string;
  stat?: string;
  statLabel?: string;
  accentColor?: string;
  textColor?: string;
  kickerColor?: string;
}

export const EditorialScene: React.FC<EditorialSceneProps> = ({
  kicker,
  text,
  stat,
  statLabel,
  accentColor = "#137C61",
  textColor = "#0F2E27",
  kickerColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rise = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const barWidth = interpolate(
    spring({ frame: frame - 6, fps, config: { damping: 16, stiffness: 90 } }),
    [0, 1],
    [0, 96]
  );
  const statPop = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 140 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "flex-start",
        padding: "0 70px 220px 70px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "940px",
          opacity: rise,
          background: "rgba(255,255,255,0.96)",
          borderRadius: 20,
          padding: "36px 40px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
        }}
      >
        {/* Accent bar */}
        <div
          style={{
            height: 6,
            width: barWidth,
            backgroundColor: accentColor,
            borderRadius: 3,
            marginBottom: 18,
          }}
        />

        {/* Kicker */}
        {kicker && (
          <div
            style={{
              fontFamily: `${MONO}, monospace`,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: kickerColor || accentColor,
              marginBottom: 12,
            }}
          >
            {kicker}
          </div>
        )}

        {/* Headline */}
        <div
          style={{
            transform: `translateY(${interpolate(rise, [0, 1], [24, 0])}px)`,
            fontFamily: `${INTER}, system-ui, sans-serif`,
            fontWeight: 800,
            fontSize: 72,
            lineHeight: 1.1,
            color: textColor,
            textAlign: "left",
          }}
        >
          {text}
        </div>

        {/* Optional stat card */}
        {stat && (
          <div
            style={{
              marginTop: 28,
              opacity: statPop,
              transform: `translateY(${interpolate(statPop, [0, 1], [16, 0])}px)`,
              display: "inline-block",
              background: "rgba(19,124,97,0.08)",
              borderRadius: 14,
              borderTop: `6px solid ${accentColor}`,
              padding: "20px 30px",
            }}
          >
            <div
              style={{
                fontFamily: `${INTER}, system-ui, sans-serif`,
                fontWeight: 800,
                fontSize: 58,
                color: accentColor,
                lineHeight: 1,
              }}
            >
              {stat}
            </div>
            {statLabel && (
              <div
                style={{
                  marginTop: 6,
                  fontFamily: `${INTER}, system-ui, sans-serif`,
                  fontWeight: 600,
                  fontSize: 22,
                  color: "#0F2E27",
                }}
              >
                {statLabel}
              </div>
            )}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
