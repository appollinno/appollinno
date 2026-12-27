import "@fontsource-variable/inter";
import "@fontsource-variable/montserrat";
import { useEffect, useState, type ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  continueRender,
  delayRender,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Props } from "./content";

const C = {
  bg: "#0e1116",
  card: "#161c28",
  grid: "#1a1f27",
  line: "#333b49",
  ink: "#f5f7fa",
  sub: "#c5cdd8",
  blue: "#0078d4",
  cyan: "#50e6ff",
  off: "#333b49",
};
const HEAD = "'Montserrat Variable', sans-serif";
const BODY = "'Inter Variable', sans-serif";

// Choreography, in frames at 30fps.
const TITLE = 40;
const STRIDE = 90;
const COUNT_AT = 8;
const TEXT_AT = 16;
const TOGGLE_AT = 48;
const CONNECT_AT = 70;
const HOLD = 140;

export const durationFor = (items: number) => TITLE + items * STRIDE + HOLD;

const CARD_H = 184;
const GAP = 22;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const ICONS: Record<Props["items"][number]["icon"], ReactNode> = {
  layers: <path d="M12 3 21 8l-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5" />,
  shield: <path d="M12 2.5 20 5.5v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6zM8.5 12l2.5 2.5 4.5-5" />,
  lock: <path d="M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V7.5a4 4 0 0 1 8 0V11M12 15v2.5" />,
  block: <path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM5.7 5.7l12.6 12.6" />,
};

function Row({ item, start }: { item: Props["items"][number]; start: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - start;
  const enter = spring({ frame: t, fps, config: { damping: 18, mass: 0.6 } });
  const pop = spring({ frame: t, fps, config: { damping: 10, stiffness: 180, mass: 0.5 } });
  const text = interpolate(t, [TEXT_AT, TEXT_AT + 12], [0, 1], clamp);
  const on = spring({ frame: t - TOGGLE_AT, fps, config: { damping: 16, mass: 0.5 } });
  const number = Math.round(
    interpolate(t - COUNT_AT, [0, 30], [0, item.value], { ...clamp, easing: Easing.out(Easing.cubic) }),
  );

  return (
    <div
      style={{
        height: CARD_H,
        borderRadius: 24,
        background: C.card,
        display: "grid",
        gridTemplateColumns: "76px 1fr 206px",
        columnGap: 28,
        alignItems: "center",
        padding: "0 30px",
      }}
    >
      <div
        style={{
          width: 76,
          height: 76,
          borderRadius: 38,
          background: C.blue,
          display: "grid",
          placeItems: "center",
          transform: `scale(${Math.max(0, pop)})`,
        }}
      >
        <svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
          {ICONS[item.icon]}
        </svg>
      </div>

      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: enter }}>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 36, color: C.ink }}>{item.name}</div>
          <div style={{ position: "relative", width: 62, height: 32, borderRadius: 16, background: C.off, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, background: C.blue, opacity: Math.min(1, on) }} />
            <div style={{ position: "absolute", top: 4, left: 4 + 30 * on, width: 24, height: 24, borderRadius: 12, background: "#fff" }} />
          </div>
        </div>
        <div style={{ marginTop: 10, fontSize: 26, lineHeight: 1.35, color: C.sub, opacity: text }}>{item.text}</div>
      </div>

      <div style={{ textAlign: "right", opacity: Math.min(1, enter) }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 80, lineHeight: 1, color: C.cyan, fontVariantNumeric: "tabular-nums" }}>
          {number}
        </div>
        <div style={{ marginTop: 8, fontSize: 22, lineHeight: 1.25, color: C.sub, opacity: text }}>{item.unit}</div>
      </div>
    </div>
  );
}

export function Infographic({ code, topic, title, subtitle, items, closing, source, author }: Props) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const sample = "áãçéêíó 0123";
    Promise.all([
      document.fonts.load("800 80px 'Montserrat Variable'", sample),
      document.fonts.load("400 26px 'Inter Variable'", sample),
    ]).then(() => continueRender(handle));
  }, [handle]);

  // The title is readable from frame 0, so the feed's still preview is never blank.
  const rise = spring({ frame, fps, config: { damping: 18, mass: 0.7 } });
  const end = interpolate(frame, [TITLE + items.length * STRIDE, TITLE + items.length * STRIDE + 15], [0, 1], clamp);

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`,
        backgroundSize: "135px 135px",
        color: C.ink,
        fontFamily: BODY,
        padding: "64px 80px 0",
      }}
    >
      <div style={{ transform: `translateY(${(1 - rise) * 24}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 700, letterSpacing: 1.5, color: C.cyan }}>
          <span>{topic}</span>
          <span>{code}</span>
        </div>
        <h1 style={{ margin: "20px 0 0", fontFamily: HEAD, fontWeight: 700, fontSize: 64, lineHeight: 1.1, textWrap: "balance" }}>{title}</h1>
        <p style={{ margin: "14px 0 0", fontSize: 32, color: C.sub }}>{subtitle}</p>
      </div>

      <div style={{ position: "absolute", left: 80, right: 80, top: 352, display: "grid", gap: GAP }}>
        {items.map((item, i) => (
          <Row key={item.name} item={item} start={TITLE + i * STRIDE} />
        ))}
        {items.slice(1).map((item, i) => {
          const draw = interpolate(frame - (TITLE + i * STRIDE + CONNECT_AT), [0, 18], [0, 1], clamp);
          const from = i * (CARD_H + GAP) + CARD_H / 2 + 46;
          return (
            <div
              key={item.name}
              style={{
                position: "absolute",
                left: 66,
                top: from,
                width: 4,
                height: (CARD_H + GAP - 92) * draw,
                borderRadius: 2,
                background: C.blue,
              }}
            />
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 80, right: 80, bottom: 44 }}>
        <div style={{ fontSize: 28, fontWeight: 600, opacity: end }}>{closing}</div>
        <div style={{ height: 2, background: C.line, margin: "18px 0 14px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: "#a6b0be" }}>
          <span>{author}</span>
          <span>{source}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
