// The rules a listing must follow. One implementation, used by the CI
// validator (scripts/validate-directory.mjs) and by the listing builder on
// /submit, so the site can never accept what CI rejects.
//
// Plain JavaScript so the script can import it without a build step; the
// types are in listing-rules.d.mts.

// Deliberately generous for real services, but they stop keyword stuffing,
// "every chain" claims and padded tool lists.
export const LIMITS = {
  idMaxLength: 48,
  nameMaxLength: 60,
  taglineMaxLength: 120,
  descriptionMaxLength: 600,
  maxTags: 8,
  tagMaxLength: 32,
  maxChains: 4,
  maxTools: 30,
  toolNameMaxLength: 64,
  toolDescriptionMaxLength: 200,
  maxPriceUsdt: 10,
};

export const LISTING_TYPES = ["live", "example"];

const ALLOWED_FIELDS = new Set([
  "id",
  "name",
  "tagline",
  "description",
  "author",
  "github",
  "endpoint",
  "listingType",
  "trialSupported",
  "chains",
  "tools",
  "tags",
  "addedAt",
]);
const ALLOWED_TOOL_FIELDS = new Set(["name", "description", "priceUsdt"]);
const REQUIRED_STRING_FIELDS = [
  "id",
  "name",
  "tagline",
  "description",
  "author",
  "github",
  "endpoint",
  "addedAt",
];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Lowercase letters, digits and single hyphens: the form ids and tags take. */
export function isSlug(value) {
  return typeof value === "string" && SLUG.test(value);
}

/** Turns free text into a slug, for suggesting an id from a name. */
export function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The host and path that identify an endpoint, for spotting duplicates. */
export function endpointKey(endpoint) {
  const url = new URL(endpoint);
  return `${url.host}${url.pathname.replace(/\/$/, "")}`;
}

const isObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.trim().length > 0;

/**
 * Checks one listing on its own. Returns every problem found, each starting
 * with `prefix` (for example "mcps[3]"); an empty array means it passes.
 * Rules that compare listings (duplicate ids or endpoints) are the caller's.
 *
 * @param {unknown} mcp the listing entry
 * @param {Iterable<string>} chainIds the chain ids from chains.json
 * @param {{ prefix?: string, today?: string }} [options] `today` is YYYY-MM-DD
 * @returns {string[]}
 */
