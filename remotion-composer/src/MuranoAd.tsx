import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { CaptionOverlay } from "./components/CaptionOverlay";
import { resolveAsset } from "./lib/resolveAsset";

// ---------------------------------------------------------------------------
// Anuncio de producto cuadrado (1080×1080). Maquetación según las guías de
// Remotion: zona segura 80 px laterales / 100 px arriba y abajo, titulares
// >= 84 px, texto de apoyo >= 44 px. Parámetros con esquema Zod para poder
// editarlos desde el panel lateral del Studio.
// ---------------------------------------------------------------------------

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const SAFE_X = 80;
export const SAFE_Y = 100;

const seconds = z.number().min(0);

const photoScene = z.object({
  kind: z.literal("photo"),
  from: seconds,
  to: seconds,
  src: z.string(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
});
const statScene = z.object({
  kind: z.literal("stat"),
  from: seconds,
  to: seconds,
  src: z.string(),
  value: z.string(),
  unit: z.string(),
  label: z.string(),
});
const specsScene = z.object({
  kind: z.literal("specs"),
  from: seconds,
  to: seconds,
  title: z.string(),
  items: z.array(z.object({ value: z.string(), label: z.string() })).min(1).max(4),
});
const packScene = z.object({
  kind: z.literal("pack"),
  from: seconds,
  to: seconds,
  src: z.string(),
  headline: z.string(),
  subtitle: z.string(),
});
const endScene = z.object({
  kind: z.literal("end"),
  from: seconds,
  to: seconds,
  src: z.string(),
  headline: z.string(),
  subtitle: z.string(),
  url: z.string(),
});

const scene = z.discriminatedUnion("kind", [photoScene, statScene, specsScene, packScene, endScene]);
type Scene = z.infer<typeof scene>;

export const MuranoAdSchema = z.object({
  accent: zColor(),
  brand: zColor(),
  dark: zColor(),
  narration: z.string(),
  narrationVolume: z.number().min(0).max(1),
  scenes: z.array(scene),
  captions: z.array(z.object({ word: z.string(), startMs: z.number(), endMs: z.number() })),
  captionFontSize: z.number().min(44),
  captionBottom: z.number().min(SAFE_Y),
});
export type MuranoAdProps = z.infer<typeof MuranoAdSchema>;

export const muranoAdDefaults: MuranoAdProps = {
  accent: "#F1DD30",
  brand: "#137C61",
  dark: "#0F2E27",
  narration: "murano-test/narration_ln.wav",
  narrationVolume: 1,
  captions: [],
  captionFontSize: 60,
  captionBottom: SAFE_Y,
  scenes: [
    { kind: "photo", from: 0, to: 3.6, src: "murano-test/hd/new-00_l.jpg", title: "Tienda Cocina Murano", subtitle: "150 × 150 × 215 cm" },
    { kind: "photo", from: 3.6, to: 7.9, src: "murano-test/hd/new2-01adl.jpg", title: "Montaje en minutos", subtitle: "Varillas de fibra de vidrio" },
    { kind: "photo", from: 7.9, to: 11.7, src: "murano-test/hd/03adl.jpg", title: "3 ventanas", subtitle: "con mosquitera" },
    { kind: "stat", from: 11.7, to: 16.3, src: "murano-test/hd/new2-02adl.jpg", value: "215", unit: "CM", label: "DE ALTURA" },
    {
      kind: "specs", from: 16.3, to: 19.1, title: "Tienda Cocina Murano",
      items: [
        { value: "150×150", label: "cm de base" },
        { value: "215", label: "cm de altura" },
        { value: "3,85", label: "kg de peso" },
        { value: "54×15×15", label: "cm plegada" },
      ],
    },
    { kind: "pack", from: 19.1, to: 20.6, src: "murano-test/hd/funda.jpg", headline: "SOLO 3,85 KG", subtitle: "Se guarda en su funda" },
    { kind: "end", from: 20.6, to: 23.5, src: "murano-test/hd/new-00_l.jpg", headline: "SOLO EN MUCHOCAMPING", subtitle: "Tienda Cocina Murano · Ref. C0402320", url: "muchocamping.com" },
  ],
};

export const calculateMuranoMetadata: CalculateMetadataFunction<MuranoAdProps> = async ({ props }) => {
  const last = Math.max(0, ...props.scenes.map((s) => s.to));
  return { durationInFrames: Math.max(1, Math.round(last * 30)) };
};

// --- utilidades de animación ------------------------------------------------

const useEnter = (delayFrames = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delayFrames, fps, config: { damping: 200 } });
};

const base: React.CSSProperties = { fontFamily, color: "#fff", letterSpacing: 0 };

// --- escenas -----------------------------------------------------------------

const PhotoBg: React.FC<{ src: string; dim?: number }> = ({ src, dim = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.07], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={resolveAsset(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />}
    </AbsoluteFill>
  );
};

