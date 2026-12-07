<script setup lang="ts">
import type { SolutionNavItem } from '~/components/solutions/IconNav.vue'

const page = await useLocaleContent('work')
const { t } = useI18n()
const localePath = useLocalePath()

const solutions = computed(() => page.value.solutions)

const nav = computed<SolutionNavItem[]>(() => solutions.value.items.map(item => ({
  key: item.id,
  to: localePath(`/solutions/${item.id}`),
  label: item.title,
})))

useSeoMeta({
  title: () => solutions.value.seo.title,
  description: () => solutions.value.seo.description,
  ogTitle: () => solutions.value.seo.title,
  ogDescription: () => solutions.value.seo.description,
})
</script>

<template>
  <div class="surface-light">
    <SolutionsIconNav :items="nav" :label="t('nav.solutions')" :notice="solutions.notice" />

    <ProjectsShowcase
      :emphasis="page.headline.emphasis"
      :rest="page.headline.rest"
      :intro="page.intro"
    />

    <ProjectsProcess :title="page.process.title" :steps="page.process.steps" />

    <ProjectsBand :title="page.band.title" :text="page.band.text" :note="page.band.note" />

    <ProjectsCapabilities :title="page.capabilities.title" :items="page.capabilities.items" />

    <ProjectsTopics :title="page.topics.title" :items="page.topics.items" />

    <QuickContact :tagline="page.contact.tagline" />
  </div>
</template>
