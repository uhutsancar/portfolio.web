<script setup lang="ts">
/*
 * The dark contact strip that closes every page, after the reference's
 * "Quick Contact." band: a gray-to-black gradient, the fields on one line,
 * a consent tick, and a way into the full form. The tagline changes from
 * page to page.
 */
defineProps<{
  tagline: string
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const { fields, errors, status, submit } = useContactForm('quick')
const uid = useId()
const id = (name: string) => `quick-${name}-${uid}`
</script>

<template>
  <section class="quick text-paper" aria-labelledby="quick-title">
    <div class="site-container mx-auto max-w-[52rem] pt-16 pb-14 sm:pt-20">
      <h2 id="quick-title" class="text-[1.0625rem] font-semibold">
        {{ t('quick.title') }}
        <span class="font-light text-paper/60">{{ tagline }}</span>
      </h2>

      <form class="mt-5" novalidate @submit.prevent="submit">
        <div class="grid gap-3 sm:grid-cols-[1fr_1fr_1.4fr_auto]">
          <div>
            <label :for="id('name')" class="sr-only">{{ t('quick.name') }}</label>
            <input
              :id="id('name')"
              v-model="fields.name"
              type="text"
              name="name"
              autocomplete="name"
              :placeholder="`${t('quick.name')} *`"
              :aria-invalid="!!errors.name"
              :aria-describedby="errors.name ? id('name-error') : undefined"
              class="quick-input"
            >
            <p v-if="errors.name" :id="id('name-error')" class="quick-error">
              {{ errors.name }}
            </p>
          </div>

          <div>
            <label :for="id('email')" class="sr-only">{{ t('quick.email') }}</label>
            <input
              :id="id('email')"
              v-model="fields.email"
              type="email"
              name="email"
              autocomplete="email"
              inputmode="email"
              :placeholder="`${t('quick.email')} *`"
              :aria-invalid="!!errors.email"
              :aria-describedby="errors.email ? id('email-error') : undefined"
              class="quick-input"
            >
            <p v-if="errors.email" :id="id('email-error')" class="quick-error">
              {{ errors.email }}
            </p>
          </div>

          <div>
            <label :for="id('message')" class="sr-only">{{ t('quick.message') }}</label>
            <input
              :id="id('message')"
              v-model="fields.message"
              type="text"
              name="message"
              :placeholder="`${t('quick.message')} *`"
              :aria-invalid="!!errors.message"
              :aria-describedby="errors.message ? id('message-error') : undefined"
              class="quick-input"
            >
            <p v-if="errors.message" :id="id('message-error')" class="quick-error">
              {{ errors.message }}
            </p>
          </div>

          <!-- Honeypot: off-screen for people, tempting for bots. -->
          <div class="absolute -left-[9999px]" aria-hidden="true">
            <label :for="id('website')">Website</label>
            <input :id="id('website')" v-model="fields.website" type="text" name="website" tabindex="-1" autocomplete="off">
          </div>

          <button
            type="submit"
            class="h-9 rounded-[3px] bg-paper/15 px-5 text-[0.8125rem] font-medium text-paper/85 transition-colors duration-200 hover:bg-paper hover:text-ink disabled:opacity-60"
            :disabled="status === 'sending'"
          >
            {{ status === 'sending' ? t('quick.sending') : t('quick.submit') }}
          </button>
        </div>

        <label class="mt-4 flex min-h-8 cursor-pointer items-start gap-2.5 text-[0.8125rem] text-paper/75">
          <input v-model="fields.consent" type="checkbox" name="consent" class="quick-check mt-0.5" :aria-invalid="!!errors.consent">
          <span>{{ t('quick.consent') }}</span>
        </label>
        <p v-if="errors.consent" class="quick-error">
          {{ errors.consent }}
        </p>

        <p role="status" aria-live="polite" class="min-h-5 pt-2 text-[0.8125rem]" :class="status === 'failed' ? 'text-[#ff8fb8]' : 'text-lime'">
          <template v-if="status === 'sent'">
            {{ t('form.success') }}
          </template>
          <template v-else-if="status === 'failed'">
            {{ t('form.failure', { email: SITE_EMAIL }) }}
          </template>
        </p>
      </form>

      <div class="mt-6 border-t border-paper/12 pt-7">
        <NuxtLink :to="localePath('/contact')" class="more-link group inline-flex min-h-11 flex-wrap items-center gap-x-2 text-[0.9375rem]">
          <span class="text-paper/80">{{ t('quick.more') }}</span>
          <span class="font-semibold">{{ t('quick.moreLink') }}</span>
          <span class="more-arrow relative ml-1 inline-grid size-4 place-items-center" aria-hidden="true">
            <UIcon name="i-lucide-chevron-right" class="more-chevron absolute size-4" />
            <UIcon name="i-lucide-arrow-right" class="more-full absolute size-4" />
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.quick {
  background: linear-gradient(180deg, #3b3b3d 0%, #1d1d1f 38%, #060607 78%, #000 100%);
}

.quick-input {
  width: 100%;
  height: 2.25rem;
  padding: 0 0.625rem;
  border: 1px solid rgb(255 255 255 / 0.45);
  border-radius: 3px;
  background: transparent;
  color: var(--color-paper);
  font-size: 0.75rem;
  transition: border-color 200ms ease, background-color 200ms ease;
}

.quick-input::placeholder {
  color: rgb(255 255 255 / 0.55);
}

.quick-input:hover {
  border-color: rgb(255 255 255 / 0.7);
}

.quick-input:focus-visible {
  outline: none;
  border-color: var(--color-paper);
  background: rgb(255 255 255 / 0.04);
}

.quick-input[aria-invalid='true'] {
  border-color: #ff6aa8;
}

.quick-error {
  margin-top: 0.35rem;
  font-size: 0.6875rem;
  color: #ff8fb8;
}

.quick-check {
  appearance: none;
  display: grid;
  place-items: center;
  width: 0.875rem;
  height: 0.875rem;
  flex: none;
  border: 1px solid rgb(255 255 255 / 0.55);
  border-radius: 2px;
}

.quick-check::after {
  content: '';
  width: 0.4rem;
  height: 0.22rem;
  border-left: 1.5px solid var(--color-paper);
  border-bottom: 1.5px solid var(--color-paper);
  transform: translateY(-1px) rotate(-45deg) scale(0);
  transition: transform 220ms var(--ease-out-expo);
}

.quick-check:checked::after {
  transform: translateY(-1px) rotate(-45deg) scale(1);
}

.more-chevron,
.more-full {
  transition: opacity 180ms ease, transform 360ms var(--ease-out-expo);
}

.more-full {
  opacity: 0;
  transform: translateX(-0.25rem);
}

@media (hover: hover) {
  .more-link:hover .more-chevron {
    opacity: 0;
    transform: translateX(0.25rem);
  }

  .more-link:hover .more-full {
    opacity: 1;
    transform: translateX(0.25rem);
  }
}
</style>
