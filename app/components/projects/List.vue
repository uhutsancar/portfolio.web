<script setup lang="ts">
import type { Project } from '~/composables/useLocaleContent'

/*
 * The projects page, built as a sequence of stages rather than a list of
 * cards:
 *
 * - The four flagship products each get a full-width stage, alternating a
 *   lit gray room and a dark one, with the product's machines in the middle
 *   (the same scene that opens its page) and the name, the summary and the
 *   technologies under it.
 * - The other featured projects follow two to a row, each screen standing on
 *   a soft gray mat.
 * - The archive closes the page on black: small windows of the smaller
 *   projects, each opening its repository on GitHub.
 *
 * Hover never draws a frame: the screen lifts, a tint fades in, the arrow
 * moves (transform and opacity only).
 */
const props = defineProps<{
  title: string
  intro?: string
  as?: 'h1' | 'h2'
  archiveTitle: string
  archiveText: string
  projects: Project[]
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const l = useLocalized()

const featured = computed(() => props.projects.filter(p => p.featured))
const flagship = computed(() => featured.value.slice(0, 4))
const more = computed(() => featured.value.slice(4))
const archive = computed(() => props.projects.filter(p => !p.featured))

const detail = (project: Project) => localePath(`/projects/${project.slug}`)

// .NET and ASP.NET share a logo; show each logo once.
function stackIcons(stack: string[], count: number) {
  const seen = new Set<string>()
  return stack.map(key => tech(key)).filter(item => !seen.has(item.icon) && seen.add(item.icon)).slice(0, count)
}
</script>

<template>
  <div>
    <!-- Title ---------------------------------------------------------------- -->
    <header class="site-container pt-[clamp(3.5rem,7vw,6.5rem)] pb-[clamp(3rem,6vw,5.5rem)]">
      <div class="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
        <component
          :is="as ?? 'h2'"
          class="reveal text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98] font-semibold tracking-[-0.04em]"
        >
          {{ title }}
        </component>
        <p v-if="intro" class="reveal max-w-[36rem] text-[clamp(1rem,1.1vw,1.1875rem)] leading-[1.7] text-ink/72">
          {{ intro }}
        </p>
      </div>
    </header>

    <!-- Flagship stages ------------------------------------------------------- -->
    <article
      v-for="(project, i) in flagship"
      :id="project.slug"
      :key="project.slug"
      class="stage overflow-x-clip"
      :class="i % 2 ? 'stage--dark text-paper' : 'stage--light text-ink'"
      :aria-labelledby="`stage-${project.slug}`"
    >
      <div class="site-container py-[clamp(3.5rem,7vw,7rem)]">
        <NuxtLink
          :to="detail(project)"
          class="stage-visual mx-auto block max-w-[60rem]"
          tabindex="-1"
          aria-hidden="true"
        >
          <span class="lift block">
            <ProjectScene :visual="project.visual" :alt="l(project.visualAlt)" :name="project.name" />
          </span>
        </NuxtLink>

        <div class="mx-auto mt-[clamp(2.25rem,4vw,3.5rem)] grid max-w-[60rem] gap-6 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-14">
          <div class="reveal">
            <h2 :id="`stage-${project.slug}`" class="text-[clamp(2.125rem,3.6vw,3.25rem)] leading-none font-semibold tracking-[-0.035em]">
              {{ project.name }}
            </h2>
            <p class="mt-3 text-[0.9375rem] font-medium opacity-60">
              {{ l(project.category) }}
            </p>
          </div>

          <div class="reveal">
            <p class="text-[clamp(1rem,1.1vw,1.1875rem)] leading-[1.7] opacity-80">
              {{ l(project.summary) }}
            </p>

            <ul class="mt-6 flex flex-wrap gap-x-4 gap-y-3 opacity-70" :aria-label="t('projects.stack')">
              <li v-for="item in stackIcons(project.stack, 8)" :key="item.icon" :title="item.label">
                <UIcon :name="item.icon" class="size-6" />
                <span class="sr-only">{{ item.label }}</span>
              </li>
            </ul>

            <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <CircleButton
                :tone="i % 2 ? 'dark' : 'light'"
                :label="t('projects.detail')"
                :to="detail(project)"
                :aria-label="`${project.name}: ${t('projects.detail')}`"
              />
              <a
                :href="project.repo"
                target="_blank"
                rel="noopener"
                class="repo inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium"
              >
                <UIcon name="i-simple-icons-github" class="size-5" />
                GitHub
                <span class="sr-only">({{ project.name }})</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>

    <!-- The other featured projects, two to a row ---------------------------- -->
    <section v-if="more.length" class="py-[clamp(4rem,7vw,7rem)]" :aria-label="t('projects.featured')">
      <ul class="site-container grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-[clamp(3rem,5vw,4.5rem)] md:grid-cols-2">
        <li v-for="project in more" :key="project.slug" class="reveal">
          <NuxtLink :to="detail(project)" class="tile group block">
            <span class="mat relative block overflow-hidden rounded-[1.1rem] bg-smoke p-[clamp(1rem,2.4vw,2rem)]">
              <span class="mat-tint absolute inset-0" aria-hidden="true" />
              <ProjectPreview :slug="project.slug" :visual="project.visual" :name="project.name" class="lift relative" />
            </span>

            <span class="mt-6 flex items-start justify-between gap-6">
              <span class="min-w-0">
                <span class="block text-[clamp(1.5rem,2vw,1.875rem)] leading-tight font-semibold tracking-[-0.025em]">{{ project.name }}</span>
                <span class="mt-1 block text-[0.9375rem] font-medium text-ink/55">{{ l(project.category) }}</span>
                <span class="mt-3 block max-w-[34rem] text-[1rem] leading-relaxed text-ink/72">{{ l(project.summary) }}</span>
              </span>
              <span class="arrow relative mt-1 grid size-12 shrink-0 place-items-center rounded-full" aria-hidden="true">
                <span class="arrow-fill absolute inset-0 rounded-full bg-ink" />
                <UIcon name="i-lucide-arrow-right" class="arrow-icon relative size-5" />
              </span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <!-- Archive ------------------------------------------------------------- -->
    <section v-if="archive.length" class="bg-ink py-[clamp(4.5rem,8vw,7.5rem)] text-paper" aria-labelledby="archive-title">
      <div class="site-container">
        <div class="grid gap-4 md:grid-cols-2 md:items-end md:gap-14">
          <h2 id="archive-title" class="reveal text-[clamp(1.875rem,2.8vw,2.625rem)] leading-tight font-semibold tracking-[-0.03em]">
            {{ archiveTitle }}
          </h2>
          <p class="reveal max-w-[34rem] text-[1rem] leading-relaxed text-paper/65">
            {{ archiveText }}
          </p>
        </div>

        <ul class="mt-[clamp(2.5rem,4vw,3.5rem)] grid gap-[clamp(1rem,1.6vw,1.5rem)] sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="project in archive" :key="project.slug" class="reveal">
            <a
              :href="project.repo"
              target="_blank"
              rel="noopener"
              class="cell group relative flex h-full flex-col overflow-hidden rounded-[1rem] bg-graphite p-3"
            >
              <span class="cell-tint absolute inset-0" aria-hidden="true" />
              <ProjectPreview :slug="project.slug" :visual="project.visual" :name="project.name" class="cell-preview relative" />

              <span class="relative flex flex-1 flex-col px-2 pt-5 pb-2 sm:px-3">
                <span class="text-[1.1875rem] font-semibold tracking-[-0.015em]">{{ project.name }}</span>
                <span class="mt-1 text-[0.875rem] text-paper/55">{{ l(project.category) }}</span>
                <span class="mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-paper/72">{{ l(project.summary) }}</span>

                <span class="mt-auto flex items-center justify-between gap-4 pt-5">
                  <span class="flex gap-3 text-paper/55">
                    <UIcon v-for="item in stackIcons(project.stack, 4)" :key="item.icon" :name="item.icon" class="size-5" :title="item.label" />
                  </span>
                  <span class="inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-paper/80">
                    GitHub
                    <UIcon name="i-lucide-arrow-up-right" class="cell-arrow size-4" />
                  </span>
                </span>
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Stages -------------------------------------------------------------------- */
.stage--light {
  background: linear-gradient(180deg, #c9c9cc 0%, #dcdcde 38%, #f2f2f3 74%, #fff 100%);
}

.stage--dark {
  background:
    radial-gradient(58% 48% at 50% 34%, #414145 0%, #232325 52%, transparent 100%),
    linear-gradient(180deg, #19191b 0%, #0c0c0d 100%);
}

.lift {
  transition: transform 700ms var(--ease-out-expo);
}

.stage-visual:hover .lift,
.tile:hover .lift,
.tile:focus-visible .lift {
  transform: translate3d(0, -6px, 0);
}

.repo {
  opacity: 0.75;
  transition: opacity 200ms ease;
}

.repo:hover,
.repo:focus-visible {
  opacity: 1;
}

/* Tiles --------------------------------------------------------------------- */
.mat-tint {
  background: rgb(0 0 0 / 0.05);
  opacity: 0;
  transition: opacity 300ms ease;
}

.tile:hover .mat-tint,
.tile:focus-visible .mat-tint {
  opacity: 1;
}

.arrow {
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.2);
}

.arrow-fill {
  opacity: 0;
  transform: scale(0.6);
  transition:
    opacity 220ms ease,
    transform 420ms var(--ease-out-expo);
}

.arrow-icon {
  transition:
    transform 420ms var(--ease-out-expo),
    color 220ms ease;
}

.tile:hover .arrow-fill,
.tile:focus-visible .arrow-fill {
  opacity: 1;
  transform: scale(1);
}

.tile:hover .arrow-icon,
.tile:focus-visible .arrow-icon {
  color: var(--color-paper);
  transform: translate3d(3px, 0, 0);
}

/* Archive ------------------------------------------------------------------- */
.cell-tint {
  background: rgb(255 255 255 / 0.05);
  opacity: 0;
  transition: opacity 300ms ease;
}

.cell-preview {
  transition: transform 700ms var(--ease-out-expo);
}

.cell-arrow {
  transition: transform 320ms var(--ease-out-quart);
}

.cell:hover .cell-tint,
.cell:focus-visible .cell-tint {
  opacity: 1;
}

.cell:hover .cell-preview,
.cell:focus-visible .cell-preview {
  transform: scale(1.015);
}

.cell:hover .cell-arrow,
.cell:focus-visible .cell-arrow {
  transform: translate3d(2px, -2px, 0);
}

@media (prefers-reduced-motion: reduce) {
  .lift,
  .cell-preview,
  .arrow-fill,
  .arrow-icon,
  .cell-arrow {
    transition: none;
  }
}
</style>
