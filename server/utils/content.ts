import type { H3Event } from 'h3'

export const SITE_LOCALES = ['tr', 'en'] as const
export type SiteLocale = typeof SITE_LOCALES[number]

export function readLocale(event: H3Event): SiteLocale {
  const locale = getRouterParam(event, 'locale')

  if (!SITE_LOCALES.includes(locale as SiteLocale))
    throw createError({ statusCode: 404, statusMessage: 'Unknown language' })

  return locale as SiteLocale
}

export function notFound(what = 'Content'): never {
  throw createError({ statusCode: 404, statusMessage: `${what} not found` })
}

/** Path prefix of a locale: Turkish is the default and has none. */
export function localePrefix(locale: SiteLocale) {
  return locale === 'en' ? '/en' : ''
}
