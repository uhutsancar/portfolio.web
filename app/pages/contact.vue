<script setup lang="ts">
const { t, tm } = useI18n()
const { fields, errors, status, submit } = useContactForm('full')
const uid = useId()
const id = (name: string) => `contact-${name}-${uid}`

const locations = computed(() => (tm('contact.locations') as unknown[]).map((_, i) => ({
  flag: t(`contact.locations.${i}.flag`),
  name: t(`contact.locations.${i}.name`),
  lines: [0, 1].map(j => t(`contact.locations.${i}.lines.${j}`)),
})))

const topics = ['job', 'freelance', 'collab', 'other'] as const

const social = [
  { label: 'GitHub', icon: 'i-simple-icons-github', to: SITE_PROFILES.github },
  { label: 'LinkedIn', icon: 'i-simple-icons-linkedin', to: SITE_PROFILES.linkedin },
]

useSeoMeta({
  title: () => t('contact.seoTitle'),
  description: () => t('contact.seoDescription'),
  ogTitle: () => t('contact.seoTitle'),
  ogDescription: () => t('contact.seoDescription'),
})
</script>

<template>
  <div class="surface-light">
    <header class="site-container pt-14 text-center sm:pt-16">
      <h1 class="reveal-blur text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-bold tracking-[-0.025em]">
        {{ t('contact.title') }}
      </h1>
      <p class="mx-auto mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-ink/70 sm:text-[0.9375rem]">
        {{ t('contact.description') }}
      </p>
    </header>

    <section class="site-container pt-12 pb-16" :aria-label="t('contact.title')">
      <ul class="mx-auto grid max-w-[40rem] gap-10 sm:grid-cols-2">
        <li v-for="(place, i) in locations" :key="place.name" class="place flex flex-col items-center text-center" :style="{ '--i': i }">
          <span class="grid size-11 place-items-center overflow-hidden rounded-full shadow-[0_6px_16px_-8px_rgb(0_0_0/0.45)]" aria-hidden="true">
            <svg v-if="place.flag === 'tr'" viewBox="0 0 40 40" class="size-full">
              <rect width="40" height="40" fill="#e30a17" />
              <circle cx="16.5" cy="20" r="9.5" fill="#fff" />
              <circle cx="19" cy="20" r="7.6" fill="#e30a17" />
              <polygon points="22.40,20.00 25.50,18.91 25.58,15.63 27.57,18.24 30.72,17.30 28.85,20.00 30.72,22.70 27.57,21.76 25.58,24.37 25.50,21.09" fill="#fff" />
            </svg>
            <span v-else class="grid size-full place-items-center bg-ink text-paper">
              <UIcon name="i-lucide-globe" class="size-5" />
            </span>
          </span>
          <h2 class="mt-3 text-[1.0625rem] font-semibold">
            {{ place.name }}
          </h2>
          <p v-for="line in place.lines" :key="line" class="mt-1 text-[0.8125rem] text-ink/65">
            {{ line }}
          </p>
        </li>
      </ul>

      <p class="mt-10 text-center text-[0.9375rem]">
        <a :href="`mailto:${SITE_EMAIL}`" class="text-link font-medium">{{ SITE_EMAIL }}</a>
      </p>

      <p class="mt-10 text-center text-[0.8125rem] text-ink/60">
        {{ t('contact.social') }}
      </p>
      <ul class="mt-2 flex justify-center gap-1">
        <li v-for="item in social" :key="item.label">
          <a
            :href="item.to"
            target="_blank"
            rel="noopener"
            class="social grid size-11 place-items-center rounded-full text-ink/80 transition-colors hover:bg-smoke hover:text-ink"
          >
            <UIcon :name="item.icon" class="size-[1.125rem]" />
            <span class="sr-only">{{ item.label }}</span>
          </a>
        </li>
        <li>
          <a :href="`mailto:${SITE_EMAIL}`" class="social grid size-11 place-items-center rounded-full text-ink/80 transition-colors hover:bg-smoke hover:text-ink">
            <UIcon name="i-lucide-mail" class="size-[1.125rem]" />
            <span class="sr-only">{{ t('footer.email') }}</span>
          </a>
        </li>
      </ul>
    </section>

    <section class="border-t border-ink/10 bg-[linear-gradient(180deg,#f4f4f5,#fff_40%)]" aria-labelledby="form-title">
      <div class="site-container pt-16 pb-24 sm:pt-20">
        <div class="mx-auto max-w-[30rem]">
          <h2 id="form-title" class="reveal text-center text-[clamp(1.375rem,2.2vw,1.75rem)] font-bold tracking-[-0.02em]">
            {{ t('contact.formTitle') }}
          </h2>
          <p class="reveal mt-2 text-center text-[0.9375rem] leading-relaxed text-ink/70">
            {{ t('contact.formText') }}
            <a :href="`mailto:${SITE_EMAIL}`" class="text-link">{{ t('contact.formTextLink') }}</a>
            {{ t('contact.formTextEnd') }}
          </p>

          <form class="mt-9 grid gap-5" novalidate @submit.prevent="submit">
            <div>
              <label :for="id('name')" class="field-label">{{ t('contact.fields.name') }} <span aria-hidden="true">*</span></label>
              <input
                :id="id('name')"
                v-model="fields.name"
                type="text"
                name="name"
                autocomplete="name"
                required
                class="field"
                :aria-invalid="!!errors.name"
                :aria-describedby="errors.name ? id('name-error') : undefined"
              >
              <p v-if="errors.name" :id="id('name-error')" class="field-error">
                {{ errors.name }}
              </p>
            </div>

            <div>
              <label :for="id('email')" class="field-label">{{ t('contact.fields.email') }} <span aria-hidden="true">*</span></label>
              <input
                :id="id('email')"
                v-model="fields.email"
                type="email"
                name="email"
                autocomplete="email"
                inputmode="email"
                spellcheck="false"
                required
                class="field"
                :aria-invalid="!!errors.email"
                :aria-describedby="errors.email ? id('email-error') : undefined"
              >
              <p v-if="errors.email" :id="id('email-error')" class="field-error">
                {{ errors.email }}
              </p>
            </div>

            <div>
              <label :for="id('company')" class="field-label">
                {{ t('contact.fields.company') }}
                <span class="font-normal text-ink/50">({{ t('contact.fields.companyHint') }})</span>
              </label>
              <input
                :id="id('company')"
                v-model="fields.company"
                type="text"
                name="company"
                autocomplete="organization"
                class="field"
              >
            </div>

            <div>
              <label :for="id('topic')" class="field-label">{{ t('contact.fields.topic') }}</label>
              <div class="relative">
                <select :id="id('topic')" v-model="fields.topic" name="topic" class="field appearance-none">
                  <option v-for="topic in topics" :key="topic" :value="topic">
                    {{ t(`contact.topics.${topic}`) }}
                  </option>
                </select>
                <UIcon name="i-lucide-chevron-down" class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink/60" />
              </div>
            </div>

            <div>
              <label :for="id('message')" class="field-label">{{ t('contact.fields.message') }} <span aria-hidden="true">*</span></label>
              <textarea
                :id="id('message')"
                v-model="fields.message"
                name="message"
                rows="5"
                required
                :placeholder="t('contact.fields.messagePlaceholder')"
                class="field resize-y"
                :aria-invalid="!!errors.message"
                :aria-describedby="errors.message ? id('message-error') : undefined"
              />
              <p v-if="errors.message" :id="id('message-error')" class="field-error">
                {{ errors.message }}
              </p>
            </div>

            <!-- Honeypot: off-screen for people, tempting for bots. -->
            <div class="absolute -left-[9999px]" aria-hidden="true">
              <label :for="id('website')">Website</label>
              <input :id="id('website')" v-model="fields.website" type="text" name="website" tabindex="-1" autocomplete="off">
            </div>

            <div>
              <label class="flex min-h-11 cursor-pointer items-start gap-3 text-[0.8125rem] leading-relaxed text-ink/75">
                <input
                  v-model="fields.consent"
                  type="checkbox"
                  name="consent"
                  class="check mt-0.5"
                  :aria-invalid="!!errors.consent"
                  :aria-describedby="errors.consent ? id('consent-error') : undefined"
                >
                <span>{{ t('quick.consent') }}</span>
              </label>
              <p v-if="errors.consent" :id="id('consent-error')" class="field-error">
                {{ errors.consent }}
              </p>
            </div>

            <div class="flex flex-col items-start gap-3">
              <CircleButton
                tone="light"
                type="submit"
                :label="status === 'sending' ? t('quick.sending') : t('contact.submit')"
                :disabled="status === 'sending'"
              />
              <p role="status" aria-live="polite" class="min-h-5 text-[0.8125rem]" :class="status === 'failed' ? 'text-[#c0124f]' : 'text-signal'">
                <template v-if="status === 'sent'">
                  {{ t('form.success') }}
                </template>
                <template v-else-if="status === 'failed'">
                  {{ t('form.failure', { email: SITE_EMAIL }) }}
                </template>
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.place {
  animation: place-in 800ms var(--ease-out-quart) both;
  animation-delay: calc(150ms + var(--i) * 110ms);
}

