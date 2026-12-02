import config from '../src/payload.config'
import { getPayload } from 'payload'
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(),
  password = process.env.ADMIN_PASSWORD
if (!email || !password || password.length < 12)
  throw new Error(
    'Supply ADMIN_EMAIL and a 12+ character ADMIN_PASSWORD in your private environment.',
  )
const p = await getPayload({ config })
try {
  const existing = (
    await p.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  ).docs[0]
  if (existing)
    await p.update({
      collection: 'users',
      id: existing.id,
      data: { password, role: 'owner', loginAttempts: 0, lockUntil: null },
    })
  else await p.create({ collection: 'users', data: { email, password, role: 'owner' } })
  console.log('Owner access is ready. Remove the bootstrap password from your environment.')
} finally {
  await p.destroy()
}
