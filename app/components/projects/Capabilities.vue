<script setup lang="ts">
defineProps<{
  title: string
  items: { title: string, text: string }[]
}>()
</script>

<template>
  <section class="surface-light py-20 sm:py-24" aria-labelledby="capabilities-title">
    <div class="site-container">
      <div class="mx-auto max-w-176">
        <h2 id="capabilities-title" class="reveal text-[clamp(1.125rem,1.7vw,1.375rem)] font-semibold tracking-[-0.01em]">
          {{ title }}
        </h2>
        <ul class="mt-8 grid gap-6">
          <li v-for="item in items" :key="item.title" class="reveal">
            <h3 class="text-[1.0625rem] font-semibold">
              {{ item.title }}
            </h3>
            <p class="mt-1.5 text-[0.9375rem] leading-relaxed text-ink/70 sm:text-[0.9375rem]">
              {{ item.text }}
            </p>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
