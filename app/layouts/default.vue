<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-ink text-paper">
    <a
      href="#main"
      class="
        fixed top-2 left-2 z-[70] -translate-y-24 rounded-full bg-paper px-4 py-2.5
        text-sm font-medium text-ink transition-transform duration-200
        focus-visible:translate-y-0
      "
    >
      {{ t('nav.skip') }}
    </a>

    <AppHeader />

    <main
      id="main"
      class="flex-1 pt-(--chrome-h)"
    >
      <slot />
    </main>

    <AppFooter class="defer-render" />
  </div>
</template>
