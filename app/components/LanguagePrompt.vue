<script setup lang="ts">
import type { SiteLocale } from '~/composables/useLanguage'

/*
 * Language on arrival, always asked, never forced.
 *
 * When does the bar appear?
 * 1. Return: the visitor picked a language before (cookie `lang`, set by
 *    the switch in the header or by an answer to this bar) and is now on a
 *    page in the other language, e.g. from a shared link. The bar offers
 *    the language they picked.
 * 2. Suggestion: the visitor has not picked a language (a first visit, or
 *    after clearing cookies). Their country decides the suggestion:
 *    Türkiye means Turkish, anywhere else English. The country comes from
 *    the host (Vercel's IP country, through /api/geo); where there is none
 *    (local development), from the browser's Geolocation API; when the
 *    browser gives no position either, from the device's time zone and
 *    languages. The suggestion is kept in `lang_auto`, so the position is
 *    worked out once. The bar appears only if it differs from the page.
 * Otherwise there is no bar.
 *
 * In which language? In the language it offers: a bar offering English is
 * written in English, a bar offering Turkish in Turkish.
 *
 * Both answers are remembered in `lang` ("Yes" switches and keeps the
 * offered language, the close button keeps the page's language), so the
 * bar does not come back until the cookies are cleared.
 *
 * Crawlers are never asked and never redirected, so every URL keeps one
 * language for search engines; hreflang links connect the pairs.
 */

type Mode = 'return' | 'suggest'

// The question, in the language it offers.
const QUESTION: Record<Mode, Record<SiteLocale, string>> = {
  return: {
    tr: 'Daha önce seçtiğiniz dil olan Türkçe ile devam etmek ister misiniz?',
    en: 'Would you like to continue in English, the language you chose before?',
  },
  suggest: {
    tr: 'Bulunduğunuz konuma göre siteye Türkçe devam etmek ister misiniz?',
    en: 'Based on your location, would you like to continue in English?',
  },
}

const ACCEPT: Record<SiteLocale, string> = {
  tr: 'Evet',
  en: 'Yes',
}

const DISMISS: Record<SiteLocale, string> = {
  tr: 'Kapat ve bu dilde kal',
  en: 'Close and stay in this language',
}

const AUTO_COOKIE = 'lang_auto'
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|pagespeed|facebookexternalhit|embedly|whatsapp|telegram|discord|linkedin|google|yandex|baidu|duckduck|petal|semrush|ahrefs/i

const { choice, current, switchTo } = useLanguage()

// The language suggested from the visitor's location, worked out once.
const suggestion = useCookie<SiteLocale | null>(AUTO_COOKIE, {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
  path: '/',
  default: () => null,
})

const preferred = shallowRef<SiteLocale | null>(null)
const mode = shallowRef<Mode>('return')
const visible = shallowRef(false)
const bar = useTemplateRef<HTMLElement>('bar')

const target = computed<SiteLocale>(() => preferred.value ?? (current.value === 'tr' ? 'en' : 'tr'))
const main = computed(() => QUESTION[mode.value][target.value])

const isLocale = (value: unknown): value is SiteLocale => value === 'tr' || value === 'en'

// Decide from what is known; no network, no prompt.
function evaluate() {
  if (isLocale(choice.value)) {
    mode.value = 'return'
    preferred.value = choice.value
  }
  else if (isLocale(suggestion.value)) {
    mode.value = 'suggest'
    preferred.value = suggestion.value
  }
  else {
    return false
  }

  visible.value = preferred.value !== current.value
  return true
}

// The host's answer: 'TR', another country code, or null without one.
async function fromHost(): Promise<string | null> {
  try {
    const { country } = await $fetch<{ country: string | null }>('/api/geo')
    return country
  }
  catch {
    return null
  }
}

