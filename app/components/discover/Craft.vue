<script setup lang="ts">
/*
 * After the reference's logo-and-partnership pair: the wordmark comes into
 * focus out of a glow as it rises into view, with a plain white card under
 * it and, beside them, a card with a photograph on top and two green links.
 */
defineProps<{
  lead: string
  text: string
  partner: {
    label: string
    text: string
    links: { label: string, to: string }[]
  }
}>()

const localePath = useLocalePath()
const root = useTemplateRef<HTMLElement>('root')
useScrollProgress(root, { mode: 'enter' })
</script>

<template>
  <section ref="root" class="craft bg-ink pt-6 pb-28 sm:pb-36">
    <div class="site-container">
      <div class="mx-auto grid max-w-[clamp(48rem,52vw,63rem)] gap-5 sm:grid-cols-2 sm:gap-[clamp(1.5rem,1.6vw,2.25rem)]">
        <div class="flex flex-col gap-5 sm:gap-[clamp(1.5rem,1.6vw,2.25rem)]">
          <div class="craft-top grid place-items-center" aria-hidden="true">
            <span class="craft-logo flex items-center gap-2.5">
              <SignatureMark class="h-[clamp(3.4rem,4vw,4.9rem)] w-auto" />
              <span class="text-[clamp(2.85rem,3.4vw,4.125rem)] leading-none font-extralight tracking-[-0.03em]">uhut<span class="text-paper/55">sancar</span></span>
            </span>
          </div>

          <article class="craft-card reveal grid flex-1 content-center gap-6 rounded-[1rem] bg-smoke px-[clamp(2rem,2.6vw,3.25rem)] py-[clamp(2.5rem,3.2vw,4rem)] text-center text-[clamp(1.0625rem,1.15vw,1.4375rem)] leading-relaxed text-ink">
            <p>{{ lead }}</p>
            <p>{{ text }}</p>
          </article>
        </div>

        <article class="craft-card reveal flex flex-col overflow-hidden rounded-[1rem] bg-smoke text-ink">
          <div class="craft-top relative overflow-hidden">
            <NuxtImg
              src="/images/photos/prism.jpg"
              alt=""
              width="760"
              height="320"
              sizes="sm:100vw md:520px"
              loading="lazy"
              class="absolute inset-0 size-full object-cover"
            />
            <span class="absolute inset-0 bg-[linear-gradient(120deg,rgb(40_10_90/0.75),rgb(90_47_214/0.35)_55%,rgb(0_0_0/0.25))]" aria-hidden="true" />
            <span class="relative flex h-full items-center justify-center gap-2 text-paper">
              <SignatureMark class="h-[clamp(1.75rem,2.1vw,2.6rem)] w-auto" />
              <span class="text-[clamp(1.25rem,1.5vw,1.875rem)] font-light tracking-[0.01em]">{{ partner.label }}</span>
            </span>
          </div>

          <div class="flex flex-1 flex-col gap-6 px-[clamp(2rem,2.6vw,3.25rem)] py-[clamp(2rem,2.6vw,3rem)] text-[clamp(1.0625rem,1.15vw,1.4375rem)] leading-relaxed">
            <p>{{ partner.text }}</p>
            <ul class="mt-auto grid gap-1.5">
              <li v-for="link in partner.links" :key="link.to">
                <NuxtLink :to="localePath(link.to)" class="craft-link inline-flex min-h-6 items-center gap-1 font-medium text-signal">
                  {{ link.label }}
                  <UIcon name="i-lucide-arrow-right" class="craft-arrow size-3.5" />
                </NuxtLink>
              </li>
            </ul>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.craft {
  --p: 1;
}

.craft-top {
  height: clamp(10.5rem, 11.5vw, 14.5rem);
}

/* The wordmark burns in: a soft glow that tightens into the lines. */
.craft-logo {
  opacity: calc(0.25 + var(--p) * 0.75);
  filter: blur(calc((1 - var(--p)) * 14px));
  transform: scale(calc(1.06 - var(--p) * 0.06));
}

.craft-card {
  box-shadow: 0 30px 60px -30px rgb(255 255 255 / 0.08);
}

.craft-arrow {
  transition: transform 220ms var(--ease-out-quart);
}

.craft-link:hover .craft-arrow,
.craft-link:focus-visible .craft-arrow {
  transform: translate3d(3px, 0, 0);
}

.craft-link:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
</style>
