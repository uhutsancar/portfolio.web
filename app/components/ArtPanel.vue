<script setup lang="ts">
/*
 * Drawn covers for the discover page's two cards: a padlock in a mesh of
 * light for security, and a latency chart with its trace for
 * observability, each on a dark stage in the site's spectrum.
 *
 * One SVG, 800 × 500, scaled to fill its box (`slice`): the subject sits in
 * the middle so it survives both wide and tall crops. Decorative; the card
 * around it carries the words.
 */
export type ArtKind = 'security' | 'observability'

const props = defineProps<{
  kind: ArtKind | string
}>()

const uid = useId()
const id = (name: string) => `${name}-${uid}`
const url = (name: string) => `url(#${id(name)})`

// A small deterministic random, so server and client draw the same scene.
function random(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const STAGES: Record<string, { inner: string, outer: string, glow: string }> = {
  security: { inner: '#0d2547', outer: '#02060d', glow: '#2f8bff' },
  observability: { inner: '#0a2a1a', outer: '#010503', glow: '#3ddc84' },
}

const stage = computed(() => STAGES[props.kind] ?? STAGES.security!)

/* security: a mesh of light around the lock --------------------------- */
const mesh = (() => {
  const next = random(11)
  const nodes = Array.from({ length: 26 }, () => ({ x: next() * 860 - 30, y: next() * 540 - 20 }))
  const lines: { x1: number, y1: number, x2: number, y2: number, c: string, o: number }[] = []
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
      .filter(item => item.j > i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3)
      .forEach(({ b }, k) => lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, c: (i + k) % 3 === 0 ? '#5ad16b' : '#2f8bff', o: 0.25 + next() * 0.45 }))
  })
  return { nodes, lines }
})()

/* observability: latency over time ------------------------------------- */
const latency = (() => {
  const next = random(7)
  const points: [number, number][] = []
  for (let i = 0; i <= 34; i++) {
    const x = 70 + i * 20
    const spike = i === 22 ? 95 : i === 23 ? 40 : 0
    const y = 268 - (Math.sin(i / 3.1) * 22 + Math.sin(i / 1.3) * 9 + next() * 18 + spike)
    points.push([x, y])
  }
  const line = `M${points.map(([x, y]) => `${x},${y.toFixed(1)}`).join(' L')}`
  const area = `${line} L${points.at(-1)![0]},330 L70,330 Z`
  const p95 = `M${points.map(([x, y]) => `${x},${(y - 42 - Math.abs(Math.sin(x)) * 6).toFixed(1)}`).join(' L')}`
  return { line, area, p95, peak: points[22]! }
})()
</script>

