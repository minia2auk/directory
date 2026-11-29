export const SITE_URL = "https://paidmcp.dev";
export const SITE_NAME = "PaidMCP";

export const GITHUB = {
  org: "https://github.com/paidmcp",
  directory: "https://github.com/paidmcp/directory",
  template: "https://github.com/paidmcp/template",
  client: "https://github.com/paidmcp/client",
  examples: "https://github.com/paidmcp/examples",
};

/** paidmcp-client's default spend controls, in US dollars. */
export const CAPS = {
  perCall: 0.25,
  session: 5,
  daily: 10,
  confirmAbove: 0.05,
};

/**
 * The command that installs the PaidMCP agent skill (skills/paidmcp/SKILL.md),
 * for example "npx skills add paidmcp/directory". The skill UI stays hidden
 * until NEXT_PUBLIC_SKILL_INSTALL_CMD is set, so the site never shows a
 * command that has not been tested against the published skill.
 */
export const SKILL_COMMAND: string | null =
  process.env.NEXT_PUBLIC_SKILL_INSTALL_CMD?.trim() || null;
