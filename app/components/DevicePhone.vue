<script setup lang="ts">
/*
 * An iPhone drawn in CSS (16 Pro proportions): a titanium band with its side
 * buttons, a thin black bezel, the Dynamic Island and a screen that is a
 * size container. The root only sizes the phone, so a parent may place it
 * absolutely; everything inside is positioned against the body.
 */
defineProps<{
  label?: string
}>()
</script>

<template>
  <div class="phone" :role="label ? 'img' : undefined" :aria-label="label">
    <div class="phone-body">
      <span class="phone-key phone-key--action" aria-hidden="true" />
      <span class="phone-key phone-key--up" aria-hidden="true" />
      <span class="phone-key phone-key--down" aria-hidden="true" />
      <span class="phone-key phone-key--power" aria-hidden="true" />
      <div class="phone-bezel">
        <div class="phone-screen">
          <slot />
          <span class="phone-island" aria-hidden="true" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 71.5 × 149.6 mm */
.phone {
  aspect-ratio: 715 / 1496;
}

.phone-body {
  position: relative;
  height: 100%;
  padding: 1.3%;
  border-radius: 16% / 7.65%;
  background:
    linear-gradient(145deg, #e4e4e6 0%, #8c8d90 18%, #c9c9cc 40%, #77787c 62%, #d6d6d8 82%, #8a8b8e 100%);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.35),
    0 34px 60px -28px rgb(0 0 0 / 0.7);
}

.phone-key {
  position: absolute;
  width: 1.4%;
  border-radius: 2px;
  background: linear-gradient(90deg, #6d6e72, #c3c3c6);
}

.phone-key--action {
  top: 17%;
  left: -1%;
  height: 4.2%;
}

.phone-key--up {
  top: 24%;
  left: -1%;
  height: 7%;
}

.phone-key--down {
  top: 33%;
  left: -1%;
  height: 7%;
}

.phone-key--power {
  top: 27%;
  right: -1%;
  height: 10.5%;
  background: linear-gradient(90deg, #c3c3c6, #6d6e72);
}

.phone-bezel {
  height: 100%;
  padding: 2.2%;
  border-radius: 15% / 7.2%;
  background: #050505;
}

.phone-screen {
  position: relative;
  height: 100%;
  overflow: hidden;
  border-radius: 13% / 6.1%;
  background: var(--screen, #050507);
  container-type: size;
}

/* 126 × 37 pt on a 402 × 874 pt screen, 11 pt from the top. */
.phone-island {
  position: absolute;
  z-index: 5;
  top: 1.3%;
  left: 50%;
  width: 31%;
  height: 4.2%;
  border-radius: 999px;
  background: #000;
  transform: translateX(-50%);
}
</style>
