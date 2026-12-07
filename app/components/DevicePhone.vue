<script setup lang="ts">
/*
 * A phone drawn in CSS: a dark frame with rounded corners, a pill-shaped
 * camera cut-out and a screen that is a size container.
 */
defineProps<{
  label?: string
}>()
</script>

<template>
  <div class="phone" :role="label ? 'img' : undefined" :aria-label="label">
    <div class="phone-bezel">
      <div class="phone-screen">
        <slot />
        <span class="phone-island" aria-hidden="true" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.phone {
  aspect-ratio: 9 / 19.2;
  border-radius: 15% / 7.2%;
  background: linear-gradient(160deg, #3b3b40 0%, #141416 40%, #0b0b0c 100%);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.14),
    0 34px 60px -28px rgb(0 0 0 / 0.7);
}

/* The bezel is an in-flow child so its percentage padding follows the
   phone's own width, even when the phone itself is absolutely placed. */
.phone-bezel {
  height: 100%;
  padding: 3.4%;
}

.phone-screen {
  position: relative;
  height: 100%;
  overflow: hidden;
  border-radius: 12% / 5.6%;
  background: var(--screen, #050507);
  container-type: size;
}

.phone-island {
  position: absolute;
  top: 1.6%;
  left: 50%;
  width: 30%;
  height: 3.2%;
  border-radius: 999px;
  background: #000;
  transform: translateX(-50%);
}
</style>
