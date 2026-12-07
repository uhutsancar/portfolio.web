<script setup lang="ts">
/*
 * A light shelf in a dark room, after the reference: a thin ledge whose top
 * face glows white, the light fanning up the wall and widening as it rises,
 * a shadow under the ledge whose edges soften as it falls, and the room
 * lifted to a soft gray around it. A hairline wire runs through the middle.
 * The sentence sits on the lit face and turns from white to ink as the
 * light comes on with the scroll.
 *
 * The layers were matched to brightness sampled from the reference frame.
 * They are plain gradients and masks (no blur), painted once; the scroll
 * only changes their opacity and scale.
 *
 * Under it, two cards in the same light: security and observability, each
 * with a drawn scene instead of a photograph. In the first card the line
 * warms from amber to green once it is fully in view.
 */
defineProps<{
  text: string
  care: { label: string, visual: string, text: string }[]
}>()

const plate = useTemplateRef<HTMLElement>('plate')
const cards = useTemplateRef<HTMLElement>('cards')
const root = useTemplateRef<HTMLElement>('root')

useScrollProgress(plate, {
  mode: 'enter',
  onProgress: p => root.value?.style.setProperty('--light', Math.min(1, p * 1.5).toFixed(4)),
})
useScrollProgress(cards, { mode: 'enter' })
</script>

<template>
  <section ref="root" class="spot relative isolate overflow-clip bg-ink">
    <span class="spot-wire pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-px" aria-hidden="true" />

    <div class="site-container flex flex-col items-center pt-[46svh] pb-28 sm:pb-36">
      <div ref="plate" class="spot-plate relative text-center">
        <span class="spot-room pointer-events-none absolute top-full left-1/2 -z-30" aria-hidden="true" />
        <span class="spot-fan pointer-events-none absolute bottom-0 left-1/2 -z-20" aria-hidden="true" />
        <span class="spot-face pointer-events-none absolute bottom-0 left-1/2 -z-20" aria-hidden="true" />
        <span class="spot-penumbra pointer-events-none absolute top-full left-1/2 -z-20" aria-hidden="true" />
        <span class="spot-umbra pointer-events-none absolute top-full left-1/2 -z-20" aria-hidden="true" />

        <p class="spot-text relative grid px-[7%] pb-[clamp(1.5rem,2.6vw,2.5rem)] text-[clamp(1rem,1.05vw,1.25rem)] leading-[1.6] font-medium">
          <span class="spot-text-light">{{ text }}</span>
          <span class="spot-text-dark" aria-hidden="true">{{ text }}</span>
        </p>

        <span class="spot-edge pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true" />
      </div>

      <ul ref="cards" class="care mt-[42svh] grid w-full max-w-[clamp(48rem,52vw,63rem)] gap-5 sm:grid-cols-2 sm:gap-[clamp(1.5rem,1.6vw,2.25rem)]">
        <li
          v-for="(item, i) in care"
          :key="item.label"
          class="care-card reveal flex flex-col overflow-hidden rounded-[1rem] bg-smoke text-ink"
        >
          <div class="care-art relative overflow-hidden">
            <ArtPanel :kind="item.visual" class="absolute inset-0" />
            <span class="absolute inset-0 bg-linear-to-t from-ink/55 via-transparent to-transparent" aria-hidden="true" />
            <span class="absolute right-5 bottom-4 flex items-center gap-2 text-paper">
              <SignatureMark class="h-[clamp(1.25rem,1.5vw,1.75rem)] w-auto" />
              <span class="text-[clamp(1.125rem,1.3vw,1.5rem)] font-light">{{ item.label }}</span>
            </span>
          </div>

          <p
            class="care-text relative grid flex-1 place-content-center px-[clamp(2rem,2.6vw,3.25rem)] py-[clamp(2rem,2.8vw,3.25rem)] text-center text-[clamp(1.0625rem,1.15vw,1.375rem)] leading-relaxed"
            :class="i === 0 ? 'care-text--warm font-semibold' : ''"
          >
            <template v-if="i === 0">
              <span class="care-amber">{{ item.text }}</span>
              <span class="care-green" aria-hidden="true">{{ item.text }}</span>
            </template>
            <template v-else>
              {{ item.text }}
            </template>
          </p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.spot {
  --light: 1;
  --shelf: clamp(19rem, 30vw, 37rem);
  --plate: min(var(--shelf), 100vw - 2.5rem);
}

.spot-plate {
  width: var(--plate);
}

.spot-room,
.spot-fan,
.spot-face,
.spot-penumbra,
.spot-umbra {
  opacity: var(--light);
  will-change: opacity, transform;
}

/* The room: the wall lit gray around the shelf, falling to black about half
   a screen above and below it, so the black sections around stay black. */
.spot-room {
  width: 100vw;
  height: 110svh;
  background: radial-gradient(
    100vw 45svh at 50% 50%,
    #737373 0%,
    #676767 20%,
    #404040 50%,
    #313131 67%,
    #1e1e1e 80%,
    #0c0c0c 95%,
    #000 110%
  );
  transform: translate3d(-50%, -50%, 0);
}

