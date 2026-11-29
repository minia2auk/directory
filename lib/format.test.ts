import { describe, expect, it } from "vitest";
import { CAPS, callsPerDailyCap, capOutcome } from "./caps";
import {
  managedConfig,
  money,
  nativeConfig,
  priceRange,
  toolCount,
  usd,
} from "./format";

const tool = (priceUsdt: number) => ({
  name: "t",
  description: "d",
  priceUsdt,
});

describe("money", () => {
  it("shows per-call prices to a tenth of a cent, and dollars as dollars", () => {
    expect(money(0.001)).toBe("$0.001");
    expect(money(0.01)).toBe("$0.010");
    expect(money(5)).toBe("$5.00");
  });

  it("shows amounts with two decimals and thousands separators", () => {
    expect(usd(0.25)).toBe("$0.25");
    expect(usd(5)).toBe("$5.00");
    expect(usd(50000)).toBe("$50,000.00");
  });

  it("describes a price list", () => {
    expect(priceRange([tool(0.001), tool(0.01)])).toBe("$0.001 to $0.010");
    expect(priceRange([tool(5)])).toBe("$5.00");
    expect(toolCount([tool(1)])).toBe("1 tool");
    expect(toolCount([tool(1), tool(2)])).toBe("2 tools");
  });
});

describe("client configs", () => {
  const mcp = { id: "sigtap", endpoint: "https://sigtap-mcp.example.dev" };

  it("are valid JSON keyed by the endpoint's host name", () => {
    expect(JSON.parse(managedConfig(mcp))).toEqual({
      mcpServers: {
        "sigtap-mcp": {
          command: "npx",
          args: ["paidmcp-client", "run", mcp.endpoint],
        },
      },
    });
    expect(JSON.parse(nativeConfig(mcp))).toEqual({
      mcpServers: { "sigtap-mcp-native": { url: `${mcp.endpoint}/mcp` } },
    });
  });

  it("fall back to the id when the endpoint is not a URL", () => {
    expect(managedConfig({ id: "draft", endpoint: "not a url" })).toContain(
      '"draft"',
    );
  });
});

describe("capOutcome", () => {
  it("follows paidmcp-client's default caps", () => {
    expect(capOutcome(0.001)).toBe("auto");
    expect(capOutcome(CAPS.confirmAbove)).toBe("confirm");
    expect(capOutcome(CAPS.perCall)).toBe("confirm");
    expect(capOutcome(5)).toBe("refused");
  });

  it("counts calls inside the daily cap", () => {
    expect(callsPerDailyCap(0.003)).toBe(3333);
    expect(callsPerDailyCap(0.01)).toBe(1000);
  });
});
