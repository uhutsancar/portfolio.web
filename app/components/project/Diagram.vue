<script setup lang="ts">
/*
 * A project's architecture as columns of nodes, left to right in the order
 * a request travels, wired together with thin lines. The nodes are plain
 * HTML (so they wrap, translate and read well); the wires are drawn in one
 * SVG from the nodes' measured positions, and only on wide screens, where
 * the columns sit side by side. On narrow screens the columns stack with a
 * small arrow between them. A named hop (an event, a protocol) is shown on
 * the node it arrives at, so it never has to fit between two columns.
 */
interface Node {
  id: string
  label: string
  note?: { tr: string, en: string }
}

const props = defineProps<{
  title: string
  caption: string
  name?: string
  columns: Node[][]
  edges: { from: string, to: string, label?: string }[]
}>()

const l = useLocalized()

// Each node gets an icon from what it names: a technology's own logo when it
// is one (Kafka, Redis, React...), otherwise a pictogram for its role.
const TECH_WORDS: [RegExp, string][] = [
  [/kafka/i, 'kafka'],
  [/rabbitmq/i, 'rabbitmq'],
  [/redis/i, 'redis'],
  [/postgres/i, 'postgresql'],
  [/expo/i, 'expo'],
  [/react/i, 'react'],
  [/signalr/i, 'signalr'],
  [/express|socket\.io/i, 'socketio'],
  [/caddy/i, 'caddy'],
  [/nginx/i, 'nginx'],
  [/s3/i, 's3'],
  [/gemini/i, 'gemini'],
  [/ocelot/i, 'ocelot'],
  [/stripe/i, 'stripe'],
]
const ROLE_WORDS: [RegExp, string][] = [
  [/identity|auth/i, 'i-lucide-key-round'],
  [/routing|pricing/i, 'i-lucide-route'],
  [/marketplace|dispatch/i, 'i-lucide-map-pinned'],
  [/^ride$/i, 'i-lucide-car-front'],
  [/payment/i, 'i-lucide-credit-card'],
  [/notification|alert/i, 'i-lucide-bell'],
  [/worker|scheduler|builder|relay/i, 'i-lucide-cog'],
  [/catalog|basket|order/i, 'i-lucide-package'],
  [/wss/i, 'i-lucide-radio'],
  [/outbox/i, 'i-lucide-inbox'],
  [/bubble|chat/i, 'i-lucide-message-circle'],
  [/panel|store|office|web|spa/i, 'i-lucide-monitor'],
  [/trading|read|api/i, 'i-lucide-server'],
]

function iconOf(label: string) {
  const key = TECH_WORDS.find(([re]) => re.test(label))?.[1]
  if (key)
    return tech(key)
  return { icon: ROLE_WORDS.find(([re]) => re.test(label))?.[1] ?? 'i-lucide-box', color: '#c9c9d1' }
}
const root = useTemplateRef<HTMLElement>('root')
const visible = useInView(root, { once: true, rootMargin: '0px 0px -15% 0px' })

const incoming = computed(() => {
  const map = new Map<string, string[]>()
  for (const edge of props.edges) {
    if (edge.label)
      map.set(edge.to, [...(map.get(edge.to) ?? []), edge.label])
  }
  return map
})

interface Wire {
  d: string
  event: boolean
}

const wires = shallowRef<Wire[]>([])
const size = shallowRef({ w: 0, h: 0 })

