<script setup lang="ts">
withDefaults(defineProps<{
  /** Visual size of the mark; the wordmark scales with it. */
  size?: 'sm' | 'md'
  /** Render only the signature, without the wordmark. */
  markOnly?: boolean
}>(), {
  size: 'md',
  markOnly: false,
})

const { t } = useI18n()
const localePath = useLocalePath()
const gradientId = `logo-spectrum-${useId()}`
</script>

<template>
  <NuxtLink
    :to="localePath('/')"
    class="logo group/logo relative inline-flex items-center gap-2 text-paper"
    :class="size === 'sm' ? 'logo--sm' : ''"
  >
    <!-- The name comes from this text rather than aria-label, so it never
         differs from what is on screen (the wordmark itself is hidden). -->
    <span class="sr-only">{{ t('nav.logo') }}</span>
    <span class="logo-mark relative block">
      <SignatureMark class="block h-full w-auto" />
      <!-- A spectrum copy wipes across the mark on hover. -->
      <SignatureMark
        class="logo-spectrum absolute inset-0 block h-full w-auto"
        :fill="`url(#${gradientId})`"
      >
        <template #defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#ff1688" />
            <stop offset="0.45" stop-color="#2f6bff" />
            <stop offset="0.7" stop-color="#16c6f4" />
            <stop offset="1" stop-color="#8cf21a" />
          </linearGradient>
        </template>
      </SignatureMark>
    </span>

    <span
      v-if="!markOnly"
      aria-hidden="true"
      class="logo-word font-extralight leading-none tracking-[-0.03em] text-paper/90"
    >uhut<span class="text-paper/50">sancar</span></span>
  </NuxtLink>
</template>

<style scoped>
.logo-mark {
  height: 1.75rem;
}

.logo-word {
  font-size: 1.3125rem;
  transform: translateY(0.06em);
}

.logo--sm .logo-mark {
  height: 1.375rem;
}

.logo--sm .logo-word {
  font-size: 1.0625rem;
}

.logo-spectrum {
  clip-path: inset(0 100% 0 0);
  transition: clip-path 520ms var(--ease-out-expo);
}

@media (hover: hover) {
  .logo:hover .logo-spectrum {
    clip-path: inset(0 0 0 0);
  }
}
</style>
