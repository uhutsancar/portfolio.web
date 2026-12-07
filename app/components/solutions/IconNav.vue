<script setup lang="ts">
import { SIGNATURE_PATH, SIGNATURE_VIEWBOX } from '~/utils/signature'

/*
 * The white icon bar at the top of the solutions page, after the
 * reference: every solution is a line drawing standing in front of a thin
 * hexagon, some of them turned at an angle, with its name centred under it.
 * Where the reference put its diamond inside a screen, these put the
 * uhutsancar signature. Under the bar, the black notice strip.
 */
export interface SolutionNavItem {
  key: string
  to: string
  label: string
}

defineProps<{
  items: SolutionNavItem[]
  label: string
  notice: string
}>()

// A pointy-top hexagon around (60, 50). The reference draws each one twice,
// the second a little smaller and turned, like the facets of a cut stone.
function hexagon(r: number, rotate = 0) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90 + rotate) * Math.PI) / 180
    return `${(60 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')
}

// A gear: `teeth` square teeth on a ring of radius r.
function gear(cx: number, cy: number, r: number, teeth: number) {
  const inner = r * 0.78
  const points: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2
    const w = (Math.PI / teeth) * 0.52
    for (const [angle, radius] of [[a - w * 1.3, inner], [a - w, r], [a + w, r], [a + w * 1.3, inner]] as const)
      points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`)
  }
  return `M${points.join(' L')} Z`
}

const HEX = [hexagon(45), hexagon(42.5, 6)]
const HEX_FLAT = [hexagon(45, 30), hexagon(42.5, 36)]
const GEARS = [
  { d: gear(46, 58, 19, 9), cx: 46, cy: 58, r: 19 },
  { d: gear(73, 36, 14, 8), cx: 73, cy: 36, r: 14 },
  { d: gear(76, 68, 10.5, 7), cx: 76, cy: 68, r: 10.5 },
]
</script>

