<script setup lang="ts">
const page = await useLocaleContent('home')
const { data: projects } = await useProjects()
const siteUrl = useRuntimeConfig().public.siteUrl
const { locale } = useI18n()

const featured = computed(() => projects.value.filter(project => project.featured).slice(0, 4))

useHead({ titleTemplate: null })

useSeoMeta({
  title: () => page.value.seo.title,
  description: () => page.value.seo.description,
  ogTitle: () => page.value.seo.title,
  ogDescription: () => page.value.seo.description,
})

useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      'name': 'Uhut Sancar',
      'jobTitle': 'Full Stack Developer',
      'url': `${siteUrl}${locale.value === 'en' ? '/en' : ''}`,
      'image': `${siteUrl}/profile.jpg`,
      'email': `mailto:${SITE_EMAIL}`,
      'address': { '@type': 'PostalAddress', 'addressLocality': 'Bursa', 'addressCountry': 'TR' },
      'alumniOf': { '@type': 'CollegeOrUniversity', 'name': 'Kütahya Dumlupınar Üniversitesi' },
      'knowsLanguage': ['tr', 'en'],
      'knowsAbout': ['ASP.NET Core', 'Node.js', 'React', 'Vue.js', 'Nuxt', 'Angular', 'PostgreSQL', 'Redis', 'Apache Kafka', 'RabbitMQ', 'Docker', 'Kubernetes'],
      'sameAs': Object.values(SITE_PROFILES),
    }),
  }],
})
</script>

<template>
  <div>
    <HomeHero
      :statement="page.hero.statement"
      :intro="page.hero.intro"
      :cta="page.hero.cta"
    />

    <HomeFeatureIcons class="defer-render" :items="page.features.items" :cta="page.features.cta" />

    <HomeWorkBento
      class="defer-render"
      :title="page.work.title"
      :description="page.work.description"
      :projects="featured"
    />

    <HomeFaqAccordion class="defer-render" :title="page.faq.title" :items="page.faq.items" />

    <HomeIdeaBand
      :title="page.idea.title"
      :description="page.idea.description"
      :cta="page.idea.cta"
    />

    <HomePrinciplesBlock class="defer-render" :items="page.principles" />

    <QuickContact class="defer-render" :tagline="page.contact.tagline" />
  </div>
</template>
