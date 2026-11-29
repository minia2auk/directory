import { usd } from "./format";

/** paidmcp-client's default spend controls, in US dollars. */
export const CAPS = {
  perCall: 0.25,
  session: 5,
  daily: 10,
  confirmAbove: 0.05,
};

/** The settings as they appear in ~/.paidmcp/config.json. */
export const CAP_SETTINGS = [
  {
    key: "maxPerCallUsdt",
    value: CAPS.perCall,
    meaning: "Never pay more than this for one call",
  },
  {
    key: "maxSessionUsdt",
    value: CAPS.session,
    meaning: "Total per running proxy",
  },
  {
    key: "maxDailyUsdt",
    value: CAPS.daily,
    meaning: "Total per UTC day on this machine",
  },
  {
    key: "confirmAboveUsdt",
    value: CAPS.confirmAbove,
    meaning: "Payments at or above this need your approval",
  },
];

export type CapOutcome = "auto" | "confirm" | "refused";

/** What the default caps do with a call at this price. */
export function capOutcome(pricePerCall: number): CapOutcome {
  if (pricePerCall > CAPS.perCall) return "refused";
  if (pricePerCall >= CAPS.confirmAbove) return "confirm";
  return "auto";
}

/** The caps in one sentence, for FAQs and summaries. */
export const capsSentence = `${usd(CAPS.perCall)} per call, ${usd(CAPS.session)} per session and ${usd(CAPS.daily)} per day by default, with approval required at ${usd(CAPS.confirmAbove)} or more`;

/** How many calls at this price fit in the default daily cap. */
export function callsPerDailyCap(pricePerCall: number): number {
  return Math.floor(CAPS.daily / pricePerCall + 1e-9);
}
