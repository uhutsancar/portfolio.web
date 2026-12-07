<script setup lang="ts">
/*
 * The about page's opening, after the reference: a black field cut into a
 * V, two beams entering from the left and one from the right, all meeting
 * under the signature mark like light through a prism. The beams are the
 * site's own grays (graphite, iron, slate), darker than the light under
 * them, so the colour stays in the work and not in the frame. On arrival the beams shoot in from the edges, a short flash marks
 * the point where they meet, and the mark surfaces above it.
 *
 * The SVG stretches to the header (preserveAspectRatio="none"), so the
 * beams keep meeting at the same point at every width; the mark and the
 * flash are HTML, placed on that point in percentages.
 */
defineProps<{
  title: string
  subtitle: string
}>()
</script>

<template>
  <header class="prism relative overflow-hidden bg-paper text-paper">
    <svg class="absolute inset-0 size-full" viewBox="0 0 1440 360" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="beam-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#6e7076" />
          <stop offset="1" stop-color="#3a3b3f" />
        </linearGradient>
        <linearGradient id="beam-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#9a9ca2" />
          <stop offset="1" stop-color="#55575c" />
        </linearGradient>
        <linearGradient id="beam-c" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stop-color="#7f8187" />
          <stop offset="1" stop-color="#2f3033" />
        </linearGradient>
      </defs>
      <polygon points="0,0 1440,0 1440,170 720,340 0,184" fill="#000" />
      <polygon class="beam beam-left" points="0,92 0,129 720,340" fill="url(#beam-a)" style="--d: 120ms" />
      <polygon class="beam beam-left" points="0,129 0,184 720,340" fill="url(#beam-b)" style="--d: 220ms" />
      <polygon class="beam beam-right" points="1440,65 1440,170 720,340" fill="url(#beam-c)" style="--d: 320ms" />
    </svg>

    <span class="flash pointer-events-none absolute" aria-hidden="true" />

    <div class="relative site-container flex flex-col items-center pt-9 text-center sm:pt-11">
      <h1 class="prism-title text-[clamp(1.5rem,2.6vw,2.125rem)] leading-tight font-bold tracking-[-0.02em]">
        {{ title }}
      </h1>
      <p class="prism-sub mt-2 text-[0.9375rem] text-paper/80 sm:text-[0.9375rem]">
        {{ subtitle }}
      </p>
    </div>

    <SignatureMark class="mark absolute h-auto text-paper" />
  </header>
</template>

<style scoped>
.prism {
  height: clamp(19rem, 25vw, 27rem);
}

/* The point where the beams meet, in the header's own percentages:
   x 720/1440, y 340/360. */
.mark,
.flash {
  left: 50%;
}

.mark {
  bottom: calc(100% * 20 / 360 + 0.35rem);
  width: clamp(3.25rem, 5vw, 4.75rem);
  filter: drop-shadow(0 0 14px rgb(255 255 255 / 0.35));
  transform: translate3d(-50%, 0, 0);
  animation: mark-in 900ms var(--ease-out-quart) 640ms both;
}

.flash {
  top: calc(100% * 340 / 360);
  width: 14rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 255 255 / 0.9) 0%, rgb(255 255 255 / 0.25) 22%, transparent 62%);
  opacity: 0;
  transform: translate3d(-50%, -50%, 0) scale(0.2);
  animation: flash 1100ms var(--ease-out-quart) 560ms both;
}

.beam {
  transform-box: fill-box;
  animation: beam-in 900ms var(--ease-out-expo) var(--d) both;
}

.beam-left {
  --from: -100%;
}

.beam-right {
  --from: 100%;
}

.prism-title,
.prism-sub {
  animation: rise 800ms var(--ease-out-quart) both;
}

.prism-sub {
  animation-delay: 90ms;
}

@keyframes beam-in {
  from {
    transform: translate3d(var(--from), 0, 0);
  }
}

@keyframes flash {
  35% {
    opacity: 1;
  }

  to {
    opacity: 0;
    transform: translate3d(-50%, -50%, 0) scale(1);
  }
}

@keyframes mark-in {
  from {
    opacity: 0;
    filter: blur(8px) drop-shadow(0 0 14px rgb(255 255 255 / 0));
    transform: translate3d(-50%, 0.5rem, 0);
  }
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translate3d(0, 0.75rem, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .beam,
  .mark,
  .prism-title,
  .prism-sub {
    animation: none;
  }

  .flash {
    display: none;
  }
}
</style>
