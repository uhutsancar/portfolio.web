<script setup lang="ts">
const { t, tm, rt, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const custom = useBreadcrumbs()

const slogan = computed(() => t('site.slogan'))
const words = computed(() => (tm('site.sloganWords') as Parameters<typeof rt>[0][]).map(word => rt(word)))

const pages = ['discover', 'solutions', 'projects', 'blog', 'about', 'contact'] as const

// The trail is the page's own when it set one, otherwise the top-level
// section the visitor is in.
const crumbs = computed(() => {
  if (custom.value)
    return custom.value

  const base = locale.value === 'en' ? route.path.replace(/^\/en(?=\/|$)/, '') : route.path
  const section = base.split('/').filter(Boolean)[0] as typeof pages[number] | undefined

  if (section && (pages as readonly string[]).includes(section))
    return [{ label: t(`nav.${section}`), to: localePath(`/${section}`) }]

  return []
})

const explore = computed(() => pages.map(key => ({ label: t(`nav.${key}`), to: localePath(`/${key}`) })))

const work = computed(() => [
  { label: 'Seanscope', to: localePath('/projects/seanscope') },
  { label: 'Velora', to: localePath('/projects/velora') },
  { label: 'Supbort.io', to: localePath('/projects/supbort') },
  { label: 'MotionMeet', to: localePath('/projects/motionmeet') },
  { label: t('footer.allProjects'), to: localePath('/projects') },
])

const social = computed(() => [
  { label: 'GitHub', to: SITE_PROFILES.github, external: true },
  { label: 'LinkedIn', to: SITE_PROFILES.linkedin, external: true },
  { label: t('footer.email'), to: `mailto:${SITE_EMAIL}`, external: true },
])

const columns = computed(() => [
  { title: t('footer.explore'), links: explore.value },
  { title: t('footer.work'), links: work.value },
  { title: t('footer.social'), links: social.value },
])

const year = new Date().getFullYear()

// Read when the head is rendered, after every page has named its trail.
const siteUrl = useRuntimeConfig().public.siteUrl
useHead({
  script: [{
    key: 'breadcrumbs',
    type: 'application/ld+json',
    innerHTML: () => crumbs.value.length
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          'itemListElement': [{ label: t('nav.home'), to: localePath('/') }, ...crumbs.value].map((crumb, i) => ({
            '@type': 'ListItem',
            'position': i + 1,
            'name': crumb.label,
            'item': `${siteUrl}${crumb.to ?? route.path}`,
          })),
        })
      : '',
  }],
})
</script>

<template>
  <footer class="relative bg-ink text-paper">
    <!-- The reference's coloured hairline where the contact band meets the
         footer; the language bar closes with the same line. -->
    <div class="hairline h-px w-full" aria-hidden="true" />

    <div class="site-container pt-7 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <nav :aria-label="t('footer.breadcrumb')" class="flex min-h-8 items-center">
        <ol class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] text-paper/50">
          <li class="flex items-center">
            <AppLogo size="sm" mark-only class="opacity-70 transition-opacity hover:opacity-100" />
          </li>
          <!-- A page with async data names its trail after the footer has
               already been rendered on the server, so the trail is drawn on
               the client; search engines get it as BreadcrumbList data. -->
          <ClientOnly>
            <li v-for="(crumb, i) in crumbs" :key="`${crumb.label}-${i}`" class="flex items-center gap-2.5">
              <span aria-hidden="true" class="text-paper/30">/</span>
              <NuxtLink
                v-if="crumb.to && i < crumbs.length - 1"
                :to="crumb.to"
                class="transition-colors hover:text-paper"
              >
                {{ crumb.label }}
              </NuxtLink>
              <span v-else aria-current="page" class="text-paper/70">{{ crumb.label }}</span>
            </li>
          </ClientOnly>
        </ol>
      </nav>

      <div class="grid gap-y-10 pt-10 pb-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,2fr)] lg:items-center lg:gap-x-12 lg:pt-8 lg:pb-14">
        <p class="slogan text-[clamp(1.875rem,7vw,2.5rem)] leading-none font-bold tracking-[-0.03em] lg:text-[clamp(1.875rem,2.6vw,2.5rem)]">
          <RotatingWord :words="words" :phrase="slogan" />
        </p>

        <div class="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3">
          <div v-for="column in columns" :key="column.title">
            <h2 class="text-[0.8125rem] font-semibold text-paper">
              {{ column.title }}
            </h2>
            <ul class="mt-3 space-y-0.5">
              <li v-for="link in column.links" :key="link.label">
                <NuxtLink
                  :to="link.to"
                  :external="'external' in link ? link.external : undefined"
                  :target="'external' in link && link.to.startsWith('http') ? '_blank' : undefined"
                  :rel="'external' in link && link.to.startsWith('http') ? 'noopener me' : undefined"
                  class="footer-link inline-flex min-h-8 items-center text-[0.8125rem] text-paper/55 transition-colors duration-200 hover:text-paper"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-3 border-t border-paper/10 pt-4 text-[0.8125rem] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
        <p class="tabular">
          © {{ year }} {{ t('footer.rights') }}
        </p>
        <LanguageSwitch display="name" class="-ml-2 self-start sm:ml-0 sm:self-auto" />
      </div>
    </div>
  </footer>
</template>
