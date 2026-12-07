<script setup lang="ts">
defineProps<{
  items: { icon: string, label: string }[]
  cta: { label: string, to: string }
}>()

const localePath = useLocalePath()
</script>

<template>
  <section class="bg-ink pb-28 sm:pb-36">
    <ul class="site-container mx-auto grid max-w-3xl grid-cols-2 gap-x-6 gap-y-14 sm:gap-y-16">
      <li
        v-for="(item, i) in items"
        :key="item.label"
        class="reveal-blur flex flex-col items-center text-center"
        :style="{ animationRangeStart: `entry ${5 + (i % 2) * 12}%` }"
      >
        <UIcon :name="item.icon" class="feature-icon size-12 text-paper sm:size-14" />
        <p class="mt-4 max-w-[15rem] text-[0.8125rem] leading-relaxed text-paper/85 sm:text-[0.9375rem]">
          {{ item.label }}
        </p>
      </li>
    </ul>

    <div class="reveal mt-16 flex justify-center">
      <CircleButton :label="cta.label" :to="localePath(cta.to)" />
    </div>
  </section>
</template>

<style scoped>
.feature-icon :deep(path),
.feature-icon :deep(line),
.feature-icon :deep(circle),
.feature-icon :deep(rect),
.feature-icon :deep(polyline) {
  stroke-width: 1.35;
}
</style>
