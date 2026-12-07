<script setup lang="ts">
/*
 * One machine on the reference's light gray stage, showing the real thing a
 * post or a card is about: a product's own screen (Seanscope, Velora,
 * Supbort.io's inbox and widget) or the code and commands behind it. Used
 * for blog covers; fills its box (give the box an aspect ratio).
 */
import DeviceMonitor from '~/components/DeviceMonitor.vue'
import LaptopFrame from '~/components/LaptopFrame.vue'

const props = defineProps<{
  kind: string
}>()

interface Shot {
  device: 'laptop' | 'monitor'
  screen?: 'seanscope' | 'velora'
  image?: string
  code?: string
}

const SHOTS: Record<string, Shot> = {
  realtime: { device: 'laptop', screen: 'seanscope' },
  events: { device: 'monitor', screen: 'velora' },
  idempotency: { device: 'monitor', code: 'checkout' },
  widget: { device: 'laptop', image: '/images/projects/supbort-widget.jpg' },
  chat: { device: 'laptop', image: '/images/projects/supbort-inbox.jpg' },
  documents: { device: 'monitor', code: 'document' },
  outbox: { device: 'laptop', code: 'outbox' },
}

const shot = computed(() => SHOTS[props.kind] ?? SHOTS.realtime!)
</script>

<template>
  <div class="shot" :class="`shot--${shot.device}`" aria-hidden="true">
    <component :is="shot.device === 'laptop' ? LaptopFrame : DeviceMonitor" class="shot-device">
      <ScreensSeanscope v-if="shot.screen === 'seanscope'" />
      <ScreensVelora v-else-if="shot.screen === 'velora'" />
      <NuxtImg
        v-else-if="shot.image"
        :src="shot.image"
        alt=""
        width="1800"
        height="1100"
        sizes="sm:100vw md:640px"
        loading="lazy"
        class="absolute inset-0 size-full object-cover object-top-left"
      />
      <CodeScreen v-else-if="shot.code" :snippet="shot.code" />
    </component>
  </div>
</template>

<style scoped>
.shot {
  position: relative;
  display: flex;
  justify-content: center;
  overflow: hidden;
  background:
    radial-gradient(70% 60% at 50% 38%, #f4f4f5 0%, transparent 70%),
    linear-gradient(180deg, #c6c6c9 0%, #d9d9db 55%, #ededee 100%);
}

.shot-device {
  filter: drop-shadow(0 22px 20px rgb(0 0 0 / 0.22)) drop-shadow(0 5px 6px rgb(0 0 0 / 0.12));
}

.shot--laptop .shot-device {
  width: 74%;
  margin-top: 9%;
}

.shot--monitor .shot-device {
  width: 62%;
  margin-top: 6%;
}
</style>
