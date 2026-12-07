<script setup lang="ts">
const page = await useLocaleContent('discover')
const { t } = useI18n()
const localePath = useLocalePath()

useSeoMeta({
  title: () => page.value.seo.title,
  description: () => page.value.seo.description,
  ogTitle: () => page.value.seo.title,
  ogDescription: () => page.value.seo.description,
})
</script>

<template>
  <div class="bg-ink">
    <DiscoverStory
      :eyebrow="t('nav.discover')"
      :title="page.title"
      :start="page.start"
      :word="page.develop.word"
      :text="page.develop.text"
    />

    <DiscoverCraft
      :lead="page.craft.lead"
      :text="page.craft.text"
      :partner="page.partner"
    />

    <DiscoverSpotlight :text="page.spotlight" :care="page.care" />

    <DiscoverSequence :lead="page.sequenceLead" :items="page.sequence" />

    <section class="site-container flex flex-col items-center pt-10 pb-32 text-center sm:pb-40" aria-labelledby="discover-closing">
      <h2 id="discover-closing" class="reveal-blur text-[clamp(1.125rem,1.8vw,1.375rem)] font-semibold tracking-[-0.01em] text-balance">
        {{ page.closing.title }}
      </h2>
      <CircleButton class="reveal mt-8" :label="page.closing.cta.label" :to="localePath(page.closing.cta.to)" />
    </section>

    <QuickContact :tagline="page.contact.tagline" />
  </div>
</template>
