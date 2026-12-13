/**
 * Call Paytag's hosted MCP server (JSON-RPC 2.0) to discover and assess identities.
 * Set PAYTAG_AGENT_KEY in your environment only if calling get_balance or send_payment.
 *
 * Usage:
 *   npx tsx examples/mcp-agent.ts
 */

const MCP_URL = 'https://usepaytag.xyz/api/mcp'

async function callMcpTool(
  name: string,
  args: Record<string, unknown>,
  apiKey?: string
) {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name, arguments: args },
    }),
  })

  const payload = await res.json()
  if (payload.error) {
    throw new Error(`MCP error (${payload.error.code}): ${payload.error.message}`)
  }
  return payload.result
}

async function main() {
  // 1. Discover identities matching a plain-language query (no key required)
  const matches = await callMcpTool('identity_query', {
    prompt: 'AI agents accepting USDC',
  })
  console.log('Discovery result:', JSON.stringify(matches, null, 2))

  // 2. Assess a specific handle using deterministic evidence (no key required)
  const assessment = await callMcpTool('identity_assess', {
    target: '@paytag',
  })
  console.log('Assessment:', JSON.stringify(assessment, null, 2))

  // 3. Optional: check agent wallet balance if PAYTAG_AGENT_KEY is set
  const agentKey = process.env.PAYTAG_AGENT_KEY
  if (agentKey) {
    const balance = await callMcpTool('get_balance', {}, agentKey)
    console.log('Agent wallet balance:', JSON.stringify(balance, null, 2))
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
