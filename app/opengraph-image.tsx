import { ImageResponse } from "next/og";
import { money, stats } from "../components/directory";
import { og, OG_SIZE, OgFrame, ogFonts } from "../components/og";

export const alt =
  "PaidMCP: paid MCP servers your agent can pay per call, over x402";
export const size = OG_SIZE;
export const contentType = "image/png";

const flow = [
  { text: "tools/call", color: og.muted },
  { text: "402 Payment Required", color: og.warn },
  { text: "200 OK", color: og.lime },
];

export default async function Image() {
  return new ImageResponse(
    <OgFrame label="paidmcp.dev">
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 88, lineHeight: 1.04, letterSpacing: -4 }}>
          Paid MCP servers your
        </span>
        <div style={{ display: "flex", fontSize: 88, letterSpacing: -4 }}>
          <span style={{ lineHeight: 1.04 }}>agent can&nbsp;</span>
          <span style={{ lineHeight: 1.04, color: og.lime }}>
            pay per call.
          </span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 28,
          borderTop: `2px solid ${og.line}`,
          fontFamily: "JetBrains Mono",
          fontSize: 20,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {flow.map((step, index) => (
            <div
              key={step.text}
              style={{ display: "flex", alignItems: "center", gap: 14 }}
            >
              {index > 0 ? (
                <span style={{ color: og.faint }}>{"->"}</span>
              ) : null}
              <span style={{ color: step.color }}>{step.text}</span>
            </div>
          ))}
        </div>
        <span style={{ color: og.muted, flexShrink: 0 }}>
          {stats.servers} servers · {stats.tools} tools · from{" "}
          {money(stats.lowestPrice)}
        </span>
      </div>
    </OgFrame>,
    { ...size, fonts: await ogFonts() },
  );
}
