<script setup lang="ts">
import type { PostCard } from '~/composables/useBlog'

interface PostPage {
  post: PostCard & { body: unknown, id: string }
  newer: { path: string, title: string, date: string } | null
  older: { path: string, title: string, date: string } | null
  alternate: string | null
}

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const l = useLocalized()
const date = useFormatDate()
const siteUrl = useRuntimeConfig().public.siteUrl
const setI18nParams = useSetI18nParams()
const slug = computed(() => String(route.params.slug))

const { data } = await useFetch<PostPage>(() => `/api/content/blog/${locale.value}/${slug.value}`, {
  key: `post-${locale.value}-${slug.value}`,
})

if (!data.value)
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })

const page = data as Ref<PostPage>
const post = computed(() => page.value.post)
const { data: projects } = await useProjects()
const project = computed(() => projects.value.find(item => item.slug === post.value.project))

// The language switch leads to the same post in the other language.
const other = computed(() => locale.value === 'tr' ? 'en' : 'tr')
watchEffect(() => {
  const alternate = page.value.alternate?.split('/').pop()
  setI18nParams({
    [locale.value]: { slug: slug.value },
    ...(alternate ? { [other.value]: { slug: alternate } } : {}),
  })
})

useBreadcrumbs(() => [
  { label: t('nav.blog'), to: localePath('/blog') },
  { label: post.value.title },
])

useSeoMeta({
  title: () => post.value.title,
  description: () => post.value.description,
  ogTitle: () => post.value.title,
  ogDescription: () => post.value.description,
  ogType: 'article',
  articlePublishedTime: () => post.value.date,
  twitterCard: 'summary_large_image',
})

useHead({
  script: [{
    type: 'application/ld+json',
    key: 'article',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      'headline': post.value.title,
      'description': post.value.description,
      'datePublished': post.value.date,
      'inLanguage': locale.value,
      'keywords': post.value.tags.join(', '),
      'mainEntityOfPage': `${siteUrl}${post.value.path}`,
      'author': { '@type': 'Person', 'name': 'Uhut Sancar', 'url': siteUrl },
    }),
  }],
})
</script>

<template>
  <article class="surface-light pb-24 sm:pb-32">
    <header class="site-container pt-14 text-center sm:pt-20">
      <div class="mx-auto max-w-4xl">
        <NuxtLink :to="localePath('/blog')" class="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-slate hover:text-ink">
          <UIcon name="i-lucide-arrow-left" class="size-4" />
          {{ t('blog.all') }}
        </NuxtLink>
        <h1 class="mt-4 text-[clamp(1.75rem,3vw,2.625rem)] leading-[1.12] font-bold tracking-[-0.025em] text-balance">
          {{ post.title }}
        </h1>
        <p class="mx-auto mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-slate">
          {{ post.description }}
        </p>
        <p class="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[0.9375rem] font-medium text-ink/60">
          <time :datetime="post.date">{{ date(post.date) }}</time>
        </p>
      </div>
    </header>

    <div class="site-container mt-10 sm:mt-14">
      <div class="mx-auto max-w-[64rem]">
        <div class="cover relative aspect-[16/10] overflow-hidden rounded-[1.1rem] sm:aspect-[16/9]">
          <DeviceShot :kind="post.cover" class="absolute inset-0 size-full" />
        </div>
      </div>
    </div>

    <div class="site-container mt-12 sm:mt-16">
      <div class="mx-auto max-w-[44rem]">
        <ContentRenderer :value="post" class="prose-article" />

        <ul class="mt-12 flex flex-wrap gap-2">
          <li v-for="tag in post.tags" :key="tag" class="rounded-full bg-smoke px-3.5 py-1.5 text-[0.875rem] font-medium">
            {{ tag }}
          </li>
        </ul>

        <NuxtLink
          v-if="project"
          :to="localePath(`/projects/${project.slug}`)"
          class="related group mt-12 flex items-center gap-5 rounded-[1.1rem] bg-ink p-6 text-paper sm:p-8"
        >
          <span class="min-w-0 flex-1">
            <span class="block text-[0.875rem] font-medium text-paper/55">{{ t('blog.project') }}</span>
            <span class="mt-1 block text-[1.5rem] leading-tight font-semibold tracking-[-0.02em]">{{ project.name }}</span>
            <span class="mt-1 block text-[0.9375rem] text-paper/65">{{ l(project.category) }}</span>
          </span>
          <span class="arrow-ring grid size-12 flex-none place-items-center rounded-full" aria-hidden="true">
            <UIcon name="i-lucide-arrow-right" class="arrow size-5" />
          </span>
        </NuxtLink>
      </div>
    </div>

    <div v-if="page.newer || page.older" class="site-container mt-16">
      <nav class="mx-auto grid max-w-[64rem] border-t border-ink/12 sm:grid-cols-2" :aria-label="t('blog.all')">
        <NuxtLink v-if="page.older" :to="page.older.path" class="neighbour group py-7 sm:pr-8">
          <span class="flex items-center gap-2 text-[0.9375rem] font-medium text-slate">
            <UIcon name="i-lucide-arrow-left" class="nb-arrow nb-arrow--back size-4" />{{ t('blog.previous') }}
          </span>
          <span class="nb-title mt-2 block text-[1.25rem] leading-snug font-semibold tracking-[-0.02em] text-balance">{{ page.older.title }}</span>
        </NuxtLink>
        <NuxtLink v-if="page.newer" :to="page.newer.path" class="neighbour group border-t border-ink/12 py-7 sm:col-start-2 sm:border-t-0 sm:border-l sm:pl-8 sm:text-right">
          <span class="flex items-center gap-2 text-[0.9375rem] font-medium text-slate sm:justify-end">
            {{ t('blog.next') }}<UIcon name="i-lucide-arrow-right" class="nb-arrow size-4" />
          </span>
          <span class="nb-title mt-2 block text-[1.25rem] leading-snug font-semibold tracking-[-0.02em] text-balance">{{ page.newer.title }}</span>
        </NuxtLink>
      </nav>
    </div>
  </article>
</template>

<style scoped>
.cover {
  box-shadow: 0 34px 70px -40px rgb(0 0 0 / 0.6);
}

.nb-arrow,
.arrow {
  transition: transform 320ms var(--ease-out-quart);
}

.neighbour:hover .nb-arrow {
  transform: translate3d(3px, 0, 0);
}

.neighbour:hover .nb-arrow--back {
  transform: translate3d(-3px, 0, 0);
}

.arrow-ring {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.28);
}

.related:hover .arrow,
.related:focus-visible .arrow {
  transform: translate3d(4px, 0, 0);
}

@media (prefers-reduced-motion: reduce) {
  .nb-arrow,
  .arrow {
    transition: none;
  }
}
</style>