// The browser's own position: 'TR' inside Türkiye, 'ZZ' elsewhere, null
// when there is no answer (refused, unsupported, or left unanswered).
async function locate(): Promise<'TR' | 'ZZ' | null> {
  if (!('geolocation' in navigator))
    return null

  try {
    const status = await navigator.permissions?.query({ name: 'geolocation' })
    if (status?.state === 'denied')
      return null
  }
  catch {
    // Older browsers have no Permissions API; just ask.
  }

  return new Promise((resolve) => {
    // An unanswered permission prompt must not hold the question hostage.
    const timer = setTimeout(resolve, 15000, null)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        clearTimeout(timer)
        resolve(isInTurkey(coords.latitude, coords.longitude) ? 'TR' : 'ZZ')
      },
      () => {
        clearTimeout(timer)
        resolve(null)
      },
      { enableHighAccuracy: false, maximumAge: 24 * 60 * 60 * 1000, timeout: 10000 },
    )
  })
}

// Without a position: the device's time zone, then its languages.
function guessFromDevice(): 'TR' | 'ZZ' {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (zone === 'Europe/Istanbul' || zone === 'Asia/Istanbul')
    return 'TR'
  return navigator.languages?.some(lang => lang.toLowerCase().startsWith('tr')) ? 'TR' : 'ZZ'
}

async function detect() {
  let country = await fromHost()

  if (!country) {
    // Let the page settle before the browser shows its permission prompt.
    await new Promise(resolve => setTimeout(resolve, 1200))
    country = await locate() ?? guessFromDevice()
  }

  suggestion.value = country === 'TR' ? 'tr' : 'en'

  // A choice made in the meantime (the switch in the header) wins.
  evaluate()
}

async function accept() {
  if (!preferred.value)
    return

  visible.value = false
  await switchTo(preferred.value)
}

// Closing is an answer too: stay in the language of this page.
function dismiss() {
  visible.value = false
  choice.value = current.value
}

// The page moves down by the bar's height (see --chrome-h).
function syncOffset() {
  const height = visible.value && bar.value ? bar.value.offsetHeight : 0
  document.documentElement.style.setProperty('--bar-h', `${height}px`)
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (BOT.test(navigator.userAgent))
    return

  if (!evaluate())
    detect()

  resizeObserver = new ResizeObserver(syncOffset)
  if (bar.value)
    resizeObserver.observe(bar.value)
})

// Re-check after every language switch.
watch(current, () => {
  if (import.meta.client && !BOT.test(navigator.userAgent))
    evaluate()
})

watch(visible, () => nextTick(syncOffset))

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  document.documentElement.style.setProperty('--bar-h', '0px')
})
</script>

<template>
  <div
    ref="bar"
    role="region"
    :aria-label="main"
    :lang="target"
    :aria-hidden="!visible"
    :inert="!visible"
    class="language-bar absolute inset-x-0 top-0 z-10 bg-graphite text-paper"
    :class="visible ? 'is-visible' : ''"
  >
    <div class="site-container flex flex-col items-center gap-1 py-2 text-center sm:flex-row sm:justify-center sm:gap-10 sm:py-1.5">
      <p class="text-[0.9375rem] leading-snug font-semibold text-paper text-balance">
        {{ main }}
      </p>

      <div class="flex items-center gap-8 sm:gap-14">
        <button
          type="button"
          class="grid size-11 place-items-center rounded-full text-paper/80 transition-colors duration-150 hover:bg-paper/10 hover:text-paper"
          :aria-label="DISMISS[target]"
          @click="dismiss"
        >
          <UIcon name="i-lucide-x" class="size-5" />
        </button>

        <button
          type="button"
          class="h-10 min-w-[5.75rem] rounded-[0.3rem] bg-link px-5 text-[0.875rem] font-semibold text-paper transition-[background-color,transform] duration-150 hover:bg-[#2b6cf0] active:scale-[0.97] sm:h-8"
          @click="accept"
        >
          {{ ACCEPT[target] }}
        </button>
      </div>
    </div>

    <!-- The footer's coloured hairline separates the bar from the header. -->
    <div class="hairline h-px w-full" aria-hidden="true" />
  </div>
</template>

<style scoped>
.language-bar {
  transform: translate3d(0, -100%, 0);
  visibility: hidden;
  transition:
    transform 420ms var(--ease-out-expo),
    visibility 0s linear 420ms;
}

.language-bar.is-visible {
  transform: none;
  visibility: visible;
  transition:
    transform 420ms var(--ease-out-expo),
    visibility 0s;
}
</style>
