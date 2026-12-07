export interface PostCard {
  path: string
  title: string
  description: string
  date: string
  minRead: number
  /** The DeviceShot shown as the cover: widget, idempotency, realtime, events, documents, chat or outbox. */
  cover: string
  tags: string[]
  project?: string
  pair: string
}

/** Post cards in the active language, newest first; refetches on switch. */
export async function useBlogPosts() {
  const { locale } = useI18n()

  const { data } = await useFetch<PostCard[]>(() => `/api/content/blog/${locale.value}`, {
    key: `blog-${locale.value}`,
    watch: [locale],
    default: () => [],
  })

  return data as Ref<PostCard[]>
}

/** A post date as "24 Kasım 2026" / "24 November 2026", the same on server and client. */
export function useFormatDate() {
  const { locale } = useI18n()

  return (value: string) => new Intl.DateTimeFormat(locale.value === 'en' ? 'en-GB' : 'tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value))
}
