<script setup lang="ts">
const page = await useLocaleContent('about')
const { t, locale } = useI18n()
const siteUrl = useRuntimeConfig().public.siteUrl

const TOOLBOX = [
  'nuxt',
  'vue',
  'typescript',
  'angular',
  'react',
  'reactnative',
  'pinia',
  'rxjs',
  'redux',
  'tailwind',
  'dotnet',
  'node',
  'postgresql',
  'mongodb',
  'redis',
  'kafka',
  'rabbitmq',
  'signalr',
  'socketio',
  'docker',
  'kubernetes',
  'aws',
  'azure',
  'githubactions',
  'opentelemetry',
  'grafana',
  'playwright',
]

useSeoMeta({
  title: () => page.value.seo.title,
  description: () => page.value.seo.description,
  ogTitle: () => page.value.seo.title,
  ogDescription: () => page.value.seo.description,
  ogType: 'profile',
})

useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      'url': `${siteUrl}${locale.value === 'en' ? '/en' : ''}/about`,
      'mainEntity': {
        '@type': 'Person',
        'name': 'Uhut Sancar',
        'jobTitle': 'Full Stack Developer',
        'image': `${siteUrl}/profile.jpg`,
        'address': { '@type': 'PostalAddress', 'addressLocality': 'Bursa', 'addressCountry': 'TR' },
        'alumniOf': { '@type': 'CollegeOrUniversity', 'name': 'Kütahya Dumlupınar Üniversitesi' },
        'sameAs': Object.values(SITE_PROFILES),
      },
    }),
  }],
})
</script>

<template>
  <div class="surface-light">
    <AboutPrism :title="page.title" :subtitle="page.subtitle" />

    <div class="site-container">
      <p class="flex flex-col items-center pt-12 text-center sm:pt-14">
        <span class="reveal-blur text-[clamp(4rem,9vw,6.5rem)] leading-none font-extrabold tracking-[-0.045em]">{{ page.years.value }}</span>
        <span class="reveal spectrum-text mt-3 pb-1 text-[clamp(1.125rem,2vw,1.5rem)] font-semibold tracking-[-0.01em]">{{ page.years.label }}</span>
      </p>

      <div class="bio mx-auto grid max-w-[52rem] gap-4 pt-12 pb-16 text-base leading-[1.8] text-ink/80 sm:pt-14 sm:text-[1.0625rem]">
        <p v-for="(paragraph, i) in page.bio" :key="i" class="reveal">
          {{ paragraph }}
        </p>
      </div>
    </div>

    <TechStrip :title="t('about.toolbox')" :caption="t('about.toolboxCaption')" :items="TOOLBOX" variant="marquee" />

    <section class="site-container pt-16 pb-20 sm:pt-20" aria-labelledby="experience-title">
      <div class="mx-auto max-w-[52rem]">
        <h2 id="experience-title" class="reveal text-[1.1875rem] font-semibold tracking-[-0.01em]">
          {{ page.experience.title }}
        </h2>
        <ol class="mt-5 border-t border-ink/12">
          <li
            v-for="item in page.experience.items"
            :key="`${item.company}-${item.period}`"
            class="reveal grid gap-1.5 border-b border-ink/12 py-6 sm:grid-cols-[8.5rem_1fr] sm:gap-8"
          >
            <p class="pt-0.5 text-[0.8125rem] font-medium text-ink/55 tabular-nums">
              {{ item.period }}
            </p>
            <div>
              <h3 class="flex flex-wrap items-baseline gap-x-3 text-[1.125rem] leading-snug font-semibold">
                {{ item.role }}
                <a
                  v-if="item.url"
                  :href="item.url"
                  target="_blank"
                  rel="noopener"
                  class="company group inline-flex items-center gap-0.5 font-medium text-ink/70 transition-colors hover:text-ink"
                >
                  {{ item.company }}
                  <UIcon name="i-lucide-arrow-up-right" class="company-arrow size-3.5" />
                  <span class="sr-only">({{ t('about.visit') }})</span>
                </a>
                <span v-else class="font-medium text-ink/70">{{ item.company }}</span>
              </h3>
              <p class="mt-2 text-[0.9375rem] leading-relaxed text-ink/75 sm:text-[0.9375rem]">
                {{ item.text }}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <AboutBanner :title="page.banner.title" />

    <section class="site-container py-20 sm:py-24" :aria-label="page.values.title">
      <div class="mx-auto grid max-w-[52rem] gap-14">
        <div>
          <h2 class="reveal text-[1.1875rem] font-semibold tracking-[-0.01em]">
            {{ page.values.title }}
          </h2>
          <ul class="mt-5 grid gap-2.5">
            <li v-for="item in page.values.items" :key="item" class="reveal flex gap-3 text-[0.9375rem] leading-relaxed text-ink/80 sm:text-[0.9375rem]">
              <span class="mt-[0.6em] size-1 shrink-0 rounded-full bg-ink/70" aria-hidden="true" />
              {{ item }}
            </li>
          </ul>
        </div>

        <div v-for="item in page.principles" :key="item.title">
          <h2 class="reveal text-[1.1875rem] font-semibold tracking-[-0.01em]">
            {{ item.title }}
          </h2>
          <p class="reveal mt-3 indent-8 text-[0.9375rem] leading-[1.8] text-ink/80 sm:text-[0.9375rem]">
            {{ item.text }}
          </p>
        </div>
      </div>
    </section>

    <QuickContact :tagline="page.contact.tagline" />
  </div>
</template>

<style scoped>
.bio p {
  text-indent: 2em;
}

.company-arrow {
  transition: transform 300ms var(--ease-out-quart);
}

.company:hover .company-arrow {
  transform: translate3d(2px, -2px, 0);
}
</style>
