<script lang="ts">
/*
 * A laptop drawn in CSS (lid, bezel, display) and one SVG (the keyboard deck
 * seen from above, in perspective). The display is a size container, so its
 * content can be laid out in cqw/cqh units and scale with the machine.
 */
const W = 1160
const TOP_Y = 6
const BOTTOM_Y = 66
const TOP_L = 80
const TOP_R = 1080

function point(u: number, v: number) {
  // Rows nearer the hinge are farther away, so they are drawn a little thinner.
  const depth = v ** 1.16
  const left = TOP_L + (0 - TOP_L) * depth
  const right = TOP_R + (W - TOP_R) * depth
  return [left + (right - left) * u, TOP_Y + (BOTTOM_Y - TOP_Y) * depth] as const
}

function quad(u0: number, v0: number, u1: number, v1: number) {
  const corners = [point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1)]
  return `M${corners.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`
}

function keyboard() {
  const rows = 6
  const columns = 14
  const [ku0, ku1, kv0, kv1] = [0.085, 0.915, 0.08, 0.6]
  const gapU = 0.0036
  const gapV = 0.024
  const rowH = (kv1 - kv0) / rows
  const paths: string[] = []

  for (let row = 0; row < rows; row++) {
    const v0 = kv0 + row * rowH + gapV / 2
    const v1 = kv0 + (row + 1) * rowH - gapV / 2

    // The bottom row has a long space bar in the middle.
    const widths = row === rows - 1
      ? [1, 1, 1, 1.25, 5.5, 1.25, 1, 1, 1]
      : row === 0
        ? Array.from({ length: columns }).fill(1)
        : Array.from({ length: columns - 1 }, (_, i) => (i === 0 ? 1.5 : 1)).concat([row === 2 ? 1.75 : 1.5])

    const total = widths.reduce((sum, w) => sum + w, 0)
    let u = ku0

    for (const width of widths) {
      const span = (ku1 - ku0) * (width / total)
      paths.push(quad(u + gapU / 2, v0, u + span - gapU / 2, v1))
      u += span
    }
  }

  return paths.join('')
}

const DECK = {
  body: `M${TOP_L} ${TOP_Y}L${TOP_R} ${TOP_Y}L${W} ${BOTTOM_Y}L0 ${BOTTOM_Y}Z`,
  lip: `M0 ${BOTTOM_Y}L${W} ${BOTTOM_Y}L${W - 8} ${BOTTOM_Y + 8}L8 ${BOTTOM_Y + 8}Z`,
  hinge: `M${TOP_L + 4} 0L${TOP_R - 4} 0L${TOP_R} ${TOP_Y}L${TOP_L} ${TOP_Y}Z`,
  keys: keyboard(),
  pad: quad(0.355, 0.66, 0.645, 0.95),
  notch: quad(0.44, 0.985, 0.56, 1),
}
</script>

<script setup lang="ts">
defineProps<{
  /** Accessible description of what the screen shows, if it is not text. */
  label?: string
}>()

const uid = useId()
const id = (name: string) => `${name}-${uid}`
const url = (name: string) => `url(#${id(name)})`
</script>

<template>
  <div class="laptop relative" :role="label ? 'img' : undefined" :aria-label="label">
    <div class="laptop-lid">
      <div class="laptop-bezel">
        <span class="laptop-camera" aria-hidden="true" />
        <div class="laptop-display">
          <slot />
        </div>
      </div>
    </div>

    <div class="laptop-base" aria-hidden="true" />

    <svg
      class="laptop-deck"
      viewBox="0 0 1160 84"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient :id="id('deck-metal')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2e2f33" />
          <stop offset="0.4" stop-color="#3c3d42" />
          <stop offset="1" stop-color="#2a2b2f" />
        </linearGradient>
        <linearGradient :id="id('deck-sheen')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset="0.5" stop-color="#fff" stop-opacity="0.08" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
        <linearGradient :id="id('deck-lip')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#8e8f94" />
          <stop offset="0.4" stop-color="#5a5b60" />
          <stop offset="1" stop-color="#1f2023" />
        </linearGradient>
        <linearGradient :id="id('deck-hinge')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#050506" />
          <stop offset="1" stop-color="#3b3b3f" />
        </linearGradient>
        <radialGradient :id="id('deck-shadow')" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#000" stop-opacity="0.8" />
          <stop offset="1" stop-color="#000" stop-opacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="580" cy="78" rx="600" ry="8" :fill="url('deck-shadow')" />
      <path :d="DECK.hinge" :fill="url('deck-hinge')" />
      <path :d="DECK.body" :fill="url('deck-metal')" />
      <path :d="DECK.body" :fill="url('deck-sheen')" />
      <path :d="DECK.keys" fill="#0e0e10" stroke="#050506" stroke-width="0.6" />
      <path :d="DECK.pad" fill="#333438" stroke="#4a4b50" stroke-width="1" />
      <path :d="DECK.lip" :fill="url('deck-lip')" />
      <path :d="DECK.notch" fill="#16171a" />
    </svg>
  </div>
</template>

<style scoped>
.laptop {
  width: 100%;
}

.laptop-lid {
  position: relative;
  aspect-ratio: 1000 / 652;
  border-radius: 2.6% 2.6% 0.6% 0.6% / 4% 4% 0.9% 0.9%;
  background: linear-gradient(180deg, #3a3a3e 0%, #1e1e21 40%, #161618 100%);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.12),
    0 30px 80px -30px rgb(0 0 0 / 0.9);
}

.laptop-bezel {
  position: absolute;
  inset: 0.5%;
  border-radius: inherit;
  background: #070708;
}

.laptop-camera {
  position: absolute;
  top: 1.9%;
  left: 50%;
  width: 0.55%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #3a4a6a, #0b0b10 70%);
  transform: translateX(-50%);
}

.laptop-display {
  position: absolute;
  inset: 4.4% 3% 5.2%;
  overflow: hidden;
  border-radius: 0.3%;
  background: var(--screen, #05071c);
  container-type: size;
}

.laptop-base {
  aspect-ratio: 1000 / 84;
}

.laptop-deck {
  position: absolute;
  bottom: 0;
  left: -8%;
  width: 116%;
  height: auto;
  aspect-ratio: 1160 / 84;
  overflow: visible;
}
</style>