function draw() {
  const el = root.value
  if (!el || !window.matchMedia('(min-width: 768px)').matches) {
    wires.value = []
    return
  }

  const box = el.getBoundingClientRect()
  const rect = (id: string) => el.querySelector<HTMLElement>(`[data-node="${id}"]`)?.getBoundingClientRect()

  size.value = { w: box.width, h: box.height }
  wires.value = props.edges.flatMap((edge) => {
    const a = rect(edge.from)
    const b = rect(edge.to)
    if (!a || !b)
      return []

    const x1 = a.right - box.left + 2
    const y1 = a.top + a.height / 2 - box.top
    const x2 = b.left - box.left - 6
    const y2 = b.top + b.height / 2 - box.top
    const mid = (x1 + x2) / 2

    return [{
      d: `M${x1.toFixed(1)} ${y1.toFixed(1)} C${mid.toFixed(1)} ${y1.toFixed(1)} ${mid.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      event: Boolean(edge.label),
    }]
  })
}

let observer: ResizeObserver | null = null
onMounted(() => {
  draw()
  observer = new ResizeObserver(() => draw())
  if (root.value)
    observer.observe(root.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section class="surface-light py-20 sm:py-28" aria-labelledby="diagram-title">
    <div class="site-container">
      <div class="mx-auto max-w-[72rem]">
        <h2 id="diagram-title" class="reveal text-[clamp(1.375rem,2vw,1.75rem)] leading-tight font-bold tracking-[-0.025em]">
          {{ title }}
        </h2>
        <p class="reveal mt-3 text-[1.0625rem] text-ink/65">
          {{ caption }}
        </p>

        <figure class="schema reveal mt-10 overflow-hidden rounded-[1.1rem] bg-[#0b0b0d] text-paper">
          <figcaption class="flex items-center gap-4 border-b border-paper/10 px-5 py-3.5 sm:px-6">
            <span class="flex gap-1.5" aria-hidden="true"><i class="chrome-dot" /><i class="chrome-dot" /><i class="chrome-dot" /></span>
            <span class="font-mono text-[0.875rem] text-paper/60">{{ name ? `${name.toLowerCase()} / architecture` : 'architecture' }}</span>
            <span class="ml-auto hidden items-center gap-5 text-[0.8125rem] text-paper/55 sm:flex" aria-hidden="true">
              <span class="flex items-center gap-2"><i class="legend legend--call" />HTTP, WS</span>
              <span class="flex items-center gap-2"><i class="legend legend--event" />Event</span>
            </span>
          </figcaption>

          <div
            ref="root"
            class="diagram canvas relative p-5 sm:p-8 md:p-10"
            :class="{ 'is-visible': visible }"
          >
            <svg
              v-if="wires.length"
              class="pointer-events-none absolute inset-0 size-full overflow-visible"
              :viewBox="`0 0 ${size.w} ${size.h}`"
              aria-hidden="true"
            >
              <defs>
                <marker id="diagram-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                  <path d="M0 0 L8 4 L0 8 Z" fill="rgb(255 255 255 / 0.6)" />
                </marker>
              </defs>
              <path
                v-for="(wire, i) in wires"
                :key="i"
                :d="wire.d"
                class="wire"
                :class="{ 'wire--event': wire.event }"
                :style="{ '--i': i }"
                fill="none"
                marker-end="url(#diagram-arrow)"
              />
            </svg>

            <ol class="relative grid gap-6 md:grid-flow-col md:auto-cols-fr md:items-center md:gap-12">
              <li v-for="(column, c) in columns" :key="c" class="col grid gap-3.5" :style="{ '--c': c }">
                <span v-if="c > 0" class="col-arrow mx-auto md:hidden" aria-hidden="true">
                  <UIcon name="i-lucide-arrow-down" class="size-5 text-paper/40" />
                </span>
                <div
                  v-for="node in column"
                  :key="node.id"
                  :data-node="node.id"
                  class="node flex items-start gap-3 rounded-[0.7rem] px-3.5 py-3"
                >
                  <span class="node-icon grid size-9 flex-none place-items-center rounded-[0.55rem]" :style="{ '--tone': iconOf(node.label).color }" aria-hidden="true">
                    <UIcon :name="iconOf(node.label).icon" class="size-[1.125rem]" />
                  </span>
                  <span class="min-w-0">
                    <span class="block text-[0.9375rem] leading-tight font-semibold">{{ node.label }}</span>
                    <span v-if="node.note" class="mt-1 block text-[0.8125rem] leading-snug text-paper/55">{{ l(node.note) }}</span>
                    <span v-for="hop in incoming.get(node.id)" :key="hop" class="hop mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[0.75rem]">
                      {{ hop }}
                    </span>
                  </span>
                </div>
              </li>
            </ol>
          </div>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.chrome-dot {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.18);
}

.legend {
  width: 1.5rem;
  border-top: 1.5px solid rgb(255 255 255 / 0.55);
}

.legend--event {
  border-top: 1.5px dashed var(--color-cyan);
}

/* A faint dot grid, like a diagramming tool's canvas. */
.canvas {
  background-image: radial-gradient(circle, rgb(255 255 255 / 0.09) 1px, transparent 1.2px);
  background-size: 22px 22px;
}

.node {
  background: #16171b;
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.1),
    0 14px 30px -18px rgb(0 0 0 / 0.9);
}

.node-icon {
  background: color-mix(in oklab, var(--tone) 16%, transparent);
  color: var(--tone);
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--tone) 30%, transparent);
}

.hop {
  background: rgb(22 198 244 / 0.12);
  color: #7fdcf8;
  box-shadow: inset 0 0 0 1px rgb(22 198 244 / 0.3);
}

.wire {
  stroke: rgb(255 255 255 / 0.45);
  stroke-width: 1.4;
  opacity: 0;
  transition: opacity 600ms ease;
  transition-delay: calc(500ms + var(--i) * 70ms);
}

.wire--event {
  stroke: var(--color-cyan);
  stroke-dasharray: 5 5;
}

.node {
  opacity: 0;
  transform: translate3d(0, 0.6rem, 0);
  transition:
    opacity 500ms var(--ease-out-quart),
    transform 700ms var(--ease-out-expo);
  transition-delay: calc(var(--c) * 110ms);
}

.diagram.is-visible .node,
.diagram.is-visible .wire {
  opacity: 1;
}

.diagram.is-visible .node {
  transform: none;
}

html:not(.js) .node {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .node,
  .wire {
    opacity: 1;
    transition: none;
  }

  .node {
    transform: none;
  }
}
</style>
