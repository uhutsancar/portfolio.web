<script setup lang="ts">
/*
 * Cycles through words with a blur crossfade: the current word melts away
 * while the next one comes into focus in the same spot. Pauses off screen
 * and shows the whole phrase when motion is reduced.
 */
const props = withDefaults(defineProps<{
  words: string[]
  /** Full phrase for screen readers and reduced motion. */
  phrase: string
  interval?: number
}>(), {
  interval: 1500,
})

const root = useTemplateRef<HTMLElement>('root')
const index = shallowRef(0)
const reduced = shallowRef(false)
const inView = useInView(root, { rootMargin: '0px' })
let timer: ReturnType<typeof setInterval> | undefined

function stop() {
  clearInterval(timer)
  timer = undefined
}

function start() {
  stop()
  if (reduced.value || props.words.length < 2)
    return

  timer = setInterval(() => {
    index.value = (index.value + 1) % props.words.length
  }, props.interval)
}

onMounted(() => {
  reduced.value = prefersReducedMotion()
})

watch(inView, value => value ? start() : stop())
onBeforeUnmount(stop)
</script>

<template>
  <span ref="root" class="rotating relative inline-grid align-baseline">
    <span class="sr-only">{{ phrase }}</span>

    <template v-if="!reduced">
      <span
        v-for="(word, i) in words"
        :key="`${word}-${i}`"
        class="rotating-word col-start-1 row-start-1 whitespace-nowrap"
        :class="i === index ? 'is-current' : ''"
        aria-hidden="true"
      >{{ word }}</span>
    </template>

    <span v-else aria-hidden="true">{{ phrase }}</span>
  </span>
</template>

<style scoped>
.rotating-word {
  opacity: 0;
  filter: blur(10px);
  transform: scale(0.94);
  transition:
    opacity 380ms ease-in,
    filter 380ms ease-in,
    transform 380ms ease-in;
}

.rotating-word.is-current {
  opacity: 1;
  filter: blur(0);
  transform: none;
  transition:
    opacity 520ms var(--ease-out-quart) 160ms,
    filter 620ms var(--ease-out-quart) 160ms,
    transform 620ms var(--ease-out-expo) 160ms;
}
</style>
