import config from '@payload-config'
import { REST_GET, REST_POST, REST_DELETE, REST_PATCH, REST_OPTIONS } from '@payloadcms/next/routes'
export const GET = REST_GET(config)
const post = REST_POST(config)
export const POST: typeof post = async (req, ctx) => {
  const { slug = [] } = await ctx.params
  if (slug[0] === 'users' && ['first-register', 'forgot-password'].includes(slug[1]))
    return new Response(null, { status: 403 })
  return post(req, ctx)
}
export const PATCH = REST_PATCH(config)
export const DELETE = REST_DELETE(config)
export const OPTIONS = REST_OPTIONS(config)
