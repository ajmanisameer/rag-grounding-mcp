import { describe, it, expect } from "vitest";
import { Retriever } from "./retrieve.js";
import { CORPUS } from "./corpus.js";

describe("Retriever", () => {
  const r = new Retriever(CORPUS);

  it("ranks the relevant passage first", () => {
    const hits = r.search("federal minimum wage per hour", 3);
    expect(hits[0].id).toBe("min-wage");
  });

  it("returns nothing for an off-topic query", () => {
    expect(r.search("xylophone quokka", 3)).toHaveLength(0);
  });

  it("respects k", () => {
    expect(r.search("tax interest balance training", 2).length).toBeLessThanOrEqual(2);
  });

  it("scores are positive and sorted descending", () => {
    const hits = r.search("training testing dataset split", 3);
    expect(hits.length).toBeGreaterThan(0);
    for (let i = 1; i < hits.length; i++) {
      expect(hits[i - 1].score).toBeGreaterThanOrEqual(hits[i].score);
    }
    expect(hits.every((h) => h.score > 0)).toBe(true);
  });
});