const PhotoScene: React.FC<{ s: z.infer<typeof photoScene>; p: MuranoAdProps }> = ({ s, p }) => {
  const t = useEnter(4);
  return (
    <AbsoluteFill>
      <PhotoBg src={s.src} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0) 52%)" }} />
      {s.title && (
        <div
          style={{
            ...base,
            position: "absolute",
            left: SAFE_X,
            top: SAFE_Y,
            opacity: t,
            transform: `translateY(${(1 - t) * -24}px)`,
          }}
        >
          <div style={{ width: 96, height: 10, background: p.accent, marginBottom: 20, borderRadius: 4 }} />
          <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1.02 }}>{s.title}</div>
          {s.subtitle && <div style={{ fontSize: 48, fontWeight: 600, marginTop: 12, color: p.accent }}>{s.subtitle}</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

const StatScene: React.FC<{ s: z.infer<typeof statScene>; p: MuranoAdProps }> = ({ s, p }) => {
  const t = useEnter(2);
  return (
    <AbsoluteFill>
      <PhotoBg src={s.src} dim={0.55} />
      <AbsoluteFill style={{ ...base, justifyContent: "flex-start", alignItems: "center", paddingTop: 170 }}>
        <div style={{ opacity: t, transform: `scale(${0.85 + 0.15 * t})`, textAlign: "center" }}>
          <div style={{ fontSize: 250, fontWeight: 800, color: p.accent, lineHeight: 1 }}>
            {s.value}
            <span style={{ fontSize: 120, marginLeft: 16 }}>{s.unit}</span>
          </div>
          <div style={{ fontSize: 92, fontWeight: 800, marginTop: 8 }}>{s.label}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SpecsScene: React.FC<{ s: z.infer<typeof specsScene>; p: MuranoAdProps }> = ({ s, p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: p.dark }}>
      <div style={{ ...base, position: "absolute", left: SAFE_X, right: SAFE_X, top: SAFE_Y, fontSize: 64, fontWeight: 800 }}>
        {s.title}
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE_X,
          right: SAFE_X,
          top: SAFE_Y + 130,
          bottom: SAFE_Y,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gridAutoRows: "1fr",
          gap: 28,
        }}
      >
        {s.items.map((it, i) => {
          const t = spring({ frame: frame - i * 5, fps, config: { damping: 14, stiffness: 140 } });
          return (
            <div
              key={it.label}
              style={{
                ...base,
                background: "rgba(255,255,255,0.07)",
                borderLeft: `10px solid ${i % 2 === 0 ? p.accent : p.brand}`,
                borderRadius: 18,
                padding: "0 32px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                opacity: Math.min(1, t * 1.5),
                transform: `scale(${0.9 + 0.1 * t})`,
              }}
            >
              {/* Los valores largos (54×15×15) bajan de tamaño para no salirse de la tarjeta */}
              <div style={{ fontSize: it.value.length > 6 ? 78 : 100, fontWeight: 800, color: p.accent, lineHeight: 1.05, whiteSpace: "nowrap" }}>
                {it.value}
              </div>
              <div style={{ fontSize: 46, fontWeight: 600, marginTop: 6 }}>{it.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const PackScene: React.FC<{ s: z.infer<typeof packScene>; p: MuranoAdProps }> = ({ s, p }) => {
  const t = useEnter(2);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Img
        src={resolveAsset(s.src)}
        // multiply: el blanco de la foto se funde con el fondo y no deja un rectangulo gris
        style={{ position: "absolute", left: 0, right: 0, top: 120, width: "100%", height: 760, objectFit: "contain", mixBlendMode: "multiply" }}
      />
      <div style={{ ...base, position: "absolute", left: SAFE_X, right: SAFE_X, top: SAFE_Y, opacity: t, color: p.dark }}>
        <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1.02 }}>{s.headline}</div>
        <div style={{ fontSize: 52, fontWeight: 600, marginTop: 10, color: p.brand }}>{s.subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};

const EndScene: React.FC<{ s: z.infer<typeof endScene>; p: MuranoAdProps }> = ({ s, p }) => {
  const t = useEnter(4);
  const u = useEnter(14);
  return (
    <AbsoluteFill>
      <PhotoBg src={s.src} dim={0.62} />
      <AbsoluteFill style={{ ...base, alignItems: "center", justifyContent: "center", textAlign: "center", padding: `0 ${SAFE_X}px` }}>
        <div style={{ opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>
          <div style={{ fontSize: 100, fontWeight: 800, lineHeight: 1.04 }}>{s.headline}</div>
          <div style={{ width: 160, height: 10, background: p.accent, margin: "28px auto", borderRadius: 4 }} />
          <div style={{ fontSize: 50, fontWeight: 600 }}>{s.subtitle}</div>
        </div>
      </AbsoluteFill>
      <div
        style={{
          ...base,
          position: "absolute",
          left: 0,
          right: 0,
          bottom: SAFE_Y,
          display: "flex",
          justifyContent: "center",
          opacity: u,
        }}
      >
        <div style={{ background: p.accent, color: p.dark, fontSize: 56, fontWeight: 800, padding: "14px 44px", borderRadius: 999 }}>
          {s.url}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneSwitch: React.FC<{ s: Scene; p: MuranoAdProps }> = ({ s, p }) => {
  switch (s.kind) {
    case "photo": return <PhotoScene s={s} p={p} />;
    case "stat": return <StatScene s={s} p={p} />;
    case "specs": return <SpecsScene s={s} p={p} />;
    case "pack": return <PackScene s={s} p={p} />;
    case "end": return <EndScene s={s} p={p} />;
  }
};

// --- composición ------------------------------------------------------------

export const MuranoAd: React.FC<MuranoAdProps> = (p) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {p.scenes.map((s, i) => {
        const from = Math.round(s.from * fps);
        const dur = Math.max(1, Math.round((s.to - s.from) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`${i + 1} ${s.kind}`}>
            <SceneSwitch s={s} p={p} />
          </Sequence>
        );
      })}
      {p.captions.length > 0 && (
        <CaptionOverlay
          words={p.captions}
          wordsPerPage={2}
          fontSize={p.captionFontSize}
          bottomOffset={p.captionBottom}
          color="#FFFFFF"
          highlightColor={p.accent}
          backgroundColor="rgba(15,46,39,0.85)"
          fontFamily={fontFamily}
        />
      )}
      {p.narration && <Audio src={resolveAsset(p.narration)} volume={p.narrationVolume} />}
    </AbsoluteFill>
  );
};
