<script setup lang="ts">
/*
 * The black band between the white reading sections: a large two-line
 * statement on the left, the pitch on the right, a small note underneath.
 */
defineProps<{
  title: string
  text: string
  note: string
}>()
</script>

<template>
  <section class="bg-ink py-16 text-paper sm:py-20" aria-labelledby="band-title">
    <div class="site-container">
      <div class="mx-auto grid max-w-200 items-center gap-8 md:grid-cols-[1fr_1.1fr] md:gap-12">
        <h2 id="band-title" class="reveal-blur text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance">
          {{ title }}
        </h2>
        <p class="reveal text-[clamp(1rem,1.6vw,1.25rem)] leading-snug font-semibold text-pretty">
          {{ text }}
        </p>
      </div>
      <p class="reveal mx-auto mt-10 max-w-200 text-center text-[0.8125rem] text-paper/70">
        {{ note }}
      </p>
    </div>
  </section>
</template>
