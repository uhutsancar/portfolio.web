<script setup lang="ts">
import type { InkRenderer } from '~/utils/ink'
import { createInkRenderer } from '~/utils/ink'

/*
 * Opening sequence, driven by scroll: nothing plays on its own.
 *
 *   at rest  the statement on a black screen and a thin cue to scroll
 *   scroll   ink unfurls behind it in magenta, lime and cyan
 *            → the camera pulls back: the black screen was a laptop's display
 *            → the ink twists into a white-hot core and goes out
 *            → the signature and the slogan light up on the display
 *            → the line under the laptop and its button arrive
 *
 * The stage is pinned while a tall track scrolls past it. The scroll
 * position is eased rather than followed raw, so the camera never jerks, and
 * scrolling back plays the sequence in reverse. Only transform and opacity
 * change per frame; the shader exists only while ink is on screen.
 * Reduced motion and visitors without script get the final frame.
 */

defineProps<{
  statement: string
  intro: string
  cta: { label: string, to: string }
}>()

const { t, tm, rt } = useI18n()
const localePath = useLocalePath()

const root = useTemplateRef<HTMLElement>('root')
const track = useTemplateRef<HTMLElement>('track')
const stage = useTemplateRef<HTMLElement>('stage')
const laptop = useTemplateRef<HTMLElement>('laptop')
const statementEl = useTemplateRef<HTMLElement>('statementEl')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')

type Phase = 'pending' | 'live' | 'static'
const phase = shallowRef<Phase>('pending')
const inkMounted = shallowRef(false)
const lit = shallowRef(false)
const settled = shallowRef(false)

const words = computed(() => (tm('site.sloganWords') as Parameters<typeof rt>[0][]).map(word => rt(word)))

// Moments of the sequence on one clock. The scroll position is mapped onto
// it: the top of the page is `start`, the end of the sequence is `end`.
const T = {
  start: 1.2,
  inkStart: 1.45,
  inkFull: 3.4,
  zoomStart: 3.0,
  zoomEnd: 4.9,
  collapseStart: 3.9,
  collapseEnd: 5.05,
  lightUp: 5.0,
  end: 5.5,
}

// Share of the pinned scroll the sequence takes; the rest brings in the
// text under the laptop before the stage lets go.
const SEQUENCE = 0.78

const BLACK: [number, number, number] = [0, 0, 0]
const NAVY: [number, number, number] = [0.02, 0.028, 0.11]

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3
function easeInOut(x: number) {
  const v = clamp01(x)
  return v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2
}
const span = (time: number, a: number, b: number) => clamp01((time - a) / (b - a))

let renderer: InkRenderer | null = null
let creating = false
let frame = 0
let last = 0
let drift = 0
let target = 0
let shown = 0
let inView = true
let lastY = 0
// Until this moment every scroll is taken as a jump: the page arriving
// (after a navigation the router restores the top a frame after mount).
let snapUntil = 0
let zoom = { scale: 1, tx: 0, ty: 0, ox: 0, oy: 0, width: 0, height: 0 }

const timeAt = (p: number) => T.start + clamp01(p / SEQUENCE) * (T.end - T.start)
const revealAt = (p: number) => clamp01((p - SEQUENCE) / (1 - SEQUENCE - 0.06))

function readProgress() {
  const el = track.value
  if (!el)
    return 0
  const rect = el.getBoundingClientRect()
  const distance = rect.height - window.innerHeight
  return distance > 0 ? clamp01(-rect.top / distance) : 1
}

// Measured against the stage, not the viewport, so the result is the same
// wherever the page happens to be scrolled (the stage only sticks while the
// track is in view) and follows the stage when the language bar opens or
// closes above it.
function measure() {
  const el = laptop.value
  const box = stage.value
  const display = el?.querySelector<HTMLElement>('.laptop-display')

  if (!el || !box || !display)
    return

  const previous = el.style.transform
  el.style.transform = 'none'

  const s = box.getBoundingClientRect()
  const d = display.getBoundingClientRect()
  const l = el.getBoundingClientRect()
  const cx = d.left + d.width / 2
  const cy = d.top + d.height / 2

  zoom = {
    scale: Math.max(s.width / d.width, s.height / d.height) * 1.02,
    tx: s.width / 2 - (cx - s.left),
    ty: s.height / 2 - (cy - s.top),
    ox: cx - l.left,
    oy: cy - l.top,
    width: d.width,
    height: d.height,
  }

  el.style.transformOrigin = `${zoom.ox}px ${zoom.oy}px`
  el.style.transform = previous
  sizeInk()
}

