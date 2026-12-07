<script setup lang="ts">
/*
 * White FAQ, after the reference: questions as plain rows with a hairline
 * plus/minus on the right; the answer unfolds under its question. Several
 * can stay open. Built on <details> so it works without script and is read
 * correctly by assistive tech; the unfolding is a grid-rows transition.
 */
const props = defineProps<{
  title: string
  items: { question: string, answer: string }[]
}>()

const open = ref<boolean[]>(props.items.map((_, i) => i === 0))

function toggle(index: number, event: Event) {
  event.preventDefault()
  open.value[index] = !open.value[index]
}
</script>

<template>
  <section class="surface-light faq relative pt-20 pb-24 sm:pt-24 sm:pb-28" aria-labelledby="faq-title">
    <div class="site-container mx-auto max-w-[52rem]">
      <h2 id="faq-title" class="text-center text-[clamp(1.375rem,2vw,1.75rem)] font-semibold tracking-[-0.02em]">
        {{ title }}
      </h2>

      <div class="mt-10 sm:mt-12">
        <details
          v-for="(item, i) in items"
          :key="item.question"
          class="faq-item"
          :open="open[i]"
        >
          <summary
            class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-2 text-[1.0625rem] font-medium text-ink/85 transition-colors duration-200 hover:text-ink"
            :class="open[i] ? 'text-ink' : ''"
            @click="toggle(i, $event)"
          >
            <span>{{ item.question }}</span>
            <span class="faq-sign relative size-3 shrink-0 text-ink/45" :class="open[i] ? 'is-open' : ''" aria-hidden="true" />
          </summary>

          <div class="faq-panel" :class="open[i] ? 'is-open' : ''">
            <div class="overflow-hidden">
              <p class="pt-1 pb-5 pl-3 text-[0.9375rem] leading-[1.75] text-ink/70 sm:pl-4">
                {{ item.answer }}
              </p>
            </div>
          </div>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.faq-sign::before,
.faq-sign::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
  background: currentColor;
  transition: transform 320ms var(--ease-out-expo), opacity 200ms ease;
}

.faq-sign::after {
  transform: rotate(90deg);
}

.faq-sign.is-open::after {
  transform: rotate(0deg);
  opacity: 0;
}

/* The panel is always rendered (so it can animate shut); <details> hides it
   natively only when script is off. */
.faq-item > .faq-panel {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 420ms var(--ease-out-expo),
    opacity 260ms ease;
}

.faq-item > .faq-panel.is-open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.faq-item::details-content {
  content-visibility: visible;
}

summary::-webkit-details-marker {
  display: none;
}
</style>
