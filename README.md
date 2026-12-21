# rag-grounding-mcp

An MCP (Model Context Protocol) server that gives an LLM client three tools for retrieval-augmented answering, with grounding built in:

- **retrieve** — lexical search over a corpus; returns the top passages for a query.
- **extract_claims** — pull the numeric claims (currency, percent, year) out of a block of text.
- **check_grounding** — verify every numeric claim in an answer is supported by a cited source. Returns `isError` when a figure is unsupported, so the calling agent can refuse or regenerate instead of shipping a made-up number.

It also exposes the sample corpus as an MCP resource at `corpus://sample`.

## Why

Most "connect a model to your docs" setups retrieve, generate, then trust the output. The quiet failure is a confident answer with a number no source backs. This server makes the grounding check a first-class tool the agent calls before it commits to an answer, and the check is deterministic: a figure either traces to a source or it doesn't, with no second model in the loop.

## Run it

```bash
npm install
npm test
npm start      # serves on stdio
```

## Wire it into an MCP client

The server speaks MCP over stdio. Build it, then point your client at `dist/server.js`. For Claude Desktop:

```json
{
  "mcpServers": {
    "rag-grounding": {
      "command": "node",
      "args": ["/absolute/path/to/rag-grounding-mcp/dist/server.js"]
    }
  }
}
```

An agent can then `retrieve` passages, draft an answer, and `check_grounding` on it before replying.

## Design notes

- **Deterministic grounding.** The check is a transparent string and number match, the same approach as the [rag-eval-kit](https://github.com/ajmanisameer/rag-eval-kit) library, not an LLM call. It is a fast, cheap gate meant to sit in front of a smarter judge, not to replace one.
- **No external services.** Retrieval is TF-IDF over an in-memory corpus, so the server runs anywhere with no vector store. Swap `Retriever` for an embedding search and `CORPUS` for your own passages in production.
- **Tools, not magic.** The agent decides when to retrieve and when to check. The server does each job well and returns structured results.

## Limits

The grounding check reads what a numeric fact looks like, not what it means, so it won't catch a wrong figure stated in words or a correct figure attributed to the wrong rule. The lexical retriever matches terms, not meaning. Both are deliberately simple building blocks.

## License

MIT
