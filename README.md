# rag-grounding-mcp

An MCP server that lets an AI agent check its own numbers against the source before it answers.

An agent reads your documents, writes an answer and sounds sure of itself. Sometimes the number in that answer isn't in any document. This server catches that, with plain code and no second model.

## See it work

The source says: *"Simple interest at 5% on a $1,000 balance for one year is $50."*

| The agent wants to say | `check_grounding` answers |
| --- | --- |
| You would earn $50. | `grounded: true` |
| You would earn $75. | `isError: true`, and names `$75` |

`isError` matters. It tells the agent that the step failed, so it can try again or refuse.

## The tools

| Tool | What it does |
| --- | --- |
| `retrieve` | Finds the passages that best match a question |
| `extract_claims` | Lists the amounts, percentages and years in a text |
| `check_grounding` | Checks each of them against the sources, and fails if one isn't there |

The sample documents are also available as a resource, at `corpus://sample`.

## Run it

```bash
npm install
npm test
npm run build
```

Then point your client at it. For Claude Desktop:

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

## Choices I made

- **The check is code, not a model.** A figure is in the source or it isn't. A second model would cost more, be slower and add its own mistakes.
- **Whole numbers only.** `$50` is not accepted because the source says `$500`. An earlier version got this wrong; there is a test for it now.
- **No vector database.** Search is a small TF-IDF over documents in memory, so you can run it in a minute and see why a passage ranked where it did. For real use, swap `Retriever` for an embedding search.

## What it can't do

- It doesn't see numbers written as words ("fifty dollars").
- It can't tell if the right number is attached to the wrong rule.
- If the source is out of date, so is the answer.

It's a fast first check, to sit in front of a proper eval. That part is in [rag-eval-kit](https://github.com/ajmanisameer/rag-eval-kit).

## License

MIT
