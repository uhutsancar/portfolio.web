<script setup lang="ts">
import type { Project } from '~/composables/useLocaleContent'

interface ProjectPage {
  project: Project
  next: { slug: string, name: string, summary: { tr: string, en: string } } | null
  posts: Record<'tr' | 'en', { path: string, title: string, date: string }[]>
}

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const l = useLocalized()
const siteUrl = useRuntimeConfig().public.siteUrl
const slug = computed(() => String(route.params.slug))

const { data } = await useFetch<ProjectPage>(() => `/api/content/projects/${slug.value}`, {
  key: `project-${slug.value}`,
})

if (!data.value)
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })

const page = data as Ref<ProjectPage>
const project = computed(() => page.value.project)
const posts = computed(() => page.value.posts[locale.value as 'tr' | 'en'] ?? [])
const highlights = computed(() => l<string[]>(project.value.highlights) ?? [])

useBreadcrumbs(() => [
  { label: t('nav.projects'), to: localePath('/projects') },
  { label: project.value.name },
])

useSeoMeta({
  title: () => `${project.value.name} | ${l(project.value.category)}`,
  description: () => l<string>(project.value.summary),
  ogTitle: () => project.value.name,
  ogDescription: () => l<string>(project.value.summary),
  ogImage: () => project.value.visual.startsWith('/') ? `${siteUrl}${project.value.visual}` : `${siteUrl}/og.png`,
})

useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      'name': project.value.name,
      'description': l(project.value.summary),
      'codeRepository': project.value.repo,
      'programmingLanguage': project.value.stack.slice(0, 6).map(key => tech(key).label),
      'dateCreated': project.value.year,
      'author': { '@type': 'Person', 'name': 'Uhut Sancar', 'url': siteUrl },
    }),
  }],
})

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(locale.value === 'tr' ? 'tr-TR' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' })
}
</script>

