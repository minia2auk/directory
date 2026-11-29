import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";
import { toCard } from "@/lib/card";
import { getMcp, mcps } from "@/lib/directory";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "A paid MCP server on PaidMCP, with its per-call prices";
export const size = OG_SIZE;
export const contentType = "image/png";

// Only listings get an image; anything else is a 404, not a render on demand.
export const dynamicParams = false;

export function generateStaticParams() {
  return mcps.map((mcp) => ({ id: mcp.id }));
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mcp = getMcp(id);
  if (!mcp) notFound();

  // The same strings the listing's card shows in the directory.
  const card = toCard(mcp);

  return new ImageResponse(
    <OgFrame label={card.live ? "live · paid MCP server" : "example server"}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <span style={{ fontSize: 72, lineHeight: 1.05, letterSpacing: -3 }}>
          {clip(card.name, 30)}
        </span>
        <span
          style={{
            fontFamily: "JetBrains Mono",
            fontSize: 25,
            lineHeight: 1.4,
            color: brand.muted,
          }}
        >
          {clip(card.tagline, 88)}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          fontFamily: "JetBrains Mono",
          fontSize: 26,
        }}
      >
        {card.tools.map((tool) => (
          <div
            key={tool.name}
            style={{ display: "flex", alignItems: "center", gap: 16 }}
          >
            <span>{clip(tool.name, 32)}</span>
            <div
              style={{
                flex: 1,
                height: 0,
                borderBottom: `2px dashed ${brand.line2}`,
              }}
            />
            <span style={{ color: brand.lime }}>{tool.price}</span>
          </div>
        ))}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 10,
            paddingTop: 22,
            borderTop: `2px solid ${brand.line}`,
            fontSize: 22,
            color: brand.faint,
          }}
        >
          <span>{card.pricing}</span>
          <span>{clip(card.pay, 40)}</span>
        </div>
      </div>
    </OgFrame>,
    { ...size, fonts: await ogFonts() },
  );
}
