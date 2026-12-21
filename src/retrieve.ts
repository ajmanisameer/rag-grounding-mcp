import type { Passage } from "./corpus.js";

/**
 * A small, dependency-free lexical retriever (TF-IDF scoring). It is meant to
 * run anywhere with no vector store, and to be swapped for a real embedding
 * search in production. Transparent on purpose: you can see exactly why a
 * passage ranked where it did.
 */
export interface Hit {
  id: string;
  score: number;
  text: string;
}

function tokenize(s: string): string[] {
  return s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

export class Retriever {
  private docs: Passage[];
  private tf: Map<string, Map<string, number>> = new Map(); // id -> term -> count
  private idf: Map<string, number> = new Map();

  constructor(docs: Passage[]) {
    this.docs = docs;
    const df = new Map<string, number>();
    for (const doc of docs) {
      const counts = new Map<string, number>();
      for (const tok of tokenize(doc.text)) counts.set(tok, (counts.get(tok) ?? 0) + 1);
      this.tf.set(doc.id, counts);
      for (const term of counts.keys()) df.set(term, (df.get(term) ?? 0) + 1);
    }
    const N = docs.length;
    for (const [term, count] of df) {
      // smoothed idf, always positive
      this.idf.set(term, Math.log((N + 1) / (count + 1)) + 1);
    }
  }

  search(query: string, k = 3): Hit[] {
    const terms = tokenize(query);
    const hits: Hit[] = this.docs.map((doc) => {
      const counts = this.tf.get(doc.id)!;
      let score = 0;
      for (const term of terms) {
        const tf = counts.get(term) ?? 0;
        if (tf > 0) score += tf * (this.idf.get(term) ?? 0);
      }
      return { id: doc.id, score: Number(score.toFixed(4)), text: doc.text };
    });
    return hits
      .filter((h) => h.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  }
}
