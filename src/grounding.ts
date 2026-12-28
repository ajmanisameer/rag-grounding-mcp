/**
 * Numeric-claim grounding check. Same approach as the rag-eval-kit library
 * (github.com/ajmanisameer/rag-eval-kit), vendored here so this server runs
 * with no extra dependency.
 */

export type ClaimType = "currency" | "percent" | "year";

export interface Claim {
  text: string;
  type: ClaimType;
  normalized: string;
}

export interface GroundedClaim extends Claim {
  grounded: boolean;
  matchedSource: number | null;
}

export interface GroundingResult {
  claims: GroundedClaim[];
  grounded: boolean;
  ungrounded: Claim[];
}

/** Lowercase, drop spaces, commas, and dollar signs, so "$14,600" matches "14600". */
export function compact(s: string): string {
  return s.toLowerCase().replace(/[\s,$]/g, "");
}

const PATTERNS: Array<{ type: ClaimType; re: RegExp }> = [
  { type: "currency", re: /\$\s?\d{1,3}(?:,\d{3})+(?:\.\d+)?|\$\s?\d+(?:\.\d+)?/g },
  { type: "percent", re: /\d+(?:\.\d+)?\s?%/g },
  { type: "year", re: /\b(?:TY)?(?:19|20)\d{2}\b/g },
];

function normalize(type: ClaimType, raw: string): string {
  if (type === "currency") return raw.replace(/[^0-9.]/g, "");
  if (type === "percent") return compact(raw);
  return raw.replace(/[^0-9]/g, "");
}

export function extractClaims(text: string): Claim[] {
  const seen = new Set<string>();
  const claims: Claim[] = [];
  for (const { type, re } of PATTERNS) {
    for (const match of text.matchAll(re)) {
      const claimText = match[0].trim();
      const key = `${type}:${claimText}`;
      if (seen.has(key)) continue;
      seen.add(key);
      claims.push({ text: claimText, type, normalized: normalize(type, claimText) });
    }
  }
  return claims;
}

/** "$14,600", "14600" and "$14,600.00" share one key. "20%" and "20" do not. */
function numberKey(raw: string): string {
  return `${Number(raw.replace(/[^0-9.]/g, ""))}${raw.includes("%") ? "%" : ""}`;
}

/** Every whole number in a text, so "$50" can't be found inside "$500". */
function numbersIn(text: string): Set<string> {
  const found = text.match(/\d+(?:,\d{3})*(?:\.\d+)?(?:\s?%)?/g) ?? [];
  return new Set(found.map(numberKey));
}

export function checkGrounding(answer: string, sources: string[]): GroundingResult {
  const sourceNumbers = sources.map(numbersIn);
  const claims: GroundedClaim[] = extractClaims(answer).map((claim) => {
    const wanted = numberKey(claim.text);
    const matchedSource = sourceNumbers.findIndex((numbers) => numbers.has(wanted));
    return {
      ...claim,
      grounded: matchedSource !== -1,
      matchedSource: matchedSource === -1 ? null : matchedSource,
    };
  });
  const ungrounded = claims
    .filter((c) => !c.grounded)
    .map(({ text, type, normalized }) => ({ text, type, normalized }));
  return { claims, grounded: ungrounded.length === 0, ungrounded };
}
