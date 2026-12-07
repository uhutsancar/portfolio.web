<script setup lang="ts">
withDefaults(defineProps<{
  /** `code` shows "EN"/"TR"; `name` shows "English"/"Türkçe". */
  display?: 'code' | 'name'
}>(), {
  display: 'code',
})

const { t } = useI18n()
const { other, switchTo, pathFor } = useLanguage()

function onClick(event: MouseEvent) {
  // Let modified clicks open the other language in a new tab as usual.
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
    return

  event.preventDefault()
  switchTo(other.value)
}
</script>

<template>
  <a
    :href="pathFor(other)"
    :hreflang="other"
    :lang="other"
    class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-[0.9375rem] text-paper/70 transition-colors duration-200 hover:text-paper"
    @click="onClick"
  >
    <UIcon name="i-lucide-globe" class="size-4" />
    <span aria-hidden="true">{{ display === 'code' ? other.toUpperCase() : t('lang.switchTo') }}</span>
    <span class="sr-only">{{ t('lang.switchAria') }}</span>
  </a>
</template>
