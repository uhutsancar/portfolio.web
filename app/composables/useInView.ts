import type { MaybeRefOrGetter } from 'vue'

/** True while the element is on screen (or once, with `once`). */
export function useInView(
  target: MaybeRefOrGetter<HTMLElement | null | undefined>,
  options: { once?: boolean, rootMargin?: string, threshold?: number } = {},
) {
  const inView = shallowRef(false)
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    const el = toValue(target)

    if (!el)
      return

    observer = new IntersectionObserver(([entry]) => {
      inView.value = !!entry?.isIntersecting

      if (inView.value && options.once) {
        observer?.disconnect()
        observer = null
      }
    }, {
      rootMargin: options.rootMargin ?? '0px',
      threshold: options.threshold ?? 0,
    })

    observer.observe(el)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return inView
}
