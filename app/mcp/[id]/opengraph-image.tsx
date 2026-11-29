import { ImageResponse } from "next/og";
import {
  getMcp,
  isLive,
  mcps,
  money,
  payLabel,
  priceRange,
} from "../../../components/directory";
import { og, OG_SIZE, OgFrame, ogFonts } from "../../../components/og";

export const alt = "A paid MCP server on PaidMCP, with its per-call prices";
export const size = OG_SIZE;
export const contentType = "image/png";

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
  const fonts = await ogFonts();

  if (!mcp) {
    return new ImageResponse(
      <OgFrame label="paidmcp.dev">
        <span style={{ fontSize: 80, letterSpacing: -3 }}>
          Paid MCP servers
        </span>
        <span />
      </OgFrame>,
      { ...size, fonts },
    );
  }

  const tools = mcp.tools.slice(0, 3);
  const extra = mcp.tools.length - tools.length;

  return new ImageResponse(
    <OgFrame label={isLive(mcp) ? "live · paid MCP server" : "example server"}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <span style={{ fontSize: 72, lineHeight: 1.05, letterSpacing: -3 }}>
          {clip(mcp.name, 30)}
        </span>
        <span
          style={{
            fontFamily: "JetBrains Mono",
            fontSize: 25,
            lineHeight: 1.4,
            color: og.muted,
          }}
        >
          {clip(mcp.tagline, 88)}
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
        {tools.map((tool) => (
          <div
            key={tool.name}
            style={{ display: "flex", alignItems: "center", gap: 16 }}
          >
            <span>{clip(tool.name, 32)}</span>
            <div
              style={{
                flex: 1,
                height: 0,
                borderBottom: `2px dashed ${og.line2}`,
              }}
            />
            <span style={{ color: og.lime }}>{money(tool.priceUsdt)}</span>
          </div>
        ))}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 10,
            paddingTop: 22,
            borderTop: `2px solid ${og.line}`,
            fontSize: 22,
            color: og.faint,
          }}
        >
          <span>
            {extra > 0 ? `+${extra} more · ` : ""}
            {priceRange(mcp.tools)} per call
          </span>
          <span>{clip(payLabel(mcp), 40)}</span>
        </div>
      </div>
    </OgFrame>,
    { ...size, fonts },
  );
}