function sizeInk() {
  if (!renderer)
    return
  // Smoke is soft by nature: half resolution at full zoom is plenty.
  const ratio = Math.min(window.devicePixelRatio || 1, 2) * 0.5
  const w = zoom.width * zoom.scale * ratio
  const h = zoom.height * zoom.scale * ratio
  const cap = Math.min(1, Math.sqrt(900_000 / Math.max(1, w * h)))
  renderer.resize(w * cap, h * cap)
}

function mixColor(a: number[], b: number[], k: number): [number, number, number] {
  return [a[0]! + (b[0]! - a[0]!) * k, a[1]! + (b[1]! - a[1]!) * k, a[2]! + (b[2]! - a[2]!) * k]
}

// The shader lives only while ink is visible; a lost context cannot be
// revived, so a fresh canvas is mounted each time it is needed again.
function ensureInk(on: boolean) {
  if (on && !renderer && !creating) {
    creating = true
    inkMounted.value = true
    nextTick(() => {
      creating = false
      if (canvas.value && !renderer) {
        renderer = createInkRenderer(canvas.value)
        sizeInk()
        kick()
      }
    })
  }
  else if (!on && renderer) {
    renderer.destroy()
    renderer = null
    inkMounted.value = false
  }
}

function apply(time: number, reveal: number, progress: number) {
  const z = easeInOut(span(time, T.zoomStart, T.zoomEnd))
  const grow = easeOut(span(time, T.inkStart, T.inkFull))
  const collapse = easeInOut(span(time, T.collapseStart, T.collapseEnd))
  const screen = mixColor(BLACK, NAVY, z)

  if (laptop.value) {
    const scale = zoom.scale ** (1 - z)
    laptop.value.style.transform = `translate3d(${(zoom.tx * (1 - z)).toFixed(2)}px, ${(zoom.ty * (1 - z)).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
    laptop.value.style.setProperty('--screen', `rgb(${screen.map(c => Math.round(c * 255)).join(' ')})`)
  }

  if (statementEl.value) {
    const dim = 1 - grow * 0.6
    statementEl.value.style.opacity = String(dim * (1 - easeOut(span(time, T.zoomStart + 0.2, T.zoomEnd - 0.3))))
  }

  if (canvas.value) {
    canvas.value.style.opacity = String(1 - span(time, T.collapseEnd - 0.15, T.end))
    renderer?.render({ time: time + 4 + drift * 0.3, grow, collapse, background: screen })
  }

  root.value?.style.setProperty('--reveal', reveal.toFixed(4))
  root.value?.style.setProperty('--cue', (1 - clamp01(progress * 14)).toFixed(3))

  lit.value = time >= T.lightUp - 0.001
  settled.value = time >= T.end - 0.001 && reveal > 0.35
}

function loop(now: number) {
  frame = 0
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now

  shown += (target - shown) * (1 - Math.exp(-dt * 7))
  if (Math.abs(target - shown) < 0.0003)
    shown = target

  const time = timeAt(shown)
  const inkOn = time > T.inkStart - 0.05 && time < T.end

  if (inkOn)
    drift += dt

  ensureInk(inkOn)
  apply(time, revealAt(shown), shown)

  // Keep drawing while the scroll is still easing, or while smoke is on
  // screen (it keeps drifting slowly even when the page is still).
  if (shown !== target || (inkOn && inView))
    frame = requestAnimationFrame(loop)
}

function kick() {
  target = readProgress()

  // A jump (the router restoring the top, Home/End, an anchor) puts the
  // camera where the page now is instead of flying it there.
  const y = window.scrollY
  if (performance.now() < snapUntil || Math.abs(y - lastY) > window.innerHeight * 1.2)
    shown = target
  lastY = y

  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }
}

let observer: IntersectionObserver | null = null
let resizer: ResizeObserver | null = null
let unhook: (() => void) | null = null
const nuxtApp = useNuxtApp()

function relayout() {
  measure()
  apply(timeAt(shown), revealAt(shown), shown)
  kick()
}

onMounted(() => {
  if (prefersReducedMotion()) {
    phase.value = 'static'
    lit.value = true
    settled.value = true
    root.value?.style.setProperty('--reveal', '1')
    root.value?.style.setProperty('--cue', '0')
    return
  }

  phase.value = 'live'
  snapUntil = performance.now() + 900
  lastY = window.scrollY
  measure()
  target = shown = readProgress()
  apply(timeAt(shown), revealAt(shown), shown)
  kick()

  window.addEventListener('scroll', kick, { passive: true })

  // The stage changes size with the window and with the language bar.
  resizer = new ResizeObserver(relayout)
  if (stage.value)
    resizer.observe(stage.value)

  unhook = nuxtApp.hook('page:loading:end', () => {
    snapUntil = performance.now() + 900
  })

  observer = new IntersectionObserver(([entry]) => {
    inView = Boolean(entry?.isIntersecting)
    if (inView)
      kick()
  })
  if (root.value)
    observer.observe(root.value)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  renderer?.destroy()
  renderer = null
  observer?.disconnect()
  resizer?.disconnect()
  unhook?.()
  window.removeEventListener('scroll', kick)
})
</script>

<template>
  <section
    ref="root"
    class="hero relative"
    :data-phase="phase"
    :class="{ 'is-lit': lit, 'is-settled': settled }"
  >
    <div ref="track" class="hero-track relative">
      <div ref="stage" class="hero-stage">
        <div ref="laptop" class="hero-laptop relative">
          <LaptopFrame>
            <div class="screen absolute inset-0">
              <span class="screen-stars absolute inset-0" aria-hidden="true" />

              <canvas
                v-if="inkMounted"
                ref="canvas"
                class="absolute inset-0 size-full"
                aria-hidden="true"
              />

              <div class="screen-content absolute inset-0 grid place-content-center justify-items-center text-center">
                <h1 class="screen-title flex items-center">
                  <SignatureMark class="screen-mark" />
                  <span class="screen-word font-extralight tracking-[-0.03em]">uhut<span class="text-paper/55">sancar</span></span>
                  <span class="sr-only">, {{ t('site.role') }}</span>
                </h1>

                <p class="screen-slogan relative font-semibold" aria-hidden="true">
                  <span class="slogan-colour">
                    <span v-for="(word, i) in words" :key="word" class="slogan-word" :class="`slogan-word--${i}`">{{ word }}</span>
                  </span>
                  <span class="slogan-white absolute inset-0">
                    <span v-for="word in words" :key="word" class="slogan-word">{{ word }}</span>
                  </span>
                </p>
              </div>
            </div>
          </LaptopFrame>
        </div>

        <div class="hero-intro relative flex flex-col items-center px-5 text-center">
          <p class="intro-line max-w-[44rem] text-[clamp(1rem,1.25vw,1.1875rem)] leading-relaxed font-medium text-pretty">
            {{ intro }}
          </p>
          <CircleButton class="intro-cta mt-7" :label="cta.label" :to="localePath(cta.to)" />
        </div>

        <!-- The opening line, over the black screen before the camera pulls back. -->
        <div class="hero-statement pointer-events-none absolute inset-0 grid place-items-center px-6" :aria-hidden="lit">
          <p ref="statementEl" class="statement max-w-[52rem] text-center text-[clamp(1.375rem,2.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.02em] text-balance">
            {{ statement }}
          </p>
        </div>

        <div class="hero-cue pointer-events-none absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-3" aria-hidden="true">
          <span class="text-[0.8125rem] font-medium text-paper/60">{{ t('home.scroll') }}</span>
          <span class="cue-line" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  --lid: min(84vw, 520px);
  --reveal: 0;
  --cue: 1;
}

@media (min-width: 768px) {
  .hero {
    --lid: min(54vw, calc((100svh - var(--chrome-h) - 13rem) * 1.62), 860px);
  }
}

/* The track sets how long the stage stays pinned. */
html.js .hero-track {
  height: 300svh;
}

.hero-stage {
  position: sticky;
  top: var(--chrome-h);
  display: flex;
  height: calc(100svh - var(--chrome-h));
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(1.75rem, 4svh, 3rem);
  overflow: clip;
}

.hero-laptop {
  width: var(--lid);
  will-change: transform;
}

/* Before the script takes over, the screen is black and the laptop waits
   off-stage. If it never takes over (a failed bundle), the final frame
   appears on its own after six seconds. */
html.js .hero[data-phase='pending'] .hero-laptop {
  opacity: 0;
  animation: hero-fallback-in 600ms ease 6s forwards;
}

html.js .hero[data-phase='pending'] :is(.screen-stars, .screen-title, .screen-slogan, .slogan-white, .hero-intro > *) {
  animation: hero-fallback-in 600ms ease 6s forwards;
}

html.js .hero[data-phase='pending'] :is(.statement, .hero-cue) {
  animation: hero-fallback-out 300ms ease 6s forwards;
}

@keyframes hero-fallback-in {
  to {
    opacity: 1;
    filter: none;
    transform: none;
  }
}

@keyframes hero-fallback-out {
  to {
    opacity: 0;
  }
}

/* Display ---------------------------------------------------------------- */
.screen {
  background: var(--screen, #05071c);
}

.screen-stars {
  opacity: 0;
  background-image:
    radial-gradient(1px 1px at 12% 22%, rgb(255 255 255 / 0.5), transparent 60%),
    radial-gradient(1px 1px at 76% 14%, rgb(255 255 255 / 0.35), transparent 60%),
    radial-gradient(1px 1px at 33% 71%, rgb(255 255 255 / 0.3), transparent 60%),
    radial-gradient(1.5px 1.5px at 88% 64%, rgb(255 255 255 / 0.4), transparent 60%),
    radial-gradient(1px 1px at 58% 38%, rgb(255 255 255 / 0.25), transparent 60%),
    radial-gradient(1px 1px at 21% 88%, rgb(255 255 255 / 0.3), transparent 60%),
    radial-gradient(1px 1px at 93% 31%, rgb(255 255 255 / 0.25), transparent 60%),
    radial-gradient(1px 1px at 45% 9%, rgb(255 255 255 / 0.3), transparent 60%);
  transition: opacity 1.2s ease;
}

.hero.is-lit .screen-stars,
.hero[data-phase='static'] .screen-stars,
html:not(.js) .screen-stars {
  opacity: 1;
}

.screen-content {
  gap: 4cqh;
  padding-bottom: 6cqh;
}

.screen-title {
  gap: 2.2cqw;
}

.screen-mark {
  height: 17cqh;
  width: auto;
}

.screen-word {
  font-size: 9cqw;
  line-height: 1;
}

.screen-slogan {
  font-size: 2.15cqw;
  letter-spacing: 0.01em;
}

.slogan-word + .slogan-word {
  margin-left: 0.55em;
}

.slogan-word--0,
.slogan-word--1 {
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.slogan-word--0 {
  background-image: linear-gradient(90deg, #ff1688, #c03ae6);
}

.slogan-word--1 {
  background-image: linear-gradient(90deg, #2f6bff, #16c6f4 45%, #8cf21a);
}

.slogan-white {
  color: var(--color-paper);
}

/* Lighting up: signature and wordmark come into focus, the slogan arrives
   in the ink's colours and cools to white. */
.screen-title,
.screen-slogan {
  opacity: 0;
  filter: blur(12px);
  transform: scale(0.96);
  transition:
    opacity 400ms ease,
    filter 500ms ease,
    transform 600ms var(--ease-out-quart);
}

.hero.is-lit .screen-title,
.hero.is-lit .screen-slogan,
html:not(.js) .screen-title,
html:not(.js) .screen-slogan {
  opacity: 1;
  filter: blur(0);
  transform: none;
  transition:
    opacity 700ms var(--ease-out-quart),
    filter 900ms var(--ease-out-quart),
    transform 1100ms var(--ease-out-expo);
}

.hero.is-lit .screen-slogan {
  transition-delay: 220ms;
}

.slogan-white {
  opacity: 0;
  transition: opacity 900ms ease;
}

.hero.is-settled .slogan-white,
html:not(.js) .slogan-white {
  opacity: 1;
}

/* Text under the laptop: tied to the last stretch of the pinned scroll. */
.hero-intro > * {
  opacity: var(--reveal);
  transform: translate3d(0, calc((1 - var(--reveal)) * 1.25rem), 0);
}

/* Statement and scroll cue --------------------------------------------- */
.statement {
  animation: statement-in 1100ms var(--ease-out-quart) 150ms both;
}

@keyframes statement-in {
  from {
    opacity: 0;
    filter: blur(14px);
  }
}

.hero.is-lit .hero-statement,
.hero[data-phase='static'] .hero-statement,
html:not(.js) .hero-statement {
  visibility: hidden;
}

.hero-cue {
  opacity: var(--cue);
}

/* A short wire with a drop of light running down it. */
.cue-line {
  position: relative;
  width: 1px;
  height: 3.25rem;
  overflow: hidden;
  background: rgb(255 255 255 / 0.18);
}

.cue-line::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent, #fff 60%, transparent);
  transform: translate3d(0, -100%, 0);
  animation: cue-drop 1.9s var(--ease-in-out-quint) 1.2s infinite;
}

@keyframes cue-drop {
  to {
    transform: translate3d(0, 100%, 0);
  }
}

/* No script, or reduced motion: the final frame as plain content. ------- */
html:not(.js) .hero-track,
.hero[data-phase='static'] .hero-track {
  height: auto;
}

html:not(.js) .hero-stage,
.hero[data-phase='static'] .hero-stage {
  position: static;
  height: auto;
  min-height: calc(100svh - var(--chrome-h));
  padding-block: 3rem 5rem;
}

html:not(.js) .hero-cue,
.hero[data-phase='static'] .hero-cue {
  display: none;
}

html:not(.js) .hero {
  --reveal: 1;
}

@media (prefers-reduced-motion: reduce) {
  .statement,
  html.js .hero[data-phase='pending'] .statement {
    animation: none;
  }

  .cue-line::after {
    animation: none;
  }
}
</style>