<template>
  <div>
    <nav class="surface-light" :aria-label="label">
      <ul class="icon-row site-container flex snap-x snap-mandatory justify-start overflow-x-auto pt-3 pb-2 md:grid md:grid-cols-5 md:overflow-visible md:pt-4">
        <li v-for="item in items" :key="item.key" class="snap-start md:flex md:justify-center">
          <NuxtLink
            :to="item.to"
            class="icon-link group flex w-[8.5rem] flex-col items-center gap-1.5 rounded-lg px-1 pb-1.5 text-center md:w-[11rem]"
          >
            <svg class="icon h-[4.5rem] w-auto md:h-[5.25rem] lg:h-[5.75rem]" viewBox="0 0 120 100" aria-hidden="true" focusable="false">
              <!-- Web: a browser window wider than the stone behind it, the
                   signature on its page. -->
              <g v-if="item.key === 'web'">
                <polygon v-for="(h, i) in HEX" :key="i" class="hex" :points="h" />
                <rect class="solid" x="16" y="23" width="88" height="56" rx="6" />
                <path class="bold" d="M16 35 H104" />
                <circle v-for="x in [24, 30, 36]" :key="x" class="ink" :cx="x" cy="29" r="1.9" />
                <svg x="38" y="40" width="44" height="34" :viewBox="SIGNATURE_VIEWBOX"><path class="ink" fill-rule="evenodd" :d="SIGNATURE_PATH" /></svg>
              </g>

              <!-- Mobile: a phone leaning across a turned stone. -->
              <g v-else-if="item.key === 'mobile'">
                <polygon v-for="(h, i) in HEX_FLAT" :key="i" class="hex" :points="h" />
                <g transform="rotate(30 60 50)">
                  <rect class="solid" x="42" y="15" width="36" height="70" rx="8" />
                  <rect class="bold" x="46.5" y="23" width="27" height="54" rx="3" />
                  <path class="bold" d="M55 19 H65" />
                  <svg x="49" y="40" width="22" height="20" :viewBox="SIGNATURE_VIEWBOX"><path class="ink" fill-rule="evenodd" :d="SIGNATURE_PATH" /></svg>
                </g>
              </g>

              <!-- Backend: three solid gears meshing inside the stone. -->
              <g v-else-if="item.key === 'backend'">
                <polygon v-for="(h, i) in HEX" :key="i" class="hex" :points="h" />
                <g v-for="g in GEARS" :key="g.cx">
                  <path class="ink" :d="g.d" />
                  <circle class="paper" :cx="g.cx" :cy="g.cy" :r="g.r * 0.5" />
                  <circle class="ink" :cx="g.cx" :cy="g.cy" :r="g.r * 0.26" />
                </g>
              </g>

              <!-- Architecture: a stepped tower whose spire leaves the stone. -->
              <g v-else-if="item.key === 'architecture'">
                <polygon v-for="(h, i) in HEX" :key="i" class="hex" :points="h" />
                <path class="fine" d="M60 0 V16" />
                <path class="tower" d="M57.5 16 H62.5 V22 H65 V30 H68 V42 H72 V56 H76 V96 H44 V56 H48 V42 H52 V30 H55 V22 H57.5 Z" />
                <path class="shade" d="M60 22 H65 V30 H68 V42 H72 V56 H76 V96 H60 Z" />
                <path class="fine" d="M55 30 H65 M52 42 H68 M48 56 H72 M57.5 22 H62.5 M60 22 V96 M56 33 V40 M64 33 V40 M51 45 V54 M55.5 45 V54 M64.5 45 V54 M69 45 V54 M47 59 V93 M51.5 59 V93 M55.5 59 V93 M64.5 59 V93 M68.5 59 V93 M73 59 V93" />
                <path class="tower-line" d="M57.5 16 H62.5 V22 H65 V30 H68 V42 H72 V56 H76 V96 H44 V56 H48 V42 H52 V30 H55 V22 H57.5 Z" />
              </g>

              <!-- Cloud and DevOps: a monitor in front of the stone, a cloud
                   resting on its corner. -->
              <g v-else-if="item.key === 'devops'">
                <polygon v-for="(h, i) in HEX" :key="i" class="hex" :points="h" />
                <path class="ink" d="M52 80 L49.5 91 H70.5 L68 80 Z" />
                <path class="bold" d="M43 92 H77" />
                <rect class="solid" x="20" y="26" width="80" height="56" rx="3.5" />
                <rect class="ink" x="20" y="72" width="80" height="10" rx="1.5" />
                <svg x="43" y="37" width="34" height="28" :viewBox="SIGNATURE_VIEWBOX"><path class="ink" fill-rule="evenodd" :d="SIGNATURE_PATH" /></svg>
                <path class="solid" d="M83.5 30 a6.5 6.5 0 0 1 1 -12.9 a10 10 0 0 1 18.6 -2 a7.5 7.5 0 0 1 2 14.9 Z" />
              </g>
            </svg>
            <span class="text-[0.875rem] leading-tight font-normal text-ink/85 transition-colors group-hover:text-ink lg:text-[0.9375rem]">{{ item.label }}</span>
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <p class="bg-ink px-5 py-2.5 text-center text-[0.875rem] font-medium text-paper sm:text-[0.9375rem]">
      {{ notice }}
    </p>
  </div>
</template>

<style scoped>
.icon-row {
  scrollbar-width: none;
}

.icon-row::-webkit-scrollbar {
  display: none;
}

.icon {
  overflow: visible;
  transition: transform 320ms var(--ease-out-quart);
}

.icon-link:hover .icon,
.icon-link:focus-visible .icon {
  transform: translate3d(0, -3px, 0);
}

.hex {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 0.9;
  stroke-linejoin: round;
}

.solid {
  fill: var(--color-paper);
  stroke: var(--color-ink);
  stroke-width: 3;
  stroke-linejoin: round;
}

.bold {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 2.4;
  stroke-linecap: round;
}

.fine {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 0.9;
  stroke-linecap: round;
}

.tower {
  fill: var(--color-paper);
}

.shade {
  fill: #c8c8cc;
}

.tower-line {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 1.5;
  stroke-linejoin: round;
}

.ink {
  fill: var(--color-ink);
}

.paper {
  fill: var(--color-paper);
}

@media (prefers-reduced-motion: reduce) {
  .icon {
    transition: none;
  }
}
</style>
