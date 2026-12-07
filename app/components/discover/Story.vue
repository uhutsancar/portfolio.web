<script setup lang="ts">
/*
 * The opening of the discover page, one sticky stage driven by scroll:
 *
 *   the title, "Start" and a thin beam of light below them
 *   → the beam rises, tilts and shortens into a slash
 *   → angle brackets open around it, the word arrives: ‹/ Develop›
 *   → the paragraph settles in underneath
 *
 * Everything reads one custom property, --p (0 → 1), and only transform,
 * opacity and filter change. Without script or with reduced motion the
 * final arrangement is shown as plain stacked content.
 */
defineProps<{
  eyebrow: string
  title: string
  start: string
  word: string
  text: string
}>()

const root = useTemplateRef<HTMLElement>('root')
const wordEl = useTemplateRef<HTMLElement>('wordEl')
useScrollProgress(root, { mode: 'sticky' })

// The bracketed word is centred on the slash at first; once the word is in,
// the whole mark slides left by half the word so the group sits centred.
let observer: ResizeObserver | null = null
onMounted(() => {
  if (!wordEl.value || !root.value)
    return

  observer = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? 0
    root.value?.style.setProperty('--shift', `${(width / 2).toFixed(1)}px`)
  })
  observer.observe(wordEl.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section ref="root" class="story relative" aria-labelledby="discover-title">
    <div class="story-stage sticky top-(--chrome-h) grid h-[calc(100svh-var(--chrome-h))] grid-cols-[minmax(0,1fr)] place-items-center overflow-clip px-5">
      <div class="story-intro text-center">
        <p class="text-[clamp(1.25rem,1.55vw,1.875rem)] leading-none font-light text-paper/90">
          {{ eyebrow }}
        </p>
        <h1 id="discover-title" class="mt-[0.9em] text-[clamp(2rem,3vw,3.625rem)] leading-[1.08] font-medium tracking-[-0.025em] text-balance">
          {{ title }}
        </h1>
        <p class="story-start mt-[clamp(1.75rem,3svh,2.5rem)] text-[clamp(0.8125rem,0.8vw,0.9375rem)] font-medium tracking-[0.02em] text-paper/80" aria-hidden="true">
          {{ start }}
        </p>
      </div>

      <div class="story-develop relative">
        <p class="develop-mark grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center" :aria-label="word">
          <span class="flex justify-end" aria-hidden="true">
            <svg class="chev chev-l shrink-0" viewBox="0 0 52 115" fill="none" stroke="currentColor" stroke-width="4.5">
              <polyline points="49,2 4,57.5 49,113" />
            </svg>
          </span>

          <span class="story-line" aria-hidden="true" />

          <span class="flex items-center" aria-hidden="true">
            <span ref="wordEl" class="develop-word shrink-0 pr-[0.3em] font-extrabold whitespace-nowrap tracking-[-0.015em]">{{ word }}</span>
            <svg class="chev chev-r shrink-0" viewBox="0 0 52 115" fill="none" stroke="currentColor" stroke-width="4.5">
              <polyline points="3,2 48,57.5 3,113" />
            </svg>
          </span>
        </p>

        <p class="develop-text mx-auto text-center text-[clamp(0.9375rem,0.95vw,1.0625rem)] leading-[1.75] text-paper/72">
          {{ text }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.story {
  --p: 0;
  --shift: 0px;
  height: 330svh;

  /* Phases, each 0 → 1 over its own stretch of the scroll. */
  --rise: clamp(0, calc(var(--p) / 0.18), 1);
  --a: clamp(0, calc((var(--p) - 0.18) / 0.2), 1);
  --b: clamp(0, calc((var(--p) - 0.38) / 0.14), 1);
  --c: clamp(0, calc((var(--p) - 0.5) / 0.16), 1);
  --d: clamp(0, calc((var(--p) - 0.66) / 0.18), 1);
}

.story-stage > * {
  grid-area: 1 / 1;
}

/* Intro --------------------------------------------------------------- */
.story-intro {
  transform: translate3d(0, calc(-3.5rem - var(--a) * 16vh), 0);
  opacity: calc(1 - var(--a) * 1.4);
  filter: blur(calc(var(--a) * 10px));
}

.story-start {
  opacity: calc(1 - var(--rise) * 1.6);
}

/* The beam that becomes the slash -------------------------------------- */
/* Sizes are in em of the mark, measured from the reference's final frame:
   brackets 1.5em tall, the slash a little taller than them, tilted 17°,
   with more air after it than before it. */
.story-line {
  position: relative;
  display: block;
  width: 0.08em;
  height: 1.93em;
  margin-inline: 0.53em 0.78em;
  transform:
    translate3d(0, calc((1 - var(--a)) * (9rem - var(--rise) * 2rem)), 0)
    rotate(calc(var(--a) * 17deg))
    scale(calc(0.45 + var(--a) * 0.55), calc(1.1 + var(--rise) * 0.5 - var(--a) * 0.6));
}

.story-line::before,
.story-line::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 2px;
}

.story-line::before {
  background: linear-gradient(180deg, rgb(255 255 255 / 0) 0%, rgb(255 255 255 / 0.85) 70%, #fff 100%);
  opacity: calc(1 - var(--a));
}

.story-line::after {
  border-radius: 0;
  background: var(--color-paper);
  opacity: var(--a);
}

/* ‹/ Develop› --------------------------------------------------------- */
/* Equal side columns keep the slash on the stage's centre line; the word may
   run past its column, the shift below then centres the whole group.
   The extra 0.125em balances the bracket and the air on each side. */
.develop-mark {
  width: min(100%, 64rem);
  font-size: clamp(2.25rem, 3.9vw, 4.5rem);
  transform: translate3d(calc(var(--c) * (var(--shift) + 0.125em) * -1), calc(var(--d) * -7vh), 0);
}

.chev {
  height: 1.51em;
  width: auto;
  color: rgb(255 255 255 / 0.19);
  opacity: var(--b);
  filter: blur(calc((1 - var(--b)) * 8px));
}

.chev-l {
  transform: translate3d(calc((1 - var(--b)) * 1.5rem), 0, 0);
}

.chev-r {
  transform: translate3d(calc((1 - var(--b)) * -1.5rem - (1 - var(--c)) * var(--shift) * 2), 0, 0);
}

.develop-word {
  line-height: 1;
  opacity: var(--c);
  filter: blur(calc((1 - var(--c)) * 12px));
  transform: translate3d(calc((1 - var(--c)) * -0.6em), 0, 0);
}

.develop-text {
  position: absolute;
  top: calc(100% + 2.5rem);
  left: 50%;
  width: min(54rem, calc(100vw - 2.5rem));
  translate: -50% 0;
  opacity: var(--d);
  transform: translate3d(0, calc((1 - var(--d)) * 2rem - var(--d) * 7vh), 0);
}

/* Without script or motion: the final arrangement, stacked. ------------ */
@media (prefers-reduced-motion: reduce) {
  .story {
    --p: 1 !important;
    height: auto;
  }

  .story-stage {
    position: static;
    height: auto;
    display: flex;
    flex-direction: column;
    gap: 4rem;
    padding-block: 6rem;
  }

  .story-intro,
  .develop-text {
    opacity: 1;
    filter: none;
    transform: none;
  }

  .develop-mark {
    transform: translate3d(calc((var(--shift) + 0.125em) * -1), 0, 0);
  }

  .story-start {
    display: none;
  }

  .develop-text {
    position: static;
    translate: none;
    margin-top: 2rem;
  }
}

html:not(.js) .story {
  --p: 1;
  height: auto;
}

html:not(.js) .story-stage {
  position: static;
  height: auto;
  display: flex;
  flex-direction: column;
  gap: 4rem;
  padding-block: 6rem;
}

html:not(.js) .story-intro,
html:not(.js) .develop-mark,
html:not(.js) .develop-text {
  opacity: 1;
  filter: none;
  transform: none;
}

html:not(.js) .develop-text {
  position: static;
  translate: none;
  margin-top: 2rem;
}
</style>