<template>
  <div class="surface-light">
    <SubBar :to="localePath('/projects')" :back="t('projects.back')" :note="t('projects.overview')" />

    <header class="hero">
      <div class="site-container pt-12 sm:pt-16">
        <ProjectScene :visual="project.visual" :alt="l(project.visualAlt)" :name="project.name" priority />
      </div>

      <div class="site-container pt-[clamp(2rem,4vw,3.5rem)] pb-[clamp(3rem,5vw,4.5rem)]">
        <div class="mx-auto max-w-[62rem]">
          <p class="reveal text-[0.9375rem] font-medium text-ink/60">
            {{ l(project.category) }}
          </p>
          <h1 class="reveal mt-2 text-[clamp(1.875rem,2.5vw,2.75rem)] leading-tight font-semibold tracking-[-0.02em]">
            {{ project.name }}
          </h1>
          <p class="reveal mt-[clamp(1.25rem,2vw,1.75rem)] indent-8 text-[clamp(1rem,1.05vw,1.1875rem)] leading-[1.8] text-ink/78">
            {{ l(project.intro) }}
          </p>
          <div class="reveal mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <CircleButton tone="light" :label="t('projects.openRepo')" :to="project.repo" external />
            <CircleButton v-if="project.live" tone="light" :label="t('projects.live')" :to="project.live" external />
          </div>
        </div>
      </div>
    </header>

    <TechStrip :title="t('projects.stackTitle')" :caption="t('projects.stackCaption')" :items="project.stack" />

    <section v-if="project.sections.length" class="py-[clamp(3.5rem,6vw,6rem)]" :aria-label="project.name">
      <div class="site-container">
        <div class="mx-auto grid max-w-[62rem] gap-[clamp(3rem,5vw,4.75rem)]">
          <article v-for="section in project.sections" :key="section.title.en" class="reveal">
            <h2 class="text-[clamp(1.375rem,1.75vw,1.875rem)] leading-tight font-semibold tracking-[-0.02em]">
              {{ l(section.title) }}
            </h2>
            <p class="mt-[clamp(1.25rem,2.4vw,2.25rem)] indent-8 text-[clamp(0.9375rem,0.98vw,1.0625rem)] leading-[1.85] text-ink/72">
              {{ l(section.body) }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <ProjectPhones v-if="project.phones?.length" :title="t('projects.screens')" :phones="project.phones" />

    <ProjectDiagram
      v-if="project.diagram"
      :title="t('projects.architecture')"
      :caption="t('projects.architectureCaption')"
      :name="project.name"
      :columns="project.diagram.columns"
      :edges="project.diagram.edges"
    />

    <section v-if="highlights.length" class="highlights bg-iron py-16 text-paper sm:py-20" aria-labelledby="highlights-title">
      <div class="site-container">
        <div class="mx-auto max-w-176">
          <p class="flex items-center justify-center gap-2 text-paper/90" aria-hidden="true">
            <SignatureMark class="h-6 w-auto" />
            <span class="text-lg font-extralight tracking-[-0.02em]">uhut<span class="text-paper/55">sancar</span></span>
          </p>
          <h2 id="highlights-title" class="sr-only">
            {{ t('projects.highlights') }}
          </h2>
          <ul class="mt-8 grid gap-3">
            <li v-for="item in highlights" :key="item" class="reveal flex gap-3 text-[0.9375rem] leading-relaxed text-paper/85">
              <span class="mt-2 size-1 shrink-0 rounded-full bg-paper/70" aria-hidden="true" />
              {{ item }}
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section v-if="posts.length" class="py-16 sm:py-20" aria-labelledby="posts-title">
      <div class="site-container">
        <div class="mx-auto max-w-176">
          <h2 id="posts-title" class="text-[1.0625rem] font-semibold">
            {{ t('projects.posts') }}
          </h2>
          <ul class="mt-4 border-t border-ink/12">
            <li v-for="post in posts" :key="post.path" class="border-b border-ink/12">
              <NuxtLink :to="post.path" class="post group flex min-h-14 items-center justify-between gap-4 py-3">
                <span>
                  <span class="block text-[0.9375rem] font-medium">{{ post.title }}</span>
                  <span class="text-[0.8125rem] text-ink/55">{{ formatDate(post.date) }}</span>
                </span>
                <UIcon name="i-lucide-arrow-right" class="post-arrow size-4 shrink-0" />
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <NuxtLink
      v-if="page.next"
      :to="localePath(`/projects/${page.next.slug}`)"
      class="next group block bg-ink text-paper"
    >
      <span class="site-container flex flex-col items-start gap-2 py-16 sm:flex-row sm:items-end sm:justify-between sm:py-20">
        <span>
          <span class="block text-[0.8125rem] font-medium text-paper/60">{{ t('projects.next') }}</span>
          <span class="next-name mt-2 block text-[clamp(1.75rem,3.2vw,2.5rem)] leading-none font-semibold tracking-[-0.03em]">{{ page.next.name }}</span>
          <span class="mt-3 block max-w-xl text-[0.9375rem] leading-relaxed text-paper/65">{{ l(page.next.summary) }}</span>
        </span>
        <span class="next-arrow grid size-12 shrink-0 place-items-center rounded-full border border-paper/25" aria-hidden="true">
          <UIcon name="i-lucide-arrow-right" class="size-5" />
        </span>
      </span>
    </NuxtLink>

    <QuickContact :tagline="t('projects.contactTagline')" />
  </div>
</template>

<style scoped>
.hero {
  /* The laptop's deck is wider than its screen and the scene arrives
     tilted; neither may widen the page on a phone. */
  overflow-x: clip;
  background: linear-gradient(180deg, #c9c9cc 0%, #dcdcde 38%, #f2f2f3 70%, #fff 100%);
}

.post-arrow,
.next-arrow {
  transition: transform 300ms var(--ease-out-quart);
}

.post:hover .post-arrow {
  transform: translate3d(4px, 0, 0);
}

.next-arrow {
  transition:
    transform 400ms var(--ease-out-expo),
    background-color 250ms ease,
    color 250ms ease;
}

.next:hover .next-arrow,
.next:focus-visible .next-arrow {
  background: var(--color-paper);
  color: var(--color-ink);
  transform: translate3d(6px, 0, 0);
}

.next-name {
  transition: transform 600ms var(--ease-out-expo);
}

.next:hover .next-name {
  transform: translate3d(0.4rem, 0, 0);
}
</style>
