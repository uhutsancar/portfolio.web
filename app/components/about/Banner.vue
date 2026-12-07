<script setup lang="ts">
/*
 * The dark photo band in the middle of the about page (the reference's
 * "We Support .ORG!"): Bursa at night under a heavy shade and the slogan,
 * nothing else. The photo drifts a little slower than the page.
 */
defineProps<{
  title: string
  text?: string
}>()

const root = useTemplateRef<HTMLElement>('root')
useScrollProgress(root, { mode: 'through' })
</script>

<template>
  <section ref="root" class="banner relative overflow-hidden bg-ink text-paper" :aria-label="title">
    <NuxtImg
      src="/images/photos/bursa-night.jpg"
      alt=""
      width="1600"
      height="1015"
      sizes="100vw"
      loading="lazy"
      class="banner-photo absolute inset-0 size-full object-cover"
    />
    <div class="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.72),rgb(0_0_0/0.5)_45%,rgb(0_0_0/0.78))]" aria-hidden="true" />

    <div class="relative site-container py-16 text-center sm:py-20">
      <p class="reveal-blur text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance">
        {{ title }}
      </p>
      <p v-if="text" class="reveal mx-auto mt-4 max-w-xl text-[0.9375rem] leading-relaxed text-paper/85 sm:text-[1.0625rem]">
        {{ text }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.banner {
  --p: 0.5;
}

.banner-photo {
  transform: translate3d(0, calc((var(--p) - 0.5) * -14%), 0) scale(1.18);
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .banner-photo {
    transform: scale(1.05);
  }
}
</style>
