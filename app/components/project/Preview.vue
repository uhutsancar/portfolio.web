<script setup lang="ts">
import type { ScreenKind } from '~/components/screens/App.vue'

/*
 * A project's interface at card size: a browser window holding its screen,
 * or, for the mobile apps, a phone standing in a tinted frame. Used by the
 * projects list; the screens are size containers, so they scale with it.
 */
const props = withDefaults(defineProps<{
  slug: string
  visual: string
  name: string
  /** Rendered widths for the one photographic preview (Supbort.io). */
  sizes?: string
}>(), {
  sizes: 'sm:100vw md:560px',
})

const PHONE_KINDS: ScreenKind[] = ['ride']

const kind = computed(() => props.visual.startsWith('screen:') ? props.visual.slice(7) as ScreenKind : null)
const phone = computed(() => props.slug === 'motionmeet' || (kind.value !== null && PHONE_KINDS.includes(kind.value)))
</script>

<template>
  <div v-if="visual.startsWith('/')" class="preview relative aspect-[16/10] overflow-hidden rounded-[0.9rem]" aria-hidden="true">
    <NuxtImg :src="visual" alt="" width="1672" height="941" :sizes="sizes" loading="lazy" class="absolute inset-0 size-full object-cover" />
  </div>
  <div v-else class="preview relative aspect-[16/10] overflow-hidden rounded-[0.9rem]" :class="phone ? 'preview--phone' : 'preview--window'" aria-hidden="true">
    <template v-if="phone">
      <DevicePhone class="phone absolute left-1/2 w-[31%]">
        <ScreensMotionMeet v-if="slug === 'motionmeet'" />
        <ScreensApp v-else-if="kind" :kind="kind" :name="name" />
      </DevicePhone>
    </template>

    <template v-else>
      <span class="window-bar"><i /><i /><i /></span>
      <span class="window-screen">
        <ScreensSeanscope v-if="slug === 'seanscope'" />
        <ScreensVelora v-else-if="slug === 'velora'" />
        <NuxtImg
          v-else-if="slug === 'supbort'"
          src="/images/projects/supbort-inbox.jpg"
          alt=""
          width="1200"
          height="717"
          :sizes="sizes"
          loading="lazy"
          class="absolute inset-0 size-full object-cover object-top-left"
        />
        <ScreensApp v-else-if="kind" :kind="kind" :name="name" />
      </span>
    </template>
  </div>
</template>

<style scoped>
.preview--window {
  display: flex;
  flex-direction: column;
  background: #1c1d22;
  box-shadow: 0 30px 60px -34px rgb(0 0 0 / 0.55);
}

.window-bar {
  display: flex;
  flex: none;
  gap: 0.35rem;
  padding: 0.55rem 0.7rem;
}

.window-bar i {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.22);
}

.window-screen {
  position: relative;
  display: block;
  flex: 1;
  overflow: hidden;
  container-type: size;
}

.preview--phone {
  background:
    radial-gradient(70% 90% at 50% 100%, rgb(22 198 244 / 0.28), transparent 70%),
    linear-gradient(180deg, #17181c, #0b0b0c);
}

.phone {
  top: 9%;
  transform: translate3d(-50%, 0, 0);
}
</style>
