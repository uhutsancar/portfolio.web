import type { Collections } from '@nuxt/content'

type PageName = 'home' | 'discover' | 'work' | 'about'
type Locale = 'tr' | 'en'
type PageData<N extends PageName> = Collections[`${N}_${Locale}` & keyof Collections]

/*
 * Content is read through small cached JSON endpoints (server/api/content)
 * instead of querying Nuxt Content in the browser, which would download a
 * WASM SQLite engine and a database dump on the first client navigation.
 */

/** The copy of one page in the active language; refetches on switch. */
export async function useLocaleContent<N extends PageName>(name: N) {
  const { locale } = useI18n()

  const { data } = await useFetch<PageData<N>>(
    () => `/api/content/page/${locale.value}/${name}`,
    { key: `page-${name}-${locale.value}`, watch: [locale] },
  )

  if (!data.value) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Page not found',
      fatal: true,
    })
  }

  return data as Ref<PageData<N>>
}

export type Project = Collections['projects']

/** Every project, both languages, in display order. */
export function useProjects() {
  return useFetch<Project[]>('/api/content/projects', {
    key: 'projects',
    default: () => [],
  })
}

/** Picks the active language from a `{ tr, en }` field in shared data. */
export function useLocalized() {
  const { locale } = useI18n()

  return <T>(field: { tr: T, en: T } | undefined | null): T =>
    field?.[locale.value as Locale] as T
}
