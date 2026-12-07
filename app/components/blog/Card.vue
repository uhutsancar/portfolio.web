<script setup lang="ts">
import type { PostCard } from '~/composables/useBlog'

/*
 * One post without a card around it: the machine and screen the post is
 * about on a gray stage, then the project it comes from and the date, the
 * title and the summary, set straight on the page. The lead post on the
 * index is the wide variant on a black band, its cover beside the text.
 *
 * Hover draws no frame and no underline: the shot leans in a little and the
 * arrow moves (transform and opacity only).
 */
const props = withDefaults(defineProps<{
  post: PostCard
  lead?: boolean
  tone?: 'light' | 'dark'
  project?: string
}>(), {
  lead: false,
  tone: 'light',
  project: undefined,
})

const { t } = useI18n()
const date = useFormatDate()
const dark = computed(() => props.tone === 'dark')
</script>

<template>
  <NuxtLink
    :to="post.path"
    class="post group grid h-full content-start"
    :class="lead ? 'gap-[clamp(1.75rem,4vw,4rem)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center' : 'gap-5'"
  >
    <span class="cover relative block aspect-[16/10] overflow-hidden rounded-[1rem]" :class="{ 'cover--dark': dark }">
      <DeviceShot :kind="post.cover" class="art absolute inset-0 size-full" />
    </span>

    <span class="flex flex-col">
      <span v-if="lead" class="mb-4 text-[0.9375rem] font-semibold" :class="dark ? 'text-paper/55' : 'text-ink/50'">
        {{ t('blog.latest') }}
      </span>

      <span class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.875rem] font-medium" :class="dark ? 'text-paper/60' : 'text-ink/55'">
        <span v-if="project" :class="dark ? 'text-paper' : 'text-ink'">{{ project }}</span>
        <span v-if="project" aria-hidden="true">·</span>
        <time :datetime="post.date">{{ date(post.date) }}</time>
      </span>

      <span
        class="title mt-3 block font-semibold tracking-[-0.025em] text-balance"
        :class="lead ? 'text-[clamp(1.75rem,2.8vw,2.625rem)] leading-[1.1]' : 'text-[clamp(1.25rem,1.55vw,1.5rem)] leading-snug'"
      >{{ post.title }}</span>

      <span
        class="mt-3 block leading-relaxed"
        :class="[
          lead ? 'max-w-[34rem] text-[clamp(1rem,1.05vw,1.125rem)]' : 'line-clamp-3 text-[0.9375rem]',
          dark ? 'text-paper/70' : 'text-ink/68',
        ]"
      >{{ post.description }}</span>

      <span v-if="lead" class="mt-8 inline-flex items-center gap-3 text-[0.9375rem] font-semibold">
        <span class="arrow relative grid size-12 place-items-center rounded-full" :class="dark ? 'arrow--dark' : ''" aria-hidden="true">
          <span class="arrow-fill absolute inset-0 rounded-full" />
          <UIcon name="i-lucide-arrow-right" class="arrow-icon relative size-5" />
        </span>
        {{ t('blog.read') }}
      </span>

      <span v-else class="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[0.8125rem] font-medium" :class="dark ? 'text-paper/45' : 'text-ink/45'">
        <span v-for="tag in post.tags.slice(0, 3)" :key="tag">#{{ tag }}</span>
      </span>
    </span>
  </NuxtLink>
</template>

<style scoped>
.cover {
  box-shadow: 0 26px 50px -34px rgb(0 0 0 / 0.55);
}

.cover--dark {
  box-shadow:
    0 0 0 1px rgb(255 255 255 / 0.07),
    0 40px 80px -40px rgb(0 0 0 / 0.9);
}

.art {
  transition: transform 900ms var(--ease-out-expo);
}

.arrow {
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.22);
  --fill: var(--color-ink);
  --on-fill: var(--color-paper);
}

.arrow--dark {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.3);
  --fill: var(--color-paper);
  --on-fill: var(--color-ink);
}

.arrow-fill {
  background: var(--fill);
  opacity: 0;
  transform: scale(0.6);
  transition:
    opacity 220ms ease,
    transform 420ms var(--ease-out-expo);
}

.arrow-icon {
  transition: transform 420ms var(--ease-out-expo);
}

.post:hover .arrow-fill,
.post:focus-visible .arrow-fill {
  opacity: 1;
  transform: scale(1);
}

.post:hover .arrow-icon,
.post:focus-visible .arrow-icon {
  color: var(--on-fill);
  transform: translate3d(3px, 0, 0);
}

@media (hover: hover) {
  .post:hover .art {
    transform: scale(1.03);
  }
}

@media (prefers-reduced-motion: reduce) {
  .art,
  .arrow-fill,
  .arrow-icon {
    transition: none;
  }
}
</style>
