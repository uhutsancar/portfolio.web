<script setup lang="ts">
const page = await useLocaleContent('work')
const { data: projects } = await useProjects()

useSeoMeta({
  title: () => page.value.seo.title,
  description: () => page.value.seo.description,
  ogTitle: () => page.value.seo.title,
  ogDescription: () => page.value.seo.description,
})
</script>

<template>
  <div class="surface-light">
    <ProjectsList
      as="h1"
      :title="page.list.title"
      :intro="page.list.intro"
      :archive-title="page.list.archiveTitle"
      :archive-text="page.list.archiveText"
      :projects="projects"
    />

    <QuickContact :tagline="page.contact.tagline" />
  </div>
</template>
