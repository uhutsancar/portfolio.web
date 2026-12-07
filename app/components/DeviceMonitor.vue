<script setup lang="ts">
/*
 * A desktop display drawn in CSS: a thin black bezel, a 16:10 screen that
 * is a size container (so screens inside lay out in cqw/cqh), a neck and a
 * foot. Matches LaptopFrame's materials.
 */
defineProps<{
  label?: string
}>()
</script>

<template>
  <div class="monitor" :role="label ? 'img' : undefined" :aria-label="label">
    <div class="monitor-body">
      <div class="monitor-screen">
        <slot />
      </div>
    </div>
    <div class="monitor-neck" aria-hidden="true" />
    <div class="monitor-foot" aria-hidden="true" />
  </div>
</template>

<style scoped>
.monitor-body {
  position: relative;
  aspect-ratio: 16 / 10.4;
  padding: 1.4%;
  border-radius: 1.6% / 2.4%;
  background: linear-gradient(180deg, #2a2a2e 0%, #121214 100%);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.1),
    0 40px 70px -40px rgb(0 0 0 / 0.75);
}

.monitor-screen {
  position: relative;
  height: 100%;
  overflow: hidden;
  border-radius: 0.6%;
  background: var(--screen, #050507);
  container-type: size;
}

.monitor-neck {
  width: 13%;
  aspect-ratio: 1 / 1.05;
  margin-inline: auto;
  background: linear-gradient(90deg, #8f9095 0%, #d4d5d9 45%, #a3a4a9 100%);
  clip-path: polygon(14% 0, 86% 0, 100% 100%, 0 100%);
}

.monitor-foot {
  width: 30%;
  aspect-ratio: 26 / 1;
  margin-inline: auto;
  border-radius: 0 0 40% 40% / 0 0 100% 100%;
  background: linear-gradient(180deg, #e1e2e5 0%, #9a9ba0 100%);
  box-shadow: 0 14px 24px -10px rgb(0 0 0 / 0.45);
}
</style>
