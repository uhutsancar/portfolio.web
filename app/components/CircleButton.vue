<script setup lang="ts">
/*
 * The site's one call-to-action shape: a small circle with a chevron and a
 * label beside it. On hover (or keyboard focus) the circle grows into a pill
 * that swallows the label and the chevron turns into an arrow.
 */
const props = withDefaults(defineProps<{
  label: string
  to?: string
  /** `dark` sits on black or saturated surfaces, `light` on white. */
  tone?: 'dark' | 'light'
  type?: 'button' | 'submit'
  disabled?: boolean
  external?: boolean
}>(), {
  tone: 'dark',
  type: 'button',
  disabled: false,
  external: false,
})

const tag = computed(() => props.to ? resolveComponent('NuxtLink') : 'button')
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :type="to ? undefined : type"
    :disabled="to ? undefined : disabled"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener' : undefined"
    class="cbtn group/cbtn relative inline-flex h-12 min-w-48 items-center rounded-full select-none disabled:pointer-events-none disabled:opacity-50"
    :class="tone === 'light' ? 'cbtn--light' : 'cbtn--dark'"
  >
    <span class="cbtn-fill absolute inset-0 rounded-full" aria-hidden="true" />

    <span class="cbtn-icon relative grid size-12 shrink-0 place-items-center" aria-hidden="true">
      <UIcon name="i-lucide-chevron-right" class="cbtn-chevron absolute size-[1.125rem]" />
      <UIcon name="i-lucide-arrow-right" class="cbtn-arrow absolute size-[1.125rem]" />
    </span>

    <span class="cbtn-label relative pl-5 pr-7 text-[0.9375rem] font-medium whitespace-nowrap">
      {{ label }}
    </span>
  </component>
</template>

<style scoped>
.cbtn {
  --fill: var(--color-paper);
  --on-fill: var(--color-ink);
  --label: var(--color-paper);
}

.cbtn--light {
  --fill: var(--color-ink);
  --on-fill: var(--color-paper);
  --label: var(--color-ink);
}

/* At rest the fill is clipped to a circle exactly the size of the icon box
   (3rem), so the chevron sits in its centre. */
.cbtn-fill {
  background: var(--fill);
  clip-path: inset(0 calc(100% - 3rem) 0 0 round 999px);
  transition: clip-path 560ms var(--ease-out-expo);
}

.cbtn--dark .cbtn-fill {
  background: color-mix(in oklab, var(--fill) 88%, transparent);
}

.cbtn-label {
  color: var(--label);
  transition:
    color 240ms var(--ease-out-quart),
    transform 560ms var(--ease-out-expo);
}

.cbtn-icon {
  color: var(--on-fill);
}

.cbtn-chevron,
.cbtn-arrow {
  transition:
    opacity 200ms ease,
    transform 420ms var(--ease-out-expo);
}

.cbtn-arrow {
  opacity: 0;
  transform: translateX(-0.4rem);
}

.cbtn:focus-visible .cbtn-fill,
.cbtn:active .cbtn-fill {
  clip-path: inset(0 0 0 0 round 999px);
}

.cbtn:focus-visible .cbtn-label,
.cbtn:active .cbtn-label {
  color: var(--on-fill);
}

@media (hover: hover) {
  .cbtn:hover .cbtn-fill {
    clip-path: inset(0 0 0 0 round 999px);
    background: var(--fill);
  }

  .cbtn:hover .cbtn-label {
    color: var(--on-fill);
    transform: translateX(0.5rem);
  }

  .cbtn:hover .cbtn-chevron {
    opacity: 0;
    transform: translateX(0.4rem);
  }

  .cbtn:hover .cbtn-arrow {
    opacity: 1;
    transform: translateX(0.35rem);
  }
}

.cbtn:active .cbtn-fill {
  transform: scale(0.98);
}
</style>