export function validateListing(mcp, chainIds, options = {}) {
  const prefix = options.prefix ?? "listing";
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const supportedChains = new Set(chainIds);
  const errors = [];
  const tooLong = (value, max, label) => {
    if (typeof value === "string" && value.length > max) {
      errors.push(`${label} is ${value.length} characters (max ${max})`);
    }
  };

  if (!isObject(mcp)) {
    return [`${prefix} must be an object`];
  }

  for (const key of Object.keys(mcp)) {
    if (!ALLOWED_FIELDS.has(key)) {
      errors.push(
        `${prefix} has unsupported field "${key}" (put contact details and extra links in your project README)`,
      );
    }
  }

  for (const field of REQUIRED_STRING_FIELDS) {
    if (!isText(mcp[field])) {
      errors.push(`${prefix}.${field} must be a non-empty string`);
    }
  }

  if (isText(mcp.id) && !isSlug(mcp.id)) {
    errors.push(
      `${prefix}.id "${mcp.id}" must be lowercase letters, digits, and single hyphens`,
    );
  }
  tooLong(mcp.id, LIMITS.idMaxLength, `${prefix}.id`);
  tooLong(mcp.name, LIMITS.nameMaxLength, `${prefix}.name`);
  tooLong(mcp.tagline, LIMITS.taglineMaxLength, `${prefix}.tagline`);
  tooLong(
    mcp.description,
    LIMITS.descriptionMaxLength,
    `${prefix}.description`,
  );

  if (isText(mcp.addedAt)) {
    if (!DATE.test(mcp.addedAt) || Number.isNaN(Date.parse(mcp.addedAt))) {
      errors.push(`${prefix}.addedAt must be a YYYY-MM-DD date`);
    } else if (mcp.addedAt > today) {
      errors.push(`${prefix}.addedAt cannot be in the future`);
    }
  }

  if (!LISTING_TYPES.includes(mcp.listingType)) {
    errors.push(`${prefix}.listingType must be "live" or "example"`);
  }
  if (
    typeof mcp.trialSupported !== "undefined" &&
    typeof mcp.trialSupported !== "boolean"
  ) {
    errors.push(`${prefix}.trialSupported must be a boolean when provided`);
  }

  if (isText(mcp.endpoint)) {
    errors.push(...endpointErrors(mcp.endpoint, `${prefix}.endpoint`));
  }

  if (isText(mcp.github)) {
    try {
      if (new URL(mcp.github).protocol !== "https:") {
        errors.push(`${prefix}.github must use https`);
      }
    } catch {
      errors.push(`${prefix}.github must be a valid URL`);
    }
  }

  if (!Array.isArray(mcp.chains) || mcp.chains.length === 0) {
    errors.push(`${prefix}.chains must be a non-empty array`);
  } else {
    if (mcp.chains.length > LIMITS.maxChains) {
      errors.push(
        `${prefix}.chains lists ${mcp.chains.length} chains (max ${LIMITS.maxChains}); only list chains your endpoint actually accepts payment on`,
      );
    }
    if (new Set(mcp.chains).size !== mcp.chains.length) {
      errors.push(`${prefix}.chains contains duplicates`);
    }
    for (const chain of mcp.chains) {
      if (!supportedChains.has(chain)) {
        errors.push(
          `${prefix}.chains contains unsupported value "${chain}" (supported: ${[...supportedChains].join(", ")})`,
        );
      }
    }
  }

  if (!Array.isArray(mcp.tags) || mcp.tags.length === 0) {
    errors.push(`${prefix}.tags must be a non-empty array`);
  } else {
    if (mcp.tags.length > LIMITS.maxTags) {
      errors.push(
        `${prefix}.tags has ${mcp.tags.length} entries (max ${LIMITS.maxTags})`,
      );
    }
    if (new Set(mcp.tags).size !== mcp.tags.length) {
      errors.push(`${prefix}.tags contains duplicates`);
    }
    if (!mcp.tags.every(isSlug)) {
      errors.push(
        `${prefix}.tags entries must be lowercase slugs like "developer-tools"`,
      );
    }
    for (const tag of mcp.tags) {
      tooLong(tag, LIMITS.tagMaxLength, `${prefix}.tags entry "${tag}"`);
    }
  }

  if (!Array.isArray(mcp.tools) || mcp.tools.length === 0) {
    errors.push(`${prefix}.tools must be a non-empty array`);
  } else {
    if (mcp.tools.length > LIMITS.maxTools) {
      errors.push(
        `${prefix}.tools has ${mcp.tools.length} entries (max ${LIMITS.maxTools}); list your main paid tools`,
      );
    }
    const toolNames = new Set();
    for (const [index, tool] of mcp.tools.entries()) {
      errors.push(...toolErrors(tool, `${prefix}.tools[${index}]`, toolNames));
    }
  }

  return errors;
}

function endpointErrors(endpoint, label) {
  let url;
  try {
    url = new URL(endpoint);
  } catch {
    return [`${label} must be a valid URL`];
  }
  const errors = [];
  if (url.protocol !== "https:") {
    errors.push(`${label} must use https`);
  }
  if (url.search || url.hash || url.username) {
    errors.push(`${label} must not contain a query, fragment, or credentials`);
  }
  if (/\/mcp\/?$/.test(url.pathname)) {
    errors.push(
      `${label} must be the base URL; clients connect to "<endpoint>/mcp", so drop the trailing "/mcp"`,
    );
  }
  return errors;
}

function toolErrors(tool, label, seenNames) {
  if (!isObject(tool)) {
    return [`${label} must be an object`];
  }
  const errors = [];
  for (const key of Object.keys(tool)) {
    if (!ALLOWED_TOOL_FIELDS.has(key)) {
      errors.push(`${label} has unsupported field "${key}"`);
    }
  }

  if (!isText(tool.name)) {
    errors.push(`${label}.name must be a non-empty string`);
  } else {
    if (tool.name.length > LIMITS.toolNameMaxLength) {
      errors.push(
        `${label}.name is ${tool.name.length} characters (max ${LIMITS.toolNameMaxLength})`,
      );
    }
    if (seenNames.has(tool.name)) {
      errors.push(`${label}.name "${tool.name}" is duplicated`);
    }
    seenNames.add(tool.name);
  }

  if (!isText(tool.description)) {
    errors.push(`${label}.description must be a non-empty string`);
  } else if (tool.description.length > LIMITS.toolDescriptionMaxLength) {
    errors.push(
      `${label}.description is ${tool.description.length} characters (max ${LIMITS.toolDescriptionMaxLength})`,
    );
  }

  if (
    typeof tool.priceUsdt !== "number" ||
    !Number.isFinite(tool.priceUsdt) ||
    tool.priceUsdt <= 0
  ) {
    errors.push(
      `${label}.priceUsdt must be a positive number (list paid tools only)`,
    );
  } else if (tool.priceUsdt > LIMITS.maxPriceUsdt) {
    errors.push(`${label}.priceUsdt is above ${LIMITS.maxPriceUsdt}`);
  }
  return errors;
}
