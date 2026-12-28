import { describe, it, expect } from "vitest";
import { checkGrounding, extractClaims } from "./grounding.js";
import { Retriever } from "./retrieve.js";
import { CORPUS } from "./corpus.js";

describe("extractClaims", () => {
  it("finds currency, percent, and year", () => {
    const byType = Object.fromEntries(
      extractClaims("In 2025 the fee was $500 at a 4.25% rate.").map((c) => [c.type, c.text]),
    );
    expect(byType.currency).toBe("$500");
    expect(byType.percent).toBe("4.25%");
    expect(byType.year).toBe("2025");
  });
});

describe("checkGrounding", () => {
  it("does not accept a figure that is only part of a bigger one", () => {
    expect(checkGrounding("You get $50.", ["The credit is $500."]).grounded).toBe(false);
    expect(checkGrounding("You get $2,200.", ["The cap is $22,000."]).grounded).toBe(false);
    expect(checkGrounding("The rate is 5%.", ["The rate is 15%."]).grounded).toBe(false);
    expect(checkGrounding("The rate is 5%.", ["The rate is 5.5%."]).grounded).toBe(false);
  });

  it("does not mix up a percentage and an amount", () => {
    expect(checkGrounding("You get $20.", ["The rate is 20%."]).grounded).toBe(false);
  });

  it("treats $50 and $50.00 as the same amount", () => {
    expect(checkGrounding("You get $50.", ["The credit is $50.00."]).grounded).toBe(true);
  });

  it("passes when the figure is in a source", () => {
    const r = checkGrounding("The fee is $500.", ["The annual fee is $500 per account."]);
    expect(r.grounded).toBe(true);
  });

  it("flags a figure no source supports", () => {
    const r = checkGrounding("The fee is $900.", ["The annual fee is $500 per account."]);
    expect(r.grounded).toBe(false);
    expect(r.ungrounded.map((c) => c.text)).toContain("$900");
  });
});

describe("retrieve then ground (end to end over the sample corpus)", () => {
  const retriever = new Retriever(CORPUS);

  it("passes an answer whose figure the retrieved passage supports", () => {
    const sources = retriever.search("minimum wage per hour", 2).map((h) => h.text);
    const r = checkGrounding("The federal minimum wage is $7.25 per hour.", sources);
    expect(r.grounded).toBe(true);
  });

  it("catches a fabricated figure against the retrieved passage", () => {
    const sources = retriever.search("minimum wage per hour", 2).map((h) => h.text);
    const r = checkGrounding("The federal minimum wage is $15.00 per hour.", sources);
    expect(r.grounded).toBe(false);
    expect(r.ungrounded.map((c) => c.text)).toContain("$15.00");
  });
});
