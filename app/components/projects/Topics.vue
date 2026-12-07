<script setup lang="ts">
/*
 * The topics bento from the reference: two tall and two short cards
 * staggered in two columns, and a wide card along the bottom with a slow
 * moving wave chart. Each card is a real photograph of its idea (a laptop
 * and a phone in one pair of hands, a stopwatch, the server rows of a
 * data centre, a chip lit with AI) with its title on the dark ground under it.
 */
defineProps<{
  title: string
  items: { title: string, text: string, image?: string, alt?: string }[]
}>()

const AREAS = ['a', 'b', 'c', 'd', 'e'] as const

const wave = useTemplateRef<HTMLElement>('wave')
const waveVisible = useInView(wave)

// Three smooth curves over two widths of the card. Every period divides 600,
// so the right half repeats the left and the drift loops without a seam.
function curve(amplitude: number, period: number, phase: number, base: number) {
  const points: string[] = []
  for (let x = 0; x <= 1200; x += 20) {
    const y = base + Math.sin((x / period) * Math.PI * 2 + phase) * amplitude
      + Math.sin((x / (period / 3)) * Math.PI * 2 + phase * 1.7) * amplitude * 0.28
    points.push(`${x},${y.toFixed(1)}`)
  }
  return `M${points.join(' L')}`
}

const CURVES = [
  { d: curve(26, 300, 0.4, 92), stroke: '#2f6bff', width: 1.6, opacity: 0.95 },
  { d: curve(18, 200, 1.9, 104), stroke: '#7b4dff', width: 1.2, opacity: 0.7 },
  { d: curve(32, 600, 3.1, 98), stroke: '#16c6f4', width: 1, opacity: 0.45 },
]
</script>

<template>
  <section class="surface-light pb-24 sm:pb-28" aria-labelledby="topics-title">
    <div class="site-container">
      <h2 id="topics-title" class="reveal text-center text-[clamp(1.625rem,2.6vw,2.375rem)] font-bold tracking-[-0.02em]">
        {{ title }}
      </h2>

      <ul class="topics mx-auto mt-[clamp(2.5rem,4vw,3.5rem)] grid max-w-[72rem] gap-5 sm:gap-[clamp(1.5rem,2.4vw,2.5rem)]">
        <li
          v-for="(item, i) in items.slice(0, 4)"
          :key="item.title"
          class="topic reveal relative isolate flex flex-col overflow-hidden rounded-[1.1rem] bg-ink text-paper"
          :style="{ '--area': AREAS[i] }"
        >
          <div class="topic-art relative min-h-0 flex-1 overflow-hidden">
            <NuxtImg
              v-if="item.image"
              :src="item.image"
              :alt="item.alt ?? ''"
              width="800"
              height="560"
              sizes="sm:100vw md:50vw lg:580px"
              loading="lazy"
              class="art absolute inset-0 size-full object-cover"
            />
            <span class="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink to-transparent" aria-hidden="true" />
          </div>
          <div class="relative px-6 pt-1 pb-6 sm:px-8 sm:pb-8">
            <h3 class="text-[clamp(1.625rem,2.4vw,2.25rem)] leading-tight font-bold tracking-[-0.02em]">
              {{ item.title }}
            </h3>
            <p class="mt-2 max-w-[28rem] text-[clamp(1rem,1.05vw,1.125rem)] leading-snug text-paper/80">
              {{ item.text }}
            </p>
          </div>
        </li>

        <li v-if="items[4]" class="topic topic-wide reveal relative isolate flex flex-col items-center overflow-hidden rounded-[1.1rem] p-8 text-center text-paper" style="--area: e">
          <div ref="wave" class="wave absolute inset-x-0 bottom-0 -z-10 h-2/3" :class="{ 'is-on': waveVisible }" aria-hidden="true">
            <svg viewBox="0 0 1200 200" preserveAspectRatio="none" class="wave-track h-full">
              <path
                v-for="c in CURVES"
                :key="c.stroke"
                :d="c.d"
                fill="none"
                :stroke="c.stroke"
                :stroke-width="c.width"
                :opacity="c.opacity"
                vector-effect="non-scaling-stroke"
              />
            </svg>
          </div>
          <h3 class="text-[clamp(1.625rem,2.4vw,2.125rem)] leading-tight font-bold tracking-[-0.02em]">
            {{ items[4].title }}
          </h3>
          <p class="mt-2 max-w-[26rem] text-base leading-snug text-paper/85">
            {{ items[4].text }}
          </p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
/* Phones: one column, each card tall enough for its drawing to read. */
.topics {
  grid-template-columns: 1fr;
  grid-auto-rows: 25rem;
}

/* Wider: the reference's staggered columns, a tall card beside a short
   one, then the wide chart card. */
@media (min-width: 768px) {
  .topics {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: clamp(21rem, 26vw, 27rem) clamp(14rem, 17vw, 18rem) clamp(21rem, 26vw, 27rem) clamp(18rem, 22vw, 23rem);
    grid-template-areas:
      'a b'
      'a d'
      'c d'
      'e e';
  }

  .topic {
    grid-area: var(--area);
  }
}

.topic-wide {
  background: radial-gradient(ellipse at 50% 120%, #0d1440 0%, #04050d 70%);
}

.art {
  transition: transform 900ms var(--ease-out-expo);
}

@media (hover: hover) {
  .topic:hover .art {
    transform: scale(1.03);
  }
}

.wave {
  overflow: hidden;
}

.wave-track {
  width: 200%;
  animation: wave-drift 18s linear infinite paused;
}

.wave.is-on .wave-track {
  animation-play-state: running;
}

@keyframes wave-drift {
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .wave-track {
    animation: none;
  }

  .art {
    transition: none;
  }
}
</style>
