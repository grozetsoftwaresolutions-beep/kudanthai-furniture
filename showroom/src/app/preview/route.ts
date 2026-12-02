import { headers, draftMode } from 'next/headers'
import { NextResponse } from 'next/server'
import { database } from '@/lib/data'
export async function GET(req: Request) {
  const u = new URL(req.url),
    target = u.searchParams.get('path') || '/'
  if (
    !/^\/(?!\/)[a-z0-9/-]*$/.test(target) ||
    target.startsWith('/admin') ||
    target.startsWith('/api') ||
    target.startsWith('/preview')
  )
    return new Response('Invalid page', { status: 400 })
  const draft = await draftMode()
  if (u.searchParams.has('exit')) draft.disable()
  else {
    const { user } = await (await database()).auth({ headers: await headers() })
    if (!user || !['owner', 'editor'].includes(user.role))
      return new Response('Sign in to preview drafts', { status: 403 })
    draft.enable()
  }
  return NextResponse.redirect(new URL(target, u))
}
