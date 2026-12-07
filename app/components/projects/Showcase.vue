<script setup lang="ts">
/*
 * The light gray stage at the top of the solutions page, as in the
 * reference: a display with the signature, a laptop with code, a tablet
 * with a style guide and a phone with the wordmark, photographed together
 * on a flat gray ground. The photograph is wider than the screen; it is
 * set larger than the stage and anchored at the bottom, so the empty gray
 * above and beside the machines falls away and the group reads large on
 * every width. Phones and tablets get the taller cut of the same scene.
 * The group drifts up slightly as the page scrolls.
 */
defineProps<{
  emphasis: string
  rest: string
  intro: string
}>()

const stage = useTemplateRef<HTMLElement>('stage')
useScrollProgress(stage, { mode: 'through' })
</script>

<template>
  <section class="showcase surface-light relative overflow-clip" aria-labelledby="projects-title">
    <div ref="stage" class="stage relative w-full overflow-hidden">
      <picture>
        <source media="(min-width: 1024px)" srcset="/images/photos/solutions-hero.webp" width="3000" height="1156">
        <img
          src="/images/photos/solutions-hero-small.webp"
          alt=""
          width="1600"
          height="1137"
          fetchpriority="high"
          decoding="async"
          class="scene absolute bottom-0 h-auto max-w-none"
        >
      </picture>
    </div>

    <div class="copy">
      <div class="site-container relative pt-10 pb-20 text-center sm:pt-14 sm:pb-28">
        <h1 id="projects-title" class="reveal mx-auto max-w-5xl text-[clamp(1.75rem,2.6vw,2.375rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-balance">
          <span class="headline-mark">{{ emphasis }}</span> {{ rest }}
        </h1>
        <p class="reveal mx-auto mt-6 max-w-2xl text-[0.9375rem] leading-relaxed text-ink/75 sm:text-base">
          {{ intro }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The photograph's ground is a flat #c8c8c8; the text under it starts on
   the same gray and fades to the page. */
.copy {
  background: linear-gradient(180deg, #c8c8c8 0%, #dedede 40%, #f4f4f5 75%, #fff 100%);
}

/* --w: the photograph's width against the stage; --cx: where the middle of
   the group sits across it, so the group is centred on the stage. */
.stage {
  --p: 0.5;
  --w: 142%;
  --cx: -55.5%;
  aspect-ratio: 390 / 330;
  background: #c8c8c8;
}

.scene {
  left: 50%;
  width: var(--w);
  transform: translate3d(var(--cx), calc((var(--p) - 0.5) * -3%), 0);
  animation: scene-in 1100ms var(--ease-out-expo) both;
}

@keyframes scene-in {
  from {
    opacity: 0;
  }
}

@media (min-width: 640px) {
  .stage {
    --w: 112%;
    aspect-ratio: 16 / 10;
  }
}

@media (min-width: 1024px) {
  .stage {
    --w: 135%;
    --cx: -53%;
    aspect-ratio: 1440 / 560;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene {
    transform: translate3d(var(--cx), 0, 0);
    animation: none;
  }
}
</style>
