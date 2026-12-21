#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { CORPUS } from "./corpus.js";
import { Retriever } from "./retrieve.js";
import { checkGrounding, extractClaims } from "./grounding.js";

const retriever = new Retriever(CORPUS);

const server = new McpServer({ name: "rag-grounding-mcp", version: "0.1.0" });

server.tool(
  "retrieve",
  "Search the sample corpus and return the top passages for a query.",
  { query: z.string(), k: z.number().int().positive().max(20).optional() },
  async ({ query, k }) => ({
    content: [{ type: "text", text: JSON.stringify(retriever.search(query, k ?? 3), null, 2) }],
  }),
);

server.tool(
  "extract_claims",
  "Extract numeric claims (currency, percent, year) from a block of text.",
  { text: z.string() },
  async ({ text }) => ({
    content: [{ type: "text", text: JSON.stringify(extractClaims(text), null, 2) }],
  }),
);

server.tool(
  "check_grounding",
  "Check that every numeric claim in an answer is supported by a cited source. isError is set when a figure is unsupported.",
  { answer: z.string(), sources: z.array(z.string()) },
  async ({ answer, sources }) => {
    const result = checkGrounding(answer, sources);
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      isError: !result.grounded,
    };
  },
);

server.resource("corpus", "corpus://sample", async (uri) => ({
  contents: [
    { uri: uri.href, mimeType: "application/json", text: JSON.stringify(CORPUS, null, 2) },
  ],
}));

const transport = new StdioServerTransport();
await server.connect(transport);
