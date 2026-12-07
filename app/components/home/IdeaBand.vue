<script setup lang="ts">
/*
 * The "idea" band, after the reference: full-height vertical bands of light,
 * hot magenta in the middle cooling through olive and teal into black at
 * both edges, with a soft shadow cast onto the white page above and below.
 * It opens from a thin line as it scrolls in, then the copy settles.
 */
defineProps<{
  title: string
  description: string
  cta: { label: string, to: string }
}>()

const localePath = useLocalePath()
const band = useTemplateRef<HTMLElement>('band')
useScrollProgress(band, { mode: 'enter' })
</script>

<template>
  <section class="surface-light py-10" aria-labelledby="idea-title">
    <div ref="band" class="idea relative isolate">
      <span class="idea-light absolute inset-0 -z-10" aria-hidden="true" />

      <div class="idea-copy site-container relative flex flex-col items-center py-24 text-center text-paper sm:py-28">
        <h2 id="idea-title" class="text-[clamp(2rem,3.4vw,2.75rem)] leading-tight font-bold tracking-[-0.025em] italic">
          {{ title }}
        </h2>
        <p class="mt-4 max-w-xl text-[1.0625rem] font-medium text-paper/95 sm:text-[1.1875rem]">
          {{ description }}
        </p>
        <CircleButton class="mt-9" :label="cta.label" :to="localePath(cta.to)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.idea {
  --p: 1;
  --open: clamp(0, calc((var(--p) - 0.05) / 0.55), 1);
  --copy: clamp(0, calc((var(--p) - 0.5) / 0.35), 1);
}

.idea-light {
  background: linear-gradient(
    90deg,
    #000 0%,
    #020d12 9%,
    #01283a 18%,
    #173f22 24%,
    #467a06 29%,
    #8a4b2e 36%,
    #e3146f 42%,
    #ff0a80 46%,
    #ff0a80 54%,
    #e3146f 58%,
    #8a4b2e 64%,
    #467a06 71%,
    #173f22 76%,
    #01283a 82%,
    #020d12 91%,
    #000 100%
  );
  box-shadow:
    0 -22px 36px -14px rgb(0 0 0 / 0.42),
    0 22px 36px -14px rgb(0 0 0 / 0.42);
  transform: scaleY(calc(0.004 + var(--open) * 0.996));
  will-change: transform;
}

.idea-copy {
  opacity: var(--copy);
  transform: translate3d(0, calc((1 - var(--copy)) * 1.25rem), 0);
}

@media (prefers-reduced-motion: reduce) {
  .idea-light,
  .idea-copy {
    opacity: 1;
    transform: none;
  }
}
</style>