@keyframes place-in {
  from {
    opacity: 0;
    transform: translate3d(0, 0.75rem, 0);
  }
}

.field-label {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-ink);
}

.field {
  display: block;
  width: 100%;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 1px solid #cfcfd4;
  border-radius: 3px;
  background: #fff;
  color: var(--color-ink);
  font-size: 1rem;
  transition: border-color 200ms ease, box-shadow 200ms ease;
}

@media (min-width: 640px) {
  .field {
    font-size: 0.875rem;
  }
}

/* Utilities sit in a cascade layer and lose to these unlayered rules, so
   the select and the textarea get their own padding here. */
select.field {
  padding-right: 2.5rem;
}

textarea.field {
  min-height: 8rem;
  padding-block: 0.625rem;
  line-height: 1.55;
}

.field::placeholder {
  color: #8a8a90;
}

.field:hover {
  border-color: #a9a9b0;
}

.field:focus-visible {
  outline: none;
  border-color: var(--color-ink);
  box-shadow: 0 0 0 3px rgb(31 95 224 / 0.18);
}

.field[aria-invalid='true'] {
  border-color: #c0124f;
}

.field-error {
  margin-top: 0.35rem;
  font-size: 0.75rem;
  color: #c0124f;
}

.check {
  appearance: none;
  display: grid;
  place-items: center;
  width: 1rem;
  height: 1rem;
  flex: none;
  border: 1px solid #8a8a90;
  border-radius: 2px;
  background: #fff;
}

.check:checked {
  border-color: var(--color-ink);
  background: var(--color-ink);
}

.check::after {
  content: '';
  width: 0.45rem;
  height: 0.25rem;
  border-left: 1.5px solid #fff;
  border-bottom: 1.5px solid #fff;
  transform: translateY(-1px) rotate(-45deg) scale(0);
  transition: transform 220ms var(--ease-out-expo);
}

.check:checked::after {
  transform: translateY(-1px) rotate(-45deg) scale(1);
}

.check:focus-visible {
  outline: 2px solid var(--color-link);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .place {
    animation: none;
  }
}
</style>