/* Light fanning up the wall from a point under the ledge: a cone that is
   brightest straight up, faded by height. Heights follow the screen, but
   never grow past the ledge's proportions on tall phone screens. */
.spot-fan {
  width: calc(var(--plate) * 3.4);
  height: min(41svh, var(--plate) * 0.85);
  background: conic-gradient(
    from -56deg at 50% calc(100% + var(--plate) * 1.05),
    transparent 0deg,
    rgb(255 255 255 / 0.03) 8deg,
    rgb(255 255 255 / 0.1) 16deg,
    rgb(255 255 255 / 0.2) 22deg,
    rgb(255 255 255 / 0.37) 28deg,
    rgb(255 255 255 / 0.58) 34deg,
    rgb(255 255 255 / 0.8) 41deg,
    rgb(255 255 255 / 0.94) 48deg,
    #fff 56deg,
    rgb(255 255 255 / 0.94) 64deg,
    rgb(255 255 255 / 0.8) 71deg,
    rgb(255 255 255 / 0.58) 78deg,
    rgb(255 255 255 / 0.37) 84deg,
    rgb(255 255 255 / 0.2) 90deg,
    rgb(255 255 255 / 0.1) 96deg,
    rgb(255 255 255 / 0.03) 104deg,
    transparent 112deg
  );
  mask-image: linear-gradient(
    0deg,
    rgb(0 0 0 / 0.55) 0%,
    rgb(0 0 0 / 0.52) 10%,
    rgb(0 0 0 / 0.42) 42%,
    rgb(0 0 0 / 0.26) 68%,
    rgb(0 0 0 / 0.15) 83%,
    rgb(0 0 0 / 0.06) 92%,
    transparent 100%
  );
  transform: translate3d(-50%, 0, 0) scaleY(calc(0.55 + var(--light) * 0.45));
  transform-origin: 50% 100%;
}

/* The lit face right above the ledge: as wide as the ledge, white at the
   edge, soft at both ends. */
.spot-face {
  width: calc(var(--plate) * 1.45);
  height: min(17svh, var(--plate) * 0.36);
  background: linear-gradient(
    0deg,
    rgb(255 255 255 / 0.9) 0%,
    rgb(255 255 255 / 0.67) 23%,
    rgb(255 255 255 / 0.3) 50%,
    rgb(255 255 255 / 0.08) 75%,
    transparent 100%
  );
  mask-image: linear-gradient(90deg, transparent, #000 26%, #000 74%, transparent);
  transform: translate3d(-50%, 0, 0) scaleY(calc(0.6 + var(--light) * 0.4));
  transform-origin: 50% 100%;
}

/* The shadow under the ledge: a dark core the width of the ledge, and a
   wider, softer half shadow, so the edges blur as the shadow falls. */
.spot-umbra {
  width: calc(var(--plate) * 1.4);
  height: min(34svh, var(--plate) * 0.71);
  background: linear-gradient(
    180deg,
    rgb(0 0 0 / 0.95) 0%,
    rgb(0 0 0 / 0.85) 20%,
    rgb(0 0 0 / 0.45) 60%,
    transparent 100%
  );
  mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent);
  transform: translate3d(-50%, 0, 0);
}

.spot-penumbra {
  width: calc(var(--plate) * 2.6);
  height: min(49svh, var(--plate) * 1.02);
  background: linear-gradient(
    180deg,
    rgb(0 0 0 / 0.3) 0%,
    rgb(0 0 0 / 0.6) 40%,
    rgb(0 0 0 / 0.5) 70%,
    transparent 100%
  );
  mask-image: linear-gradient(90deg, transparent, #000 50%, transparent);
  transform: translate3d(-50%, 0, 0);
}

/* The ledge itself: a crisp bright line between the light and the shadow. */
.spot-edge {
  height: 2px;
  background: linear-gradient(90deg, rgb(255 255 255 / 0.25), #fff 4%, #fff 96%, rgb(255 255 255 / 0.25));
  box-shadow: 0 -1px 8px rgb(255 255 255 / 0.6);
  opacity: calc(0.4 + var(--light) * 0.6);
}

.spot-wire {
  background: linear-gradient(180deg, transparent 0%, rgb(0 0 0 / 0.55) 22%, rgb(0 0 0 / 0.55) 70%, transparent 100%);
  opacity: var(--light);
}

.spot-text > span {
  grid-area: 1 / 1;
}

.spot-text-light {
  color: var(--color-paper);
  opacity: calc(1 - var(--light));
}

.spot-text-dark {
  color: var(--color-ink);
  opacity: var(--light);
}

/* Cards ------------------------------------------------------------------ */
.care {
  --p: 1;
}

.care-card {
  box-shadow: 0 34px 70px -34px rgb(0 0 0 / 0.75);
}

.care-art {
  height: clamp(11rem, 12.5vw, 15.5rem);
}

.care-text--warm > span {
  grid-area: 1 / 1;
}

.care-amber {
  color: var(--color-amber);
  opacity: clamp(0, calc((1 - var(--p)) * 3), 1);
}

.care-green {
  color: var(--color-signal);
  opacity: clamp(0, calc(var(--p) * 3 - 2), 1);
}
</style>
