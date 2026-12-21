/**
 * A tiny, public-fact sample corpus so the server runs out of the box.
 * Every passage carries at least one checkable figure (currency, percent, or
 * year) so the grounding tool has something real to verify. Swap this for your
 * own passages (or a real vector store) in production.
 */
export interface Passage {
  id: string;
  text: string;
}

export const CORPUS: Passage[] = [
  {
    id: "interest",
    text: "Simple interest at 5% on a $1,000 balance for one year is $50.",
  },
  {
    id: "vat",
    text: "A 20% value-added tax on a $50 item adds $10, for a total of $60.",
  },
  {
    id: "min-wage",
    text: "The United States federal minimum wage has been $7.25 per hour since 2009.",
  },
  {
    id: "apollo",
    text: "Apollo 11 landed the first humans on the Moon in 1969.",
  },
  {
    id: "split",
    text: "A common machine-learning convention splits a dataset into 80% for training and 20% for testing.",
  },
  {
    id: "rag",
    text: "Retrieval-augmented generation grounds a model's answer in retrieved passages so it cites sources instead of relying on memory.",
  },
];
