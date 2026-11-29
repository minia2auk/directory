import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Shared pieces for the generated share images and the Apple touch icon. */

export const OG_SIZE = { width: 1200, height: 630 };

export const og = {
  bg: "#0B0C0A",
  surface: "#121411",
  line: "#272A24",
  line2: "#3D4138",
  text: "#EEF0EA",
  muted: "#A9AEA3",
  faint: "#868B80",
  lime: "#D2FF4D",
  warn: "#FF9A5A",
};

export async function ogFonts() {
  const dir = join(process.cwd(), "assets", "fonts");
  const [grotesk, mono] = await Promise.all([
    readFile(join(dir, "SpaceGrotesk-Bold.ttf")),
    readFile(join(dir, "JetBrainsMono-Medium.ttf")),
  ]);
  return [
    {
      name: "Space Grotesk",
      data: grotesk,
      weight: 700 as const,
      style: "normal" as const,
    },
    {
      name: "JetBrains Mono",
      data: mono,
      weight: 500 as const,
      style: "normal" as const,
    },
  ];
}

export function OgLogo({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28">
      <rect width="28" height="28" rx="6" fill={og.lime} />
      <rect x="8" y="7" width="3" height="15" rx="1.5" fill={og.bg} />
      <circle
        cx="14.5"
        cy="12"
        r="5"
        fill="none"
        stroke={og.bg}
        strokeWidth="3"
      />
      <rect x="12.6" y="10.3" width="1.2" height="3" rx="0.6" fill={og.bg} />
      <rect x="15.3" y="10.3" width="1.2" height="3" rx="0.6" fill={og.bg} />
      <circle cx="20.6" cy="19.4" r="1.7" fill={og.bg} />
    </svg>
  );
}

/** The dark frame every share image sits in: brand row on top, content below. */
export function OgFrame({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        backgroundColor: og.bg,
        backgroundImage: `radial-gradient(circle at 1px 1px, rgba(238,240,234,0.09) 1.5px, transparent 0)`,
        backgroundSize: "28px 28px",
        color: og.text,
        fontFamily: "Space Grotesk",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <OgLogo />
          <span style={{ fontSize: 36, letterSpacing: -1 }}>paidmcp</span>
        </div>
        <span
          style={{
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            color: og.faint,
          }}
        >
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}
