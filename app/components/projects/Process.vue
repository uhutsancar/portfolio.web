<script setup lang="ts">
/*
 * How a product gets built, as a quiet reading list on white: a title in
 * the spectrum gradient, then each step as a short heading and paragraph,
 * arriving with the scroll.
 */
defineProps<{
  title: string
  steps: { title: string, text: string }[]
}>()
</script>

<template>
  <section class="surface-light pb-24 sm:pb-28" aria-labelledby="process-title">
    <div class="site-container">
      <div class="mx-auto max-w-176">
        <h2 id="process-title" class="reveal text-[clamp(1.125rem,1.7vw,1.375rem)] font-bold tracking-[-0.01em]">
          <span class="spectrum-text">{{ title }}</span>
        </h2>

        <ol class="mt-8 grid gap-7">
          <li v-for="step in steps" :key="step.title" class="reveal">
            <h3 class="text-[1.0625rem] font-semibold">
              {{ step.title }}
            </h3>
            <p class="mt-2 text-[0.9375rem] leading-relaxed text-ink/70 sm:text-[0.9375rem]">
              {{ step.text }}
            </p>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
