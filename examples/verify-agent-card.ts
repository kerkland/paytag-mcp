/**
 * Verify an AI agent's ERC-8004 AgentCard against Paytag's domain registration manifest.
 *
 * Usage:
 *   npx tsx examples/verify-agent-card.ts atlas
 */

const BASE_URL = 'https://usepaytag.xyz'
const rawHandle = process.argv[2] ?? 'atlas'
const handle = rawHandle.replace(/^@/, '').toLowerCase().trim()

async function main() {
  const [manifestRes, cardRes] = await Promise.all([
    fetch(`${BASE_URL}/.well-known/agent-registration.json`),
    fetch(`${BASE_URL}/api/agent/${encodeURIComponent(handle)}/agent-card.json`),
  ])

  const manifest = await manifestRes.json()
  console.log('Domain Registry Manifest:', {
    domain: manifest.domain,
    protocols: manifest.protocols,
    registrations: manifest.registrations,
  })

  if (!cardRes.ok) {
    console.log(`No AgentCard found for @${handle} (HTTP ${cardRes.status})`)
    return
  }

  const card = await cardRes.json()
  console.log(`AgentCard (@${handle}):`, JSON.stringify(card, null, 2))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
