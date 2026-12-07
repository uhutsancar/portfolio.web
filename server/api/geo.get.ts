/**
 * The visitor's country as the host sees it (Vercel adds the header to every
 * request, Cloudflare its own), for the language suggestion. A separate,
 * uncached endpoint, so a cached page never carries one visitor's country
 * to another. Returns null where no header is set (local development).
 */
export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')

  const country = getHeader(event, 'x-vercel-ip-country')
    ?? getHeader(event, 'cf-ipcountry')
    ?? null

  return { country: country && /^[A-Z]{2}$/i.test(country) ? country.toUpperCase() : null }
})
