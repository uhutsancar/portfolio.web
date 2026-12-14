<script setup lang="ts">
/*
 * The device shot at the top of a project page, on the reference's light
 * gray gradient. Products with a built-in screen get their machine (a
 * laptop for Seanscope, a display for Velora, both for Supbort's agent
 * inbox and storefront widget, phones for MotionMeet); the rest show an
 * interface drawn for their kind of product ("screen:<kind>"), on a laptop
 * or, for the mobile apps, a phone. A visual given as an image path is a
 * photograph of the product on its own devices (Ryde). The scene arrives tilted and settles
 * flat as the page starts to scroll.
 */
import type { ScreenKind } from '~/components/screens/App.vue'

const props = defineProps<{
  visual: string
  alt: string
  name: string
  /** The scene opens the page: load its photograph first. */
  priority?: boolean
}>()

const PHONE_KINDS: ScreenKind[] = ['ride']

const root = useTemplateRef<HTMLElement>('root')
useScrollProgress(root, { mode: 'through' })

const screen = computed(() => props.visual.startsWith('screen:') ? props.visual.slice(7) as ScreenKind : null)
const photo = computed(() => props.visual.startsWith('/'))
const sceneClass = computed(() => photo.value ? 'photo' : screen.value ? (PHONE_KINDS.includes(screen.value) ? 'phone' : 'laptop') : props.visual)
</script>

<template>
  <div ref="root" class="scene relative mx-auto w-full max-w-200" :class="`scene--${sceneClass}`">
    <div class="scene-tilt relative" role="img" :aria-label="alt">
      <template v-if="visual === 'seanscope'">
        <div class="mx-auto w-[86%]">
          <LaptopFrame>
            <ScreensSeanscope />
          </LaptopFrame>
        </div>
      </template>

      <template v-else-if="visual === 'velora'">
        <DeviceMonitor class="mx-auto w-[78%]">
          <ScreensVelora />
        </DeviceMonitor>
      </template>

      <template v-else-if="visual === 'supbort'">
        <div class="relative aspect-[1000/600]">
          <DeviceMonitor class="absolute top-0 left-[4%] w-[64%]">
            <NuxtImg
              src="/images/projects/supbort-inbox.jpg"
              alt=""
              width="1200"
              height="717"
              sizes="sm:100vw md:640px"
              class="absolute inset-0 size-full object-cover object-top-left"
            />
          </DeviceMonitor>
          <div class="absolute right-[2%] bottom-0 w-[52%]">
            <LaptopFrame>
              <NuxtImg
                src="/images/projects/supbort-widget.jpg"
                alt=""
                width="1000"
                height="625"
                sizes="sm:100vw md:520px"
                class="absolute inset-0 size-full object-cover object-top"
              />
            </LaptopFrame>
          </div>
        </div>
      </template>

      <template v-else-if="visual === 'motionmeet'">
        <div class="relative mx-auto aspect-[1000/620] w-full">
          <svg class="flow absolute inset-0 size-full" viewBox="0 0 1000 620" fill="none" aria-hidden="true">
            <path d="M262 150 H330 V250 H390" />
            <path d="M262 420 H330 V330 H390" />
            <path d="M610 200 H680 V140 H738" />
            <path d="M610 380 H680 V450 H738" />
          </svg>

          <span v-for="(node, i) in ['l1', 'l2', 'r1', 'r2']" :key="node" class="flow-node absolute" :class="`flow-${node}`" :style="{ '--i': i }" aria-hidden="true">
            <UIcon :name="['i-lucide-dumbbell', 'i-lucide-camera', 'i-lucide-message-circle', 'i-lucide-trophy'][i]!" class="size-[min(2.5rem,3.6vw)]" />
            <span class="flow-bar" />
            <span class="flow-bar w-1/2" />
          </span>

          <DevicePhone class="absolute top-[3%] left-[39%] w-[22%]">
            <ScreensMotionMeet />
          </DevicePhone>
        </div>
      </template>

      <!-- A photograph of the product on its devices (Ryde's three iPhones). -->
      <template v-else-if="photo">
        <NuxtImg
          :src="visual"
          alt=""
          width="1672"
          height="941"
          sizes="sm:100vw md:800px"
          :loading="priority ? 'eager' : 'lazy'"
          :fetchpriority="priority ? 'high' : 'auto'"
          class="photo block aspect-[16/9] w-full object-cover"
        />
      </template>

      <template v-else-if="screen && PHONE_KINDS.includes(screen)">
        <div class="relative mx-auto aspect-[1000/620] w-full">
          <span class="halo absolute inset-[8%_22%] rounded-full" aria-hidden="true" />
          <DevicePhone class="absolute top-[2%] left-[39%] w-[22%]">
            <ScreensApp :kind="screen" :name="name" />
          </DevicePhone>
        </div>
      </template>

      <template v-else-if="screen">
        <div class="mx-auto w-[86%]">
          <LaptopFrame>
            <ScreensApp :kind="screen" :name="name" />
          </LaptopFrame>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.scene {
  --p: 0.4;
  --flat: clamp(0, calc((var(--p) - 0.32) / 0.22), 1);
  perspective: 1800px;
}

.scene-tilt {
  transform-origin: 50% 70%;
  transform:
    translate3d(0, calc((1 - var(--flat)) * 1.5rem), 0)
    rotateX(calc((1 - var(--flat)) * 12deg))
    rotateY(calc((1 - var(--flat)) * -14deg))
    rotateZ(calc((1 - var(--flat)) * 2deg));
  animation: scene-in 1200ms var(--ease-out-expo) both;
}

.scene--phone .scene-tilt,
.scene--photo .scene-tilt,
.scene--motionmeet .scene-tilt {
  transform: translate3d(0, calc((1 - var(--flat)) * 1.5rem), 0);
}

@keyframes scene-in {
  from {
    opacity: 0;
    filter: blur(10px);
  }
}

.photo {
  border-radius: 1.1rem;
  box-shadow: 0 40px 70px -40px rgb(0 0 0 / 0.55);
}

.halo {
  background: radial-gradient(closest-side, rgb(22 198 244 / 0.22), transparent);
}

/* MotionMeet: small flow cards wired to the phone, like the reference's
   mobile scene. */
.flow path {
  stroke: rgb(0 0 0 / 0.28);
  stroke-width: 1.5;
}

.flow-node {
  display: grid;
  justify-items: start;
  align-content: center;
  gap: 8%;
  width: 13%;
  aspect-ratio: 1.15;
  padding: 2.2% 2.4%;
  border-radius: 0.6rem;
  background: #fff;
  color: var(--color-ink);
  box-shadow: 0 18px 30px -18px rgb(0 0 0 / 0.45);
  animation: node-in 900ms var(--ease-out-expo) both;
  animation-delay: calc(400ms + var(--i) * 120ms);
}

.flow-bar {
  display: block;
  width: 80%;
  height: 0.3rem;
  border-radius: 99px;
  background: rgb(0 0 0 / 0.12);
}

.flow-l1 {
  left: 13%;
  top: 14%;
}

.flow-l2 {
  left: 13%;
  top: 58%;
}

.flow-r1 {
  right: 13%;
  top: 12%;
}

.flow-r2 {
  right: 13%;
  top: 62%;
}

@keyframes node-in {
  from {
    opacity: 0;
    transform: translate3d(0, 0.75rem, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene-tilt {
    transform: none;
    animation: none;
  }

  .flow-node {
    animation: none;
  }
}
</style>
