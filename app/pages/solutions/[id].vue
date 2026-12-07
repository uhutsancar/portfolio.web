<script setup lang="ts">
/*
 * One solution, laid out like the reference's solution page: the icon row
 * gives way to a bar back to the list, a large scene on a gray stage, the
 * title and an opening paragraph, the technologies in one black line, and
 * then the work told in writing, heading by heading. The projects that use
 * the solution close the page as a plain list.
 */
const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const l = useLocalized()
const page = await useLocaleContent('work')
const { data: projects } = await useProjects()

const id = computed(() => String(route.params.id))
const solution = computed(() => page.value.solutions.items.find(item => item.id === id.value))

if (!solution.value)
  throw createError({ statusCode: 404, statusMessage: 'Solution not found', fatal: true })

const item = computed(() => solution.value!)
const related = computed(() => item.value.projects
  .map(slug => projects.value.find(project => project.slug === slug))
  .filter(project => project !== undefined))

useBreadcrumbs(() => [
  { label: t('nav.solutions'), to: localePath('/solutions') },
  { label: item.value.title },
])

useSeoMeta({
  title: () => item.value.title,
  description: () => item.value.summary,
  ogTitle: () => item.value.title,
  ogDescription: () => item.value.summary,
})
</script>

<template>
  <div class="surface-light">
    <SubBar :to="localePath('/solutions')" :back="t('solutions.back')" :note="t('solutions.overview')" />

    <section class="stage overflow-x-clip pt-[clamp(2.5rem,5vw,4.5rem)] pb-2" :aria-label="item.title">
      <div class="site-container">
        <SolutionsVisual :key="item.id" :kind="item.id" />
      </div>
    </section>

    <section class="pb-[clamp(3rem,5vw,4.5rem)]">
      <div class="site-container">
        <div class="mx-auto max-w-[62rem] pt-[clamp(2rem,4vw,3.5rem)]">
          <h1 class="reveal text-[clamp(1.875rem,2.5vw,2.75rem)] leading-tight font-semibold tracking-[-0.02em]">
            {{ item.title }}
          </h1>
          <p class="reveal mt-[clamp(1.25rem,2vw,1.75rem)] indent-8 text-[clamp(1rem,1.05vw,1.1875rem)] leading-[1.8] text-ink/78">
            {{ item.text }}
          </p>
        </div>
      </div>
    </section>

    <TechStrip :title="t('solutions.stackTitle')" :caption="t('solutions.stackCaption')" :items="item.stack" />

    <section class="py-[clamp(3.5rem,6vw,6rem)]" :aria-label="item.title">
      <div class="site-container">
        <div class="mx-auto grid max-w-[62rem] gap-[clamp(3rem,5vw,4.75rem)]">
          <article v-for="section in item.sections" :key="section.title" class="reveal">
            <h2 class="text-[clamp(1.375rem,1.75vw,1.875rem)] leading-tight font-semibold tracking-[-0.02em]">
              {{ section.title }}
            </h2>
            <p class="mt-[clamp(1.25rem,2.4vw,2.25rem)] indent-8 text-[clamp(0.9375rem,0.98vw,1.0625rem)] leading-[1.85] text-ink/72">
              {{ section.text }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <section v-if="related.length" class="related bg-iron text-paper" aria-labelledby="related-title">
      <div class="site-container py-[clamp(3.5rem,6vw,5.5rem)]">
        <div class="mx-auto max-w-[62rem]">
          <h2 id="related-title" class="reveal text-[clamp(1.25rem,1.6vw,1.625rem)] font-semibold tracking-[-0.015em]">
            {{ page.solutions.related }}
          </h2>
          <ul class="mt-[clamp(1.5rem,3vw,2.5rem)] border-t border-paper/15">
            <li v-for="project in related" :key="project.slug" class="reveal border-b border-paper/15">
              <NuxtLink
                :to="localePath(`/projects/${project.slug}`)"
                class="row group grid items-center gap-x-6 gap-y-1 py-6 sm:grid-cols-[13rem_1fr_auto] sm:py-7"
              >
                <span>
                  <span class="row-name block text-[clamp(1.375rem,1.8vw,1.75rem)] leading-tight font-semibold tracking-[-0.02em]">{{ project.name }}</span>
                  <span class="mt-1 block text-[0.875rem] text-paper/55">{{ l(project.category) }}</span>
                </span>
                <span class="max-w-[34rem] text-[0.9375rem] leading-relaxed text-paper/70">{{ l(project.summary) }}</span>
                <span class="row-arrow mt-3 hidden size-11 place-items-center rounded-full border border-paper/25 sm:mt-0 sm:grid" aria-hidden="true">
                  <UIcon name="i-lucide-arrow-right" class="size-5" />
                </span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <QuickContact :tagline="page.contact.tagline" />
  </div>
</template>

<style scoped>
.stage {
  background: linear-gradient(180deg, #c6c6c9 0%, #d8d8da 50%, #f3f3f4 88%, #fff 100%);
}

.row-name,
.row-arrow {
  transition:
    transform 500ms var(--ease-out-expo),
    background-color 250ms ease,
    color 250ms ease,
    border-color 250ms ease;
}

.row:hover .row-name,
.row:focus-visible .row-name {
  transform: translate3d(0.35rem, 0, 0);
}

.row:hover .row-arrow,
.row:focus-visible .row-arrow {
  border-color: var(--color-paper);
  background: var(--color-paper);
  color: var(--color-ink);
  transform: translate3d(4px, 0, 0);
}
</style>
