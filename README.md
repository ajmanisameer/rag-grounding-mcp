# rag-grounding-mcp

An MCP server that lets an AI agent check its numbers before it answers.

```mermaid
flowchart LR
    A[Find sources] --> B[Write answer] --> C{Numbers in sources?}
    C -->|yes| D[Send]
    C -->|no| B
```

## Example

The source says: *"Simple interest at 5% on a $1,000 balance for one year is $50."*

| The agent wrote | Result |
| --- | --- |
| You would earn $50. | Passes |
| You would earn $75. | Fails, and names `$75` |

A failed check comes back as a tool error, so the agent knows to try again or say it doesn't know.

## The tools

| Tool | What it does |
| --- | --- |
| `retrieve` | Finds the passages that best match a question |
| `extract_claims` | Lists the amounts, percentages and years in a text |
| `check_grounding` | Fails if any of them isn't in the sources |

## Try it

```bash
npm install
npm test
npm run build
```

Then add it to your MCP client. For Claude Desktop:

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

## Choices

- **The check is code, not a second model.** It's instant, free and gives the same answer every time.
- **Search is simple on purpose.** It matches words in a small sample set, so it runs without a database. For real documents, replace `Retriever`.

## Limits

- It doesn't read numbers written as words.
- It can't tell if a real number is used for the wrong thing.

To score a whole system instead of one answer, see [rag-eval-kit](https://github.com/ajmanisameer/rag-eval-kit).

MIT license.
