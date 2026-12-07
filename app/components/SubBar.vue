<script setup lang="ts">
/*
 * The gray bar that replaces the icon row once a solution or a project is
 * open, as in the reference: a way back on the left, a short note on the
 * right. It stays under the header while the page scrolls.
 */
defineProps<{
  to: string
  back: string
  note: string
}>()
</script>

<template>
  <div class="sub-bar sticky top-(--chrome-h) z-30 bg-[#3b3b3e] text-paper/90 shadow-[0_8px_18px_-10px_rgb(0_0_0/0.6)]">
    <div class="site-container flex min-h-10 items-center justify-between gap-4 text-[0.875rem]">
      <NuxtLink :to="to" class="back -ml-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 font-medium text-paper">
        <UIcon name="i-lucide-chevron-left" class="back-icon size-4" />
        {{ back }}
      </NuxtLink>
      <p class="hidden truncate text-paper/80 sm:block">
        {{ note }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.back-icon {
  transition: transform 300ms var(--ease-out-quart);
}

.back:hover .back-icon,
.back:focus-visible .back-icon {
  transform: translate3d(-3px, 0, 0);
}
</style>
