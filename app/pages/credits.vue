<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => t('credits.seoTitle'),
  description: () => t('credits.seoDescription'),
  ogTitle: () => t('credits.seoTitle'),
  ogDescription: () => t('credits.seoDescription'),
})
</script>

<template>
  <div class="surface-light pb-24 sm:pb-32">
    <header class="site-container mx-auto max-w-3xl pt-16 pb-12 text-center sm:pt-24">
      <h1 class="text-[clamp(1.875rem,2.8vw,2.5rem)] leading-none font-semibold tracking-[-0.035em]">
        {{ t('credits.title') }}
      </h1>
      <p class="mx-auto mt-6 max-w-2xl text-[1.125rem] leading-relaxed text-slate">
        {{ t('credits.description') }}
      </p>
    </header>

    <ul class="site-container mx-auto grid max-w-[72rem] gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="credit in PHOTO_CREDITS" :key="credit.image" class="credit overflow-hidden rounded-[1.1rem] bg-paper">
        <NuxtImg :src="credit.image" alt="" width="480" height="300" sizes="sm:100vw md:50vw lg:380px" loading="lazy" class="aspect-[16/10] w-full object-cover" />
        <div class="p-6">
          <p class="text-[1.0625rem] leading-snug font-semibold">
            {{ credit.title }}
          </p>
          <dl class="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[0.9375rem]">
            <dt class="text-slate">
              {{ t('credits.author') }}
            </dt>
            <dd>{{ credit.author }}</dd>
            <dt class="text-slate">
              {{ t('credits.license') }}
            </dt>
            <dd>{{ credit.license }}</dd>
            <dt class="text-slate">
              {{ t('credits.source') }}
            </dt>
            <dd>
              <a :href="credit.source" target="_blank" rel="noopener" class="font-medium text-link underline underline-offset-4">Wikimedia Commons</a>
            </dd>
          </dl>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.credit {
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
}
</style>
