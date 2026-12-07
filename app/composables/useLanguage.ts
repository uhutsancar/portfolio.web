export type SiteLocale = 'tr' | 'en'

/** Cookie holding the language the visitor picked themselves (1 year). */
export const LANG_CHOICE_COOKIE = 'lang'

/**
 * The visitor's explicit language choice and a switch that remembers it.
 * The switch keeps the visitor on the same page in the other language.
 */
export function useLanguage() {
  const { locale } = useI18n()
  const switchLocalePath = useSwitchLocalePath()

  const choice = useCookie<SiteLocale | null>(LANG_CHOICE_COOKIE, {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
    default: () => null,
  })

  const current = computed(() => locale.value as SiteLocale)
  const other = computed<SiteLocale>(() => current.value === 'tr' ? 'en' : 'tr')

  async function switchTo(code: SiteLocale, options: { remember?: boolean } = {}) {
    if (options.remember !== false)
      choice.value = code

    if (code === current.value)
      return

    await navigateTo(switchLocalePath(code) || (code === 'en' ? '/en' : '/'))
  }

  return {
    choice,
    current,
    other,
    switchTo,
    pathFor: (code: SiteLocale) => switchLocalePath(code) || (code === 'en' ? '/en' : '/'),
  }
}