<template>
  <svg
    class="art block size-full"
    viewBox="0 0 800 500"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <radialGradient :id="id('stage')" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0" :stop-color="stage.inner" />
        <stop offset="1" :stop-color="stage.outer" />
      </radialGradient>
      <radialGradient :id="id('halo')" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" :stop-color="stage.glow" stop-opacity="0.38" />
        <stop offset="1" :stop-color="stage.glow" stop-opacity="0" />
      </radialGradient>
      <pattern :id="id('grid')" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity="0.045" stroke-width="1" />
      </pattern>
      <filter :id="id('glow')" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter :id="id('soft')" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="18" />
      </filter>
      <linearGradient :id="id('metal')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f4f7fb" />
        <stop offset="1" stop-color="#8c97a6" />
      </linearGradient>
      <linearGradient :id="id('greenFill')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3ddc84" stop-opacity="0.42" />
        <stop offset="1" stop-color="#3ddc84" stop-opacity="0" />
      </linearGradient>
    </defs>

    <rect width="800" height="500" :fill="url('stage')" />
    <rect width="800" height="500" :fill="url('grid')" />
    <ellipse cx="400" cy="250" rx="330" ry="230" :fill="url('halo')" />

    <!-- Security: a padlock in a mesh of blue and green light ------------ -->
    <g v-if="kind === 'security'">
      <g stroke-linecap="round">
        <line
          v-for="(l, i) in mesh.lines"
          :key="i"
          :x1="l.x1"
          :y1="l.y1"
          :x2="l.x2"
          :y2="l.y2"
          :stroke="l.c"
          :stroke-opacity="l.o"
          stroke-width="1.4"
        />
      </g>
      <circle v-for="(n, i) in mesh.nodes" :key="`n${i}`" :cx="n.x" :cy="n.y" r="2.6" fill="#9fd0ff" fill-opacity="0.8" />
      <polygon points="0,40 260,0 120,500 0,500" fill="#2f8bff" fill-opacity="0.07" />
      <polygon points="800,90 560,500 800,500" fill="#5ad16b" fill-opacity="0.08" />

      <circle cx="400" cy="262" r="120" fill="#000" fill-opacity="0.45" :filter="url('soft')" />
      <g :filter="url('glow')">
        <path d="M352 238 V196 a48 48 0 0 1 96 0 V238" fill="none" stroke="#dfe7f1" stroke-width="13" stroke-linecap="round" />
        <rect x="326" y="226" width="148" height="120" rx="22" :fill="url('metal')" />
      </g>
      <circle cx="400" cy="276" r="13" fill="#0b1a2e" />
      <rect x="395" y="282" width="10" height="30" rx="4" fill="#0b1a2e" />

      <g transform="translate(400 392)">
        <rect x="-150" y="-19" width="300" height="38" rx="19" fill="#06101e" fill-opacity="0.85" stroke="#9fd0ff" stroke-opacity="0.22" />
        <text y="6" text-anchor="middle" class="mono" font-size="15" fill="#9fc3e8">Bearer eyJhbGciOiJSUzI1NiJ9…</text>
      </g>
    </g>

    <!-- Observability: latency with its p95 and a trace -------------------- -->
    <g v-else-if="kind === 'observability'">
      <g stroke="#fff" stroke-opacity="0.07">
        <line v-for="y in [130, 180, 230, 280, 330]" :key="y" x1="70" :x2="740" :y1="y" :y2="y" />
      </g>
      <path :d="latency.area" :fill="url('greenFill')" />
      <path :d="latency.p95" fill="none" stroke="#f0a63a" stroke-opacity="0.75" stroke-width="1.6" stroke-dasharray="6 6" />
      <path :d="latency.line" fill="none" stroke="#3ddc84" stroke-width="2.6" stroke-linejoin="round" :filter="url('glow')" />
      <circle :cx="latency.peak[0]" :cy="latency.peak[1]" r="6" fill="#06150d" stroke="#3ddc84" stroke-width="2.5" />
      <g :transform="`translate(${latency.peak[0] - 58} ${latency.peak[1] - 46})`">
        <rect width="116" height="30" rx="8" fill="#06150d" stroke="#3ddc84" stroke-opacity="0.5" />
        <text x="58" y="20" text-anchor="middle" class="mono" font-size="14" fill="#c9f5dc">p95 182 ms</text>
      </g>
      <text x="70" y="96" class="mono" font-size="16" fill="#e6fff0" fill-opacity="0.85">checkout.duration</text>
      <g transform="translate(676 78)">
        <rect width="64" height="26" rx="13" fill="#fff" fill-opacity="0.08" />
        <text x="32" y="18" text-anchor="middle" class="mono" font-size="13" fill="#c9f5dc">5m</text>
      </g>

      <g class="mono" font-size="13">
        <g v-for="(span, i) in [{ n: 'gateway', x: 70, w: 520, c: '#3ddc84' }, { n: 'orders', x: 120, w: 300, c: '#16c6f4' }, { n: 'payments', x: 300, w: 230, c: '#8b5cf6' }, { n: 'outbox', x: 470, w: 110, c: '#f0a63a' }]" :key="span.n">
          <rect :x="span.x" :y="362 + i * 26" :width="span.w" height="16" rx="4" :fill="span.c" fill-opacity="0.75" />
          <text :x="span.x + span.w + 10" :y="375 + i * 26" fill="#e6fff0" fill-opacity="0.7">{{ span.n }}</text>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.art {
  font-family: var(--font-sans);
}

.mono {
  font-family: ui-monospace, 'SF Mono', 'Cascadia Code', Consolas, monospace;
}
</style>
