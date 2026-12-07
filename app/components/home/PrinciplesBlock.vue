<script setup lang="ts">
defineProps<{
  items: { title: string, text: string, link?: { label: string, to: string } }[]
}>()

const localePath = useLocalePath()
</script>

<template>
  <section class="surface-light pt-14 pb-24 sm:pt-16 sm:pb-28">
    <div class="site-container mx-auto max-w-[52rem] space-y-12">
      <article v-for="item in items" :key="item.title" class="reveal text-center">
        <h2 class="text-[1.1875rem] font-semibold">
          {{ item.title }}
        </h2>
        <p class="mx-auto mt-3 max-w-[44rem] text-[0.9375rem] leading-relaxed text-ink/75">
          {{ item.text }}
        </p>
        <NuxtLink
          v-if="item.link"
          :to="localePath(item.link.to)"
          class="text-link mt-2 inline-flex min-h-8 items-center text-[0.8125rem]"
        >
          {{ item.link.label }}
        </NuxtLink>
      </article>
    </div>
  </section>
</template>
