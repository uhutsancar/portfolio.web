<script setup lang="ts">
import { SIGNATURE_PATH, SIGNATURE_VIEWBOX } from '~/utils/signature'

defineProps<{
  /** Accessible name; leave empty when the mark sits next to visible text. */
  title?: string
  /** Fill override, e.g. `url(#spectrum)` with a gradient passed in `defs`. */
  fill?: string
}>()
</script>

<template>
  <svg
    :viewBox="SIGNATURE_VIEWBOX"
    xmlns="http://www.w3.org/2000/svg"
    :role="title ? 'img' : undefined"
    :aria-hidden="title ? undefined : 'true'"
    focusable="false"
  >
    <title v-if="title">{{ title }}</title>
    <defs v-if="$slots.defs">
      <slot name="defs" />
    </defs>
    <path
      :fill="fill ?? 'currentColor'"
      fill-rule="evenodd"
      :d="SIGNATURE_PATH"
    />
  </svg>
</template>
