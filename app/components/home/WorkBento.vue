<script setup lang="ts">
import type { ScreenKind } from '~/components/screens/App.vue'
import type { Project } from '~/composables/useLocaleContent'

/*
 * Four featured projects as large cards, after the reference's topic bento:
 * a tall card, two stacked, and a wide one along the bottom. Each card shows
 * the product's own interface on its device, rising out of the card's lower
 * edge; on hover the device lifts a little further into view.
 */
defineProps<{
  title: string
  description: string
  projects: Project[]
}>()

const localePath = useLocalePath()
const l = useLocalized()

const LAYOUT = ['tall', 'small', 'small', 'wide'] as const
const GLOW: Record<string, string> = {
  seanscope: '#16c6f4',
  velora: '#7b55e6',
  supbort: '#ff1688',
  motionmeet: '#8cf21a',
}

function screenOf(project: Project) {
  return project.visual.startsWith('screen:') ? project.visual.slice(7) as ScreenKind : null
}
</script>

<template>
  <section class="bg-ink pb-28 sm:pb-36" aria-labelledby="work-title">
    <div class="site-container">
      <header class="mx-auto max-w-3xl text-center">
        <h2 id="work-title" class="reveal text-[clamp(1.5rem,2.2vw,2rem)] font-semibold tracking-[-0.02em]">
          {{ title }}
        </h2>
        <p class="reveal mt-4 text-base leading-relaxed text-paper/70">
          {{ description }}
        </p>
      </header>

      <ul class="bento mx-auto mt-14 grid max-w-[72rem] gap-5 sm:mt-16">
        <li
          v-for="(project, i) in projects.slice(0, 4)"
          :key="project.slug"
          class="reveal"
          :class="`bento-${LAYOUT[i]}`"
        >
          <NuxtLink
            :to="localePath(`/projects/${project.slug}`)"
            class="card group relative isolate flex h-full flex-col overflow-hidden rounded-[1.1rem] p-6 sm:p-8"
            :style="{ '--glow': GLOW[project.slug] ?? '#16c6f4' }"
            :aria-label="`${project.name}, ${l(project.category)}`"
          >
            <span class="relative z-10 block max-w-[30rem]">
              <span class="block text-[0.8125rem] font-medium tracking-[0.08em] text-paper/55 uppercase">{{ l(project.category) }}</span>
              <span class="mt-2 block text-[clamp(1.375rem,1.9vw,1.75rem)] font-bold tracking-[-0.02em]">{{ project.name }}</span>
              <span class="mt-2 block text-[0.9375rem] leading-relaxed text-paper/75">{{ l(project.summary) }}</span>
            </span>

            <span class="device-slot" :class="`slot-${LAYOUT[i]}`" aria-hidden="true">
              <LaptopFrame v-if="project.slug === 'seanscope'" class="device">
                <ScreensSeanscope />
              </LaptopFrame>

              <DevicePhone v-else-if="project.slug === 'motionmeet'" class="device device-phone">
                <ScreensMotionMeet />
              </DevicePhone>

              <span v-else class="device window">
                <span class="window-bar"><i /><i /><i /></span>
                <span class="window-screen">
                  <ScreensVelora v-if="project.slug === 'velora'" />
                  <NuxtImg
                    v-else-if="project.slug === 'supbort'"
                    src="/images/projects/supbort-inbox.jpg"
                    alt=""
                    width="1200"
                    height="717"
                    sizes="sm:100vw md:560px"
                    loading="lazy"
                    class="absolute inset-0 size-full object-cover object-top-left"
                  />
                  <ScreensApp v-else-if="screenOf(project)" :kind="screenOf(project)!" :name="project.name" />
                </span>
              </span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.bento {
  grid-template-columns: 1fr;
  grid-auto-rows: 30rem;
}

@media (min-width: 768px) {
  .bento {
    grid-template-columns: 1.08fr 1fr;
    grid-auto-rows: 23rem;
  }

  .bento-tall {
    grid-row: span 2;
  }

  .bento-wide {
    grid-column: span 2;
  }
}

.card {
  background:
    radial-gradient(120% 70% at 50% 110%, color-mix(in oklab, var(--glow) 32%, transparent), transparent 70%),
    linear-gradient(180deg, #151518, #0b0b0c);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
  transition: box-shadow 400ms ease;
}

.card:focus-visible {
  outline: 2px solid var(--glow);
  outline-offset: 3px;
}

/* The device sits on the card's lower edge and is cropped by it. */
.device-slot {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.device {
  display: block;
  transition: transform 900ms var(--ease-out-expo);
}

.slot-tall {
  top: 34%;
  align-items: flex-start;
}

.slot-tall .device {
  width: 96%;
  transform: translate3d(0, 6%, 0);
}

.slot-small {
  top: 48%;
  justify-content: flex-end;
}

.slot-small .device {
  width: 88%;
  margin-right: -6%;
  transform: translate3d(0, 4%, 0);
}

.slot-wide {
  top: 18%;
  justify-content: flex-end;
  padding-right: 10%;
}

.slot-wide .device-phone {
  width: 13rem;
  transform: translate3d(0, 8%, 0) rotate(-6deg);
}

@media (min-width: 768px) {
  .slot-wide {
    top: 10%;
  }

  .slot-wide .device-phone {
    width: clamp(11rem, 17vw, 14rem);
  }
}

@media (max-width: 767px) {
  .slot-wide {
    top: 50%;
    justify-content: center;
    padding-right: 0;
  }

  .slot-wide .device-phone {
    width: 11rem;
  }
}

.window {
  overflow: hidden;
  border-radius: 0.7rem 0.7rem 0 0;
  background: #1c1d22;
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.12),
    0 -20px 60px -30px color-mix(in oklab, var(--glow) 60%, transparent);
}

.window-bar {
  display: flex;
  gap: 0.35rem;
  padding: 0.6rem 0.75rem;
}

.window-bar i {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.2);
}

.window-screen {
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  container-type: size;
}

@media (hover: hover) {
  .card:hover {
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--glow) 55%, transparent);
  }

  .card:hover .slot-tall .device {
    transform: translate3d(0, 2%, 0);
  }

  .card:hover .slot-small .device {
    transform: translate3d(0, 0, 0);
  }

  .card:hover .slot-wide .device-phone {
    transform: translate3d(0, 4%, 0) rotate(-3deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .device {
    transition: none;
  }
}
</style>
