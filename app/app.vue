<script setup lang="ts">
const { t, locale } = useI18n()
const localeHead = useLocaleHead({ seo: true })
const siteUrl = useRuntimeConfig().public.siteUrl

useHead({
  htmlAttrs: {
    lang: () => localeHead.value.htmlAttrs?.lang ?? locale.value,
  },

  titleTemplate: title => title
    ? t('site.titleTemplate').replace('%s', title)
    : t('site.defaultTitle'),

  meta: () => [
    { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
    { name: 'theme-color', content: '#000000' },
    { name: 'color-scheme', content: 'dark light' },
    { name: 'format-detection', content: 'telephone=no' },
    ...(localeHead.value.meta ?? []),
  ],

  link: () => [
    { rel: 'icon', sizes: 'any', href: '/favicon.ico' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    { rel: 'apple-touch-icon', href: '/profile_black.png' },
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      title: `Uhut Sancar Blog (${locale.value.toUpperCase()})`,
      href: locale.value === 'en' ? '/en/rss.xml' : '/rss.xml',
    },
    ...(localeHead.value.link ?? []),
  ],
})

useSeoMeta({
  ogSiteName: 'Uhut Sancar',
  ogType: 'website',
  ogImage: `${siteUrl}/og.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => t('site.defaultTitle'),
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
