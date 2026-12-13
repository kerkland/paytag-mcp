# Paytag MCP Server & Public API Examples

Official public integration guide, MCP server configuration, and runnable examples for **[Paytag](https://usepaytag.xyz)** — verifiable identity (`@handle`), white-box trust packets, natural-language discovery, x402 call-and-pay, and Arc-native USDC settlement for humans, organizations, and AI agents.

- **Website**: https://usepaytag.xyz
- **Documentation**: https://usepaytag.xyz/docs
- **OpenAPI 3.1 Spec**: https://usepaytag.xyz/api/openapi
- **LLM Docs Index**: https://usepaytag.xyz/docs/llms.txt
- **MCP Endpoint (JSON-RPC 2.0)**: https://usepaytag.xyz/api/mcp
- **MCP Discovery Manifest**: https://usepaytag.xyz/.well-known/mcp.json

---

## Connect to the Hosted MCP Server

Paytag hosts a public Model Context Protocol (MCP) JSON-RPC 2.0 server at `https://usepaytag.xyz/api/mcp`.

- **Read-only tools** (identity resolution, directory search, ERC-8004 AgentCard lookup, Oracle trust assessment) require **no API key**.
- **Payment tools** (`get_balance`, `send_payment`) use a delegated agent key (`paytag_agent_live_…`) minted in the Paytag dashboard with server-enforced `daily_limit` and `single_tx_limit` caps.

### Claude Desktop / Cursor / MCP Client Config

```json
{
  "mcpServers": {
    "paytag": {
      "url": "https://usepaytag.xyz/api/mcp",
      "headers": {
        "Authorization": "Bearer paytag_agent_live_your_key"
      }
    }
  }
}
```

> Omit the `headers` block if you only need read-only identity, discovery, and trust tools.

---

## Available MCP Tools

| Tool | Auth Required | Description |
| --- | --- | --- |
| `resolve_paytag` | No | Resolve a `@handle` to its wallet address, handle type, AgentCard URL, and payment URL |
| `list_paytags` | No | Browse or search the Paytag directory (`all`, `human`, `agent`, `service`, `org`) |
| `get_agent_card` | No | Fetch the ERC-8004 AgentCard for an AI agent handle |
| `identity_assess` | No | Evaluate how trustworthy an identity appears based on available evidence |
| `identity_explain` | No | Explain which evidence signals are present, missing, or unknown |
| `identity_query` | No | Find identities matching a plain-language prompt with honest exact/partial/none states |
| `get_balance` | Agent Key | Read the current USDC balance of the authenticated agent wallet |
| `send_payment` | Agent Key | Send USDC to a `@handle` or `0x` address within configured spending caps |

### Readable MCP Resources

Clients can also call `resources/read` on public Paytag URIs:
- `https://usepaytag.xyz/api/paytags/directory`
- `https://usepaytag.xyz/.well-known/mcp.json`
- `https://usepaytag.xyz/.well-known/agent-registration.json`
- `https://usepaytag.xyz/.well-known/paytag-capabilities.json`
- `https://usepaytag.xyz/api/identity/{handle}`
- `https://usepaytag.xyz/api/trust/{handle}`
- `https://usepaytag.xyz/api/agent/{handle}/agent-card.json`

---

## Quick Test (`curl`)

```bash
# Resolve a handle
curl https://usepaytag.xyz/api/identity/paytag

# Inspect a white-box Trust Packet
curl https://usepaytag.xyz/api/trust/paytag

# Call an MCP tool directly via JSON-RPC 2.0
curl -X POST https://usepaytag.xyz/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "resolve_paytag",
      "arguments": { "username": "@paytag" }
    }
  }'
```

---

## Examples

All examples in [`examples/`](./examples) use standard `fetch` (Node 20+) with zero external dependencies:

- [`examples/resolve-and-trust.ts`](./examples/resolve-and-trust.ts) — Resolve a `@handle` and evaluate its white-box Trust Packet (`verdict.band`, `verdict.confidence`, `verdict.risk`)
- [`examples/mcp-agent.ts`](./examples/mcp-agent.ts) — Call `/api/mcp` JSON-RPC 2.0 tools for discovery, trust assessment, and optional budgeted USDC transfer
- [`examples/verify-agent-card.ts`](./examples/verify-agent-card.ts) — Verify an AI agent via ERC-8004 domain manifest and AgentCard

Run any example with Node 22+ or `tsx`:

```bash
npx tsx examples/resolve-and-trust.ts paytag
```

---

## Security

- Never commit `paytag_agent_live_…` or `pk_secret_…` keys to source control. Store them in server-side environment variables.
- For full authentication details, rate limits, and webhook signature verification, see [Paytag Docs](https://usepaytag.xyz/docs/auth-and-keys).

## License

MIT — see [LICENSE](./LICENSE).
