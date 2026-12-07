import type { MaybeRefOrGetter } from 'vue'

/**
 * Writes how far an element has travelled through the viewport into the
 * `--p` custom property (0 → 1), so CSS can drive transforms, opacity and
 * blur from it. One shared listener and one rAF per frame serve every
 * tracked element; elements off screen are skipped.
 *
 * - `through`: 0 when the element's top meets the viewport bottom,
 *   1 when its bottom leaves the viewport top.
 * - `sticky`: for a tall wrapper holding a sticky stage — 0 when the
 *   wrapper's top reaches the viewport top, 1 when its bottom does.
 * - `enter`: 0 when the top meets the viewport bottom, 1 when the top
 *   reaches the viewport middle. Good for one-off "arrive" effects.
 */
type Mode = 'through' | 'sticky' | 'enter'

interface Tracked {
  el: HTMLElement
  mode: Mode
  visible: boolean
  last: number
  onProgress?: (p: number) => void
}

const tracked = new Set<Tracked>()
let frame = 0
let observer: IntersectionObserver | null = null
let listening = false

function measure(item: Tracked, vh: number) {
  const rect = item.el.getBoundingClientRect()
  let p = 0

  if (item.mode === 'sticky') {
    const span = rect.height - vh
    p = span > 0 ? -rect.top / span : rect.top <= 0 ? 1 : 0
  }
  else if (item.mode === 'enter') {
    p = (vh - rect.top) / (vh * 0.5)
  }
  else {
    p = (vh - rect.top) / (rect.height + vh)
  }

  p = Math.min(1, Math.max(0, p))

  if (Math.abs(p - item.last) > 0.0005) {
    item.last = p
    item.el.style.setProperty('--p', p.toFixed(4))
    item.onProgress?.(p)
  }
}

function tick() {
  frame = 0
  const vh = window.innerHeight

  for (const item of tracked) {
    if (item.visible)
      measure(item, vh)
  }
}

function schedule() {
  if (!frame)
    frame = requestAnimationFrame(tick)
}

function ensureListening() {
  if (listening)
    return

  listening = true
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })

  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      for (const item of tracked) {
        if (item.el === entry.target) {
          item.visible = entry.isIntersecting
          if (entry.isIntersecting)
            measure(item, window.innerHeight)
        }
      }
    }
  }, { rootMargin: '25% 0px 25% 0px' })
}

function stopListening() {
  if (!listening || tracked.size)
    return

  listening = false
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  observer?.disconnect()
  observer = null
}

export function prefersReducedMotion() {
  return import.meta.client
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useScrollProgress(
  target: MaybeRefOrGetter<HTMLElement | null | undefined>,
  options: { mode?: Mode, onProgress?: (p: number) => void } = {},
) {
  const progress = shallowRef(0)
  let item: Tracked | null = null

  onMounted(() => {
    const el = toValue(target)

    if (!el)
      return

    // Reduced motion: hold every scroll-linked state at its resting end.
    if (prefersReducedMotion()) {
      el.style.setProperty('--p', '1')
      progress.value = 1
      options.onProgress?.(1)
      return
    }

    item = {
      el,
      mode: options.mode ?? 'through',
      visible: true,
      last: -1,
      onProgress: (p) => {
        progress.value = p
        options.onProgress?.(p)
      },
    }

    tracked.add(item)
    ensureListening()
    observer!.observe(el)
    measure(item, window.innerHeight)
  })

  onBeforeUnmount(() => {
    if (!item)
      return

    observer?.unobserve(item.el)
    tracked.delete(item)
    stopListening()
  })

  return progress
}
