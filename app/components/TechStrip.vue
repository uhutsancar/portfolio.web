<script setup lang="ts">
/*
 * The black technologies band from the reference: a title, then one row of
 * logos, each in its own colour with its name under it.
 *
 * - `row` (solutions, projects): one line, never two. It may reach a little
 *   past the text column. If it still does not fit (narrow screens), it
 *   scrolls sideways: arrows move it a page at a time, the edges fade, and
 *   on phones it advances on its own while untouched. Lists are capped so
 *   the line stays short; the most important technologies come first.
 * - `marquee` (about): one line drifting slowly sideways forever, blurred
 *   and faded at both edges, paused on hover. Reduced motion stops it.
 */
const props = withDefaults(defineProps<{
  title: string
  caption: string
  items: string[]
  variant?: 'row' | 'marquee'
  max?: number
}>(), {
  variant: 'row',
  max: 12,
})

const { t } = useI18n()
const track = useTemplateRef<HTMLElement>('track')
const visible = useInView(track)

const atStart = shallowRef(true)
const atEnd = shallowRef(false)
const overflowing = shallowRef(false)
const paused = shallowRef(false)

const logos = computed(() => {
  // .NET and ASP.NET share a logo; show each mark once.
  const seen = new Set<string>()
  const unique = props.items.map(key => ({ key, ...tech(key) })).filter(item => !seen.has(item.icon) && seen.add(item.icon))
  return props.variant === 'marquee' ? unique : unique.slice(0, props.max)
})

let phone: MediaQueryList | undefined

function measure() {
  const el = track.value
  if (!el || props.variant === 'marquee')
    return
  overflowing.value = el.scrollWidth > el.clientWidth + 2
  atStart.value = el.scrollLeft < 4
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
}

function page(direction: 1 | -1) {
  const el = track.value
  if (el)
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: 'smooth' })
}

function step() {
  const el = track.value
  if (!el)
    return
  if (atEnd.value)
    el.scrollTo({ left: 0, behavior: 'smooth' })
  else
    el.scrollBy({ left: (el.querySelector('li')?.offsetWidth ?? 100), behavior: 'smooth' })
}

let timer: ReturnType<typeof setInterval> | undefined
let observer: ResizeObserver | undefined

onMounted(() => {
  if (props.variant === 'marquee')
    return

  phone = window.matchMedia('(max-width: 767px)')
  measure()
  observer = new ResizeObserver(measure)
  if (track.value)
    observer.observe(track.value)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return

  timer = setInterval(() => {
    if (phone?.matches && visible.value && overflowing.value && !paused.value && document.visibilityState === 'visible')
      step()
  }, 2400)
})

onBeforeUnmount(() => {
  clearInterval(timer)
  observer?.disconnect()
})
</script>

<template>
  <section class="surface-light" :aria-label="title">
    <div class="bg-ink text-paper">
      <div class="site-container py-[clamp(1.75rem,3vw,2.5rem)]">
        <h2 class="mx-auto max-w-[62rem] text-[clamp(1.125rem,1.5vw,1.5rem)] font-bold tracking-[-0.02em]">
          {{ title }}
        </h2>

        <!-- One drifting line, edges blurred ------------------------------- -->
        <div v-if="variant === 'marquee'" class="marquee relative mt-5 overflow-hidden">
          <ul class="marquee-track flex w-max">
            <li
              v-for="(item, i) in [...logos, ...logos]"
              :key="`${item.key}-${i}`"
              class="flex w-[6.25rem] flex-none flex-col items-center gap-2 py-1.5 text-center"
              :aria-hidden="i >= logos.length ? 'true' : undefined"
            >
              <span class="grid size-12 place-items-center rounded-[0.8rem] bg-paper/[0.06]">
                <UIcon :name="item.icon" class="size-7" :style="{ color: item.color }" />
              </span>
              <span class="text-[0.75rem] leading-tight font-medium text-paper/70">{{ item.label }}</span>
            </li>
          </ul>
          <span class="edge edge-l" aria-hidden="true" />
          <span class="edge edge-r" aria-hidden="true" />
        </div>

        <!-- One line ------------------------------------------------------- -->
        <div
          v-else
          class="reveal relative mx-auto mt-5 flex max-w-[72rem] items-center gap-1"
          @pointerenter="paused = true"
          @pointerleave="paused = false"
          @focusin="paused = true"
          @focusout="paused = false"
          @touchstart.passive="paused = true"
        >
          <button
            v-if="overflowing"
            type="button"
            class="arrow grid size-11 flex-none place-items-center rounded-full"
            :disabled="atStart"
            :aria-label="t('tech.previous')"
            @click="page(-1)"
          >
            <UIcon name="i-lucide-chevron-left" class="size-7" />
          </button>

          <ul
            ref="track"
            class="track flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto"
            :class="overflowing ? 'is-overflowing justify-start' : 'justify-center'"
            @scroll.passive="measure"
          >
            <li
              v-for="item in logos"
              :key="item.key"
              class="flex w-[5.5rem] flex-none snap-start flex-col items-center gap-2 py-1.5 text-center lg:w-[5.75rem]"
            >
              <span class="grid size-12 place-items-center rounded-[0.8rem] bg-paper/[0.06]">
                <UIcon :name="item.icon" class="size-7" :style="{ color: item.color }" />
              </span>
              <span class="text-[0.75rem] leading-tight font-medium text-paper/70">{{ item.label }}</span>
            </li>
          </ul>

          <button
            v-if="overflowing"
            type="button"
            class="arrow grid size-11 flex-none place-items-center rounded-full"
            :disabled="atEnd"
            :aria-label="t('tech.next')"
            @click="page(1)"
          >
            <UIcon name="i-lucide-chevron-right" class="size-7" />
          </button>
        </div>
      </div>
    </div>
    <p class="site-container py-4 text-center text-[0.9375rem] text-ink/75">
      {{ caption }}
    </p>
  </section>
</template>

<style scoped>
.track {
  scrollbar-width: none;
}

.track::-webkit-scrollbar {
  display: none;
}

/* Logos dissolve into the band at both edges instead of being cut. */
.track.is-overflowing {
  mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
}

.arrow {
  color: #2f8bff;
  transition:
    opacity 200ms ease,
    transform 260ms var(--ease-out-quart);
}

.arrow:disabled {
  opacity: 0.25;
}

@media (hover: hover) {
  .arrow:not(:disabled):hover {
    transform: scale(1.08);
  }
}

/* Marquee ---------------------------------------------------------------- */
.marquee {
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}

.marquee-track {
  animation: marquee 70s linear infinite;
}

.marquee:hover .marquee-track {
  animation-play-state: paused;
}

@keyframes marquee {
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

/* The logos soften as they near the edges, as if seen through glass. */
.edge {
  position: absolute;
  inset-block: 0;
  width: 14%;
  pointer-events: none;
  backdrop-filter: blur(5px);
}

.edge-l {
  left: 0;
  mask-image: linear-gradient(90deg, #000, transparent);
}

.edge-r {
  right: 0;
  mask-image: linear-gradient(270deg, #000, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .marquee {
    overflow-x: auto;
  }

  .marquee-track {
    animation: none;
  }
}
</style>
