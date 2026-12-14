<script setup lang="ts">
/*
 * A row of iPhones on the light gray stage, each showing one more screen of
 * a mobile product with a caption under it. The middle phone stands a little
 * higher; on phones the row scrolls sideways, snapping to each device.
 */
const props = defineProps<{
  title: string
  phones: { screen: string, caption: { tr: string, en: string } }[]
}>()

const l = useLocalized()

// "ryde-trip" -> the Ryde screens with view "trip".
const items = computed(() => props.phones.map(phone => ({
  ...phone,
  view: phone.screen.replace(/^ryde-/, '') as 'welcome' | 'trip' | 'account',
})))
</script>

<template>
  <section class="stage py-[clamp(3.5rem,6vw,6rem)]" aria-labelledby="phones-title">
    <div class="site-container">
      <h2 id="phones-title" class="reveal mx-auto max-w-[62rem] text-[clamp(1.375rem,1.75vw,1.875rem)] leading-tight font-semibold tracking-[-0.02em]">
        {{ title }}
      </h2>

      <ul class="row mx-auto mt-[clamp(2rem,4vw,3.5rem)] max-w-[62rem]">
        <li v-for="(phone, i) in items" :key="phone.screen" class="item reveal" :class="{ 'item--mid': i === 1 }">
          <figure>
            <DevicePhone class="mx-auto w-full" :label="l(phone.caption)">
              <ScreensRyde :view="phone.view" />
            </DevicePhone>
            <figcaption class="mt-5 text-center text-[0.9375rem] leading-relaxed text-ink/70">
              {{ l(phone.caption) }}
            </figcaption>
          </figure>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.stage {
  background: linear-gradient(180deg, #fff 0%, #ececed 30%, #dcdcde 100%);
}

.row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(68%, 17rem);
  gap: 1.5rem;
  overflow-x: auto;
  padding: 0.5rem 1rem 1.5rem;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.item {
  scroll-snap-align: center;
}

.item figure {
  filter: drop-shadow(0 26px 24px rgb(0 0 0 / 0.2));
}

@media (min-width: 768px) {
  .row {
    grid-auto-flow: row;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(1.5rem, 4vw, 4rem);
    overflow: visible;
    padding: 0;
  }

  .item--mid {
    transform: translate3d(0, -1.5rem, 0);
  }
}
</style>
