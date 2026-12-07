<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()
const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: () => notFound.value ? '404' : String(props.error.statusCode),
  robots: 'noindex',
})

function home() {
  clearError({ redirect: localePath('/') })
}
</script>

<template>
  <NuxtLayout>
    <section class="grid min-h-[78vh] place-items-center bg-ink px-5 py-24 text-center text-paper">
      <div class="max-w-2xl">
        <p class="spectrum-text text-[clamp(5rem,14vw,10rem)] leading-none font-bold tracking-[-0.05em]">
          {{ error.statusCode }}
        </p>
        <h1 class="mt-6 text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight font-bold tracking-[-0.03em] text-balance">
          {{ notFound ? t('error.notFound') : t('error.generic') }}
        </h1>
        <p class="mt-4 text-[1.125rem] leading-relaxed text-paper/70">
          {{ notFound ? t('error.notFoundText') : t('error.genericText') }}
        </p>
        <div class="mt-10 flex justify-center">
          <CircleButton :label="t('error.home')" @click="home" />
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>
