/**
 * Resolve a Paytag @handle and inspect its white-box Trust Packet.
 *
 * Usage:
 *   npx tsx examples/resolve-and-trust.ts paytag
 */

const BASE_URL = 'https://usepaytag.xyz'
const rawHandle = process.argv[2] ?? 'paytag'
const handle = rawHandle.replace(/^@/, '').toLowerCase().trim()

async function main() {
  const [identityRes, trustRes] = await Promise.all([
    fetch(`${BASE_URL}/api/identity/${encodeURIComponent(handle)}`),
    fetch(`${BASE_URL}/api/trust/${encodeURIComponent(handle)}`),
  ])

  if (!identityRes.ok) {
    throw new Error(`Identity lookup failed (HTTP ${identityRes.status})`)
  }
  if (!trustRes.ok) {
    throw new Error(`Trust lookup failed (HTTP ${trustRes.status})`)
  }

  const identity = await identityRes.json()
  const trust = await trustRes.json()

  console.log('Identity:', {
    handle: identity.handle,
    type: identity.type,
    verifiedLevel: identity.verification?.level ?? null,
    wallet: identity.payment?.walletAddress ?? null,
  })

  console.log('Trust Packet:', {
    band: trust.verdict?.band,
    confidence: trust.verdict?.confidence,
    risk: trust.verdict?.risk,
    riskReason: trust.verdict?.riskReason,
    model: trust.model,
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
