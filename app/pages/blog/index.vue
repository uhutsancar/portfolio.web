<script setup lang="ts">
/*
 * The blog: the title and what the posts are about, the newest post large
 * on a black band, then the rest three to a row (two on tablets, one on
 * phones). Every post names the project it came from.
 */
const { t } = useI18n()
const posts = await useBlogPosts()
const { data: projects } = await useProjects()

const lead = computed(() => posts.value[0])
const rest = computed(() => posts.value.slice(1))
const projectName = (slug?: string) => projects.value.find(project => project.slug === slug)?.name

useSeoMeta({
  title: () => t('blog.seoTitle'),
  description: () => t('blog.seoDescription'),
  ogTitle: () => t('blog.seoTitle'),
  ogDescription: () => t('blog.seoDescription'),
})
</script>

<template>
  <div class="surface-light">
    <header class="site-container pt-[clamp(3.5rem,7vw,6.5rem)] pb-[clamp(3rem,6vw,5.5rem)]">
      <div class="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
        <h1 class="reveal text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98] font-semibold tracking-[-0.04em]">
          {{ t('blog.title') }}
        </h1>
        <p class="reveal max-w-[36rem] text-[clamp(1rem,1.1vw,1.1875rem)] leading-[1.7] text-ink/72">
          {{ t('blog.description') }}
        </p>
      </div>
    </header>

    <p v-if="!lead" class="site-container pb-24 text-lg text-slate">
      {{ t('blog.empty') }}
    </p>

    <template v-else>
      <section class="bg-ink text-paper" :aria-label="t('blog.latest')">
        <div class="site-container py-[clamp(3rem,6vw,5.5rem)]">
          <BlogCard :post="lead" lead tone="dark" :project="projectName(lead.project)" class="reveal" />
        </div>
      </section>

      <section v-if="rest.length" class="site-container py-[clamp(3.5rem,6vw,6rem)]" :aria-label="t('blog.all')">
        <ul class="grid gap-x-[clamp(1.5rem,2.6vw,2.75rem)] gap-y-[clamp(3rem,5vw,4.5rem)] md:grid-cols-2 lg:grid-cols-3">
          <li v-for="post in rest" :key="post.path" class="reveal">
            <BlogCard :post="post" :project="projectName(post.project)" />
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>
