<script setup lang="ts">
/*
 * "Take a look at what I can do" followed by one line at a time on a held
 * black stage, every line at the same large size, each blurring in as the
 * one before blurs away. Without script or motion it is a plain list.
 */
const props = defineProps<{
  lead: string
  items: { title: string }[]
}>()

const track = useTemplateRef<HTMLElement>('track')
const active = shallowRef(0)

useScrollProgress(track, {
  mode: 'sticky',
  onProgress: (p) => {
    active.value = Math.min(props.items.length - 1, Math.floor(p * props.items.length))
  },
})
</script>

<template>
  <section class="seq bg-ink" aria-labelledby="seq-title">
    <h2 id="seq-title" class="reveal-blur site-container pt-[22svh] pb-[8svh] text-center text-[clamp(1.125rem,1.8vw,1.375rem)] font-semibold tracking-[-0.01em]">
      {{ lead }}
    </h2>

    <div ref="track" class="seq-track relative" :style="{ '--n': items.length }">
      <div class="seq-stage sticky top-(--chrome-h) grid h-[calc(100svh-var(--chrome-h))] place-items-center px-5">
        <ul class="seq-list grid place-items-center text-center">
          <li
            v-for="(item, i) in items"
            :key="item.title"
            class="seq-item"
            :class="{ 'is-active': i === active, 'is-past': i < active }"
          >
            <p class="seq-big">
              {{ item.title }}
            </p>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.seq-track {
  height: calc(var(--n) * 55svh + 45svh);
}

.seq-item {
  grid-area: 1 / 1;
  opacity: 0;
  filter: blur(10px);
  transform: translate3d(0, 1.25rem, 0);
  transition:
    opacity 520ms var(--ease-out-quart),
    filter 620ms var(--ease-out-quart),
    transform 720ms var(--ease-out-expo);
}

.seq-item.is-past {
  transform: translate3d(0, -1.25rem, 0);
}

.seq-item.is-active {
  opacity: 1;
  filter: blur(0);
  transform: none;
}

.seq-list {
  width: min(100%, 72rem);
}

.seq-big {
  font-size: clamp(2rem, 4.2vw, 4rem);
  line-height: 1.05;
  font-weight: 700;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

@media (prefers-reduced-motion: reduce) {
  .seq-track {
    height: auto;
  }

  .seq-stage {
    position: static;
    height: auto;
    padding-block: 2rem 6rem;
  }

  .seq-list {
    gap: 2.5rem;
  }

  .seq-item {
    grid-area: auto;
    opacity: 1;
    filter: none;
    transform: none;
  }
}

html:not(.js) .seq-track {
  height: auto;
}

html:not(.js) .seq-stage {
  position: static;
  height: auto;
  padding-block: 2rem 6rem;
}

html:not(.js) .seq-list {
  gap: 2.5rem;
}

html:not(.js) .seq-item {
  grid-area: auto;
  opacity: 1;
  filter: none;
  transform: none;
}
</style>
