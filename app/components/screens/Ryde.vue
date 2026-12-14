<script setup lang="ts">
/*
 * Screens of Ryde's rider app, rebuilt from its source (colours from
 * lib/theme.tsx, copy from lib/i18n): the onboarding over its own
 * photograph, a live trip over a dark map of central Bursa (street data from
 * OpenStreetMap) and the account screen in the light theme. Sizes are in the
 * app's own points (--pt: one point of a 402-point-wide iPhone).
 */
const props = defineProps<{
  view: 'welcome' | 'trip' | 'account'
}>()

const { locale } = useI18n()

const COPY = {
  tr: {
    welcomeTitle: 'Seni bulan yolculuk',
    welcomeBody: 'Bulunduğun yerden bin. Yakındaki sürücüler isteğini saniyeler içinde görür.',
    create: 'Hesap oluştur',
    signIn: 'Zaten hesabım var',
    state: 'Sürücün yolda',
    detail: 'Sürücün alış noktasına yaklaşıyor.',
    steps: ['İstek', 'Sürücü atandı', 'Alış', 'Yolculuk'],
    live: 'Canlı · 3 sn önce güncellendi',
    pickup: 'Alış',
    dropoff: 'Varış',
    fare: 'Ücret',
    payment: 'Ödeme',
    held: 'Provizyonda',
    cancel: 'Yolculuğu iptal et',
    edit: 'Profili düzenle',
    paymentTitle: 'Ödeme',
    methods: 'Ödeme yöntemleri',
    cards: 'Visa •••• 4242 · 1 kayıtlı kart',
    preferences: 'Tercihler',
    language: 'Dil',
    appearance: 'Görünüm',
    themes: ['Sistem', 'Açık', 'Koyu'],
    tabs: ['Ana sayfa', 'Yolculuklar', 'Hesap'],
  },
  en: {
    welcomeTitle: 'A ride that finds you',
    welcomeBody: 'Get in where you are. Nearby drivers see your request within seconds.',
    create: 'Create account',
    signIn: 'I already have an account',
    state: 'Your driver is on the way',
    detail: 'Your driver is getting close to the pickup.',
    steps: ['Request', 'Driver assigned', 'Pickup', 'Trip'],
    live: 'Live · updated 3 s ago',
    pickup: 'Pickup',
    dropoff: 'Drop-off',
    fare: 'Fare',
    payment: 'Payment',
    held: 'Held',
    cancel: 'Cancel ride',
    edit: 'Edit profile',
    paymentTitle: 'Payment',
    methods: 'Payment methods',
    cards: 'Visa •••• 4242 · 1 saved card',
    preferences: 'Preferences',
    language: 'Language',
    appearance: 'Appearance',
    themes: ['System', 'Light', 'Dark'],
    tabs: ['Home', 'Rides', 'Account'],
  },
} as const

const copy = computed(() => COPY[locale.value as 'tr' | 'en'] ?? COPY.tr)
const fare = computed(() => locale.value === 'en' ? '$9.07' : '$9,07')
</script>

<template>
  <div class="ryde absolute inset-0" :class="`ryde--${props.view}`" aria-hidden="true">
    <!-- Status bar ----------------------------------------------------------- -->
    <div class="status">
      <span>9:41</span>
      <span class="status-icons">
        <UIcon name="i-lucide-signal" />
        <UIcon name="i-lucide-wifi" />
        <UIcon name="i-lucide-battery-full" />
      </span>
    </div>

    <!-- Onboarding ----------------------------------------------------------- -->
    <template v-if="view === 'welcome'">
      <img src="/images/projects/ryde-welcome.jpg" alt="" width="720" height="1067" loading="lazy" decoding="async" class="photo">
      <span class="shade" />
      <div class="welcome-top">
        <span class="logo">
          <svg viewBox="0 0 48 48" class="mark"><rect width="48" height="48" rx="14" fill="#fff" /><path d="M16 35V13.5h8.6a6.6 6.6 0 0 1 0 13.2H16" stroke="#0F1115" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><path d="M23.6 26.7 29 32.4" stroke="#0F1115" stroke-width="4.2" stroke-linecap="round" fill="none" /><circle cx="33.4" cy="36.2" r="3.1" fill="#7B93FF" /></svg>
          Ryde
        </span>
        <span class="lang"><b :class="{ on: locale !== 'en' }">TR</b><b :class="{ on: locale === 'en' }">EN</b></span>
      </div>
      <div class="welcome-copy">
        <p class="display">
          {{ copy.welcomeTitle }}
        </p>
        <p class="welcome-body">
          {{ copy.welcomeBody }}
        </p>
        <span class="dots"><i class="on" /><i /><i /></span>
        <span class="btn btn--light">{{ copy.create }}</span>
        <span class="btn btn--ghost">{{ copy.signIn }}</span>
      </div>
    </template>

    <!-- Live trip ------------------------------------------------------------ -->
    <template v-else-if="view === 'trip'">
      <img src="/images/projects/ryde-map.svg" alt="" width="402" height="874" loading="lazy" decoding="async" class="map">
      <span class="back"><UIcon name="i-lucide-arrow-left" /></span>
      <div class="sheet">
        <span class="handle" />
        <div class="row">
          <span class="pulse"><UIcon name="i-lucide-car-front" /></span>
          <span>
            <b class="title">{{ copy.state }}</b>
            <span class="muted">{{ copy.detail }}</span>
          </span>
        </div>
        <div class="steps">
          <i v-for="(step, i) in copy.steps" :key="step" :class="{ on: i <= 1 }" />
        </div>
        <div class="step-labels">
          <span v-for="(step, i) in copy.steps" :key="step" :class="{ on: i <= 1 }">{{ step }}</span>
        </div>
        <span class="live"><i />{{ copy.live }}</span>
        <div class="places">
          <span class="rail"><i class="ring" /><i class="line" /><i class="square" /></span>
          <span class="grid gap-[calc(10*var(--pt))]">
            <span><span class="muted">{{ copy.pickup }}</span>Atatürk Cd., Osmangazi</span>
            <span><span class="muted">{{ copy.dropoff }}</span><b>Çekirge Cd., Osmangazi</b></span>
          </span>
        </div>
        <p class="line-row">
          <span class="muted">{{ copy.fare }}</span><b>{{ fare }}</b>
        </p>
        <p class="line-row">
          <span class="muted">{{ copy.payment }}</span><b class="success">{{ copy.held }}</b>
        </p>
        <span class="btn btn--danger">{{ copy.cancel }}</span>
      </div>
    </template>

    <!-- Account, light theme ------------------------------------------------ -->
    <template v-else>
      <div class="account">
        <div class="row">
          <span class="avatar">US</span>
          <b class="title">Uhut Sancar</b>
        </div>
        <span class="btn btn--secondary"><UIcon name="i-lucide-pencil-line" />{{ copy.edit }}</span>

        <p class="section-title">
          {{ copy.paymentTitle }}
        </p>
        <div class="card list-row">
          <UIcon name="i-lucide-credit-card" class="row-icon" />
          <span class="flex-1"><b>{{ copy.methods }}</b><span class="muted">{{ copy.cards }}</span></span>
          <UIcon name="i-lucide-chevron-right" class="row-icon" />
        </div>

        <p class="section-title">
          {{ copy.preferences }}
        </p>
        <div class="card prefs">
          <b>{{ copy.language }}</b>
          <span class="segmented"><i :class="{ on: locale !== 'en' }">Türkçe</i><i :class="{ on: locale === 'en' }">English</i></span>
          <b class="mt-[calc(10*var(--pt))]">{{ copy.appearance }}</b>
          <span class="segmented"><i v-for="(label, i) in copy.themes" :key="label" :class="{ on: i === 1 }">{{ label }}</i></span>
        </div>
      </div>

      <nav class="tabs">
        <span v-for="(tab, i) in copy.tabs" :key="tab" :class="{ on: i === 2 }">
          <UIcon :name="['i-lucide-map', 'i-lucide-clock', 'i-lucide-circle-user-round'][i]!" />
          {{ tab }}
        </span>
      </nav>
    </template>
  </div>
</template>

<style scoped>
.ryde {
  --pt: calc(100cqw / 402);
  --bg: #0b0d10;
  --surface: #15181d;
  --ink: #f1f2f4;
  --muted: #a0a6b1;
  --border: #262b33;
  overflow: hidden;
  background: var(--bg);
  color: var(--ink);
  font-size: calc(15 * var(--pt));
  line-height: 1.35;
  letter-spacing: -0.01em;
}

.ryde--account {
  --bg: #f6f6f3;
  --surface: #fff;
  --ink: #0f1115;
  --muted: #5c6370;
  --border: #e5e5e0;
}

.status {
  position: absolute;
  z-index: 3;
  top: 0;
  inset-inline: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: calc(54 * var(--pt));
  padding: calc(6 * var(--pt)) calc(34 * var(--pt)) 0 calc(44 * var(--pt));
  font-size: calc(16 * var(--pt));
  font-weight: 600;
}

.status-icons {
  display: flex;
  gap: calc(5 * var(--pt));
  font-size: calc(17 * var(--pt));
}

.muted {
  display: block;
  color: var(--muted);
  font-size: calc(13 * var(--pt));
  font-weight: 500;
}

.title {
  display: block;
  font-size: calc(24 * var(--pt));
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: calc(8 * var(--pt));
  height: calc(54 * var(--pt));
  border-radius: calc(16 * var(--pt));
  font-size: calc(16 * var(--pt));
  font-weight: 600;
}

/* Onboarding */
.photo,
.map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgb(11 13 16 / 0.55) 0%, rgb(11 13 16 / 0) 22%, rgb(11 13 16 / 0.35) 48%, rgb(11 13 16 / 0.94) 78%);
}

.welcome-top {
  position: absolute;
  top: calc(66 * var(--pt));
  inset-inline: calc(24 * var(--pt));
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: calc(10 * var(--pt));
  font-size: calc(21 * var(--pt));
  font-weight: 800;
  letter-spacing: -0.03em;
}

.mark {
  width: calc(34 * var(--pt));
}

.lang {
  display: flex;
  padding: calc(3 * var(--pt));
  border-radius: 999px;
  background: rgb(255 255 255 / 0.16);
  font-size: calc(14 * var(--pt));
}

.lang b {
  padding: calc(8 * var(--pt)) calc(12 * var(--pt));
  border-radius: 999px;
  font-weight: 600;
}

.lang b.on {
  background: #fff;
  color: #0f1115;
}

.welcome-copy {
  position: absolute;
  inset-inline: calc(24 * var(--pt));
  bottom: calc(34 * var(--pt));
  display: grid;
}

.display {
  font-size: calc(34 * var(--pt));
  line-height: 1.18;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.welcome-body {
  margin-top: calc(12 * var(--pt));
  color: rgb(255 255 255 / 0.82);
  font-size: calc(16 * var(--pt));
}

.dots {
  display: flex;
  gap: calc(6 * var(--pt));
  margin: calc(30 * var(--pt)) 0 calc(20 * var(--pt));
}

.dots i {
  width: calc(24 * var(--pt));
  height: calc(4 * var(--pt));
  border-radius: 2px;
  background: rgb(255 255 255 / 0.35);
}

.dots i.on {
  background: #fff;
}

.btn--light {
  background: #fff;
  color: #0f1115;
}

.btn--ghost {
  margin-top: calc(12 * var(--pt));
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.36);
}

/* Live trip */
.back {
  position: absolute;
  z-index: 2;
  top: calc(62 * var(--pt));
  left: calc(16 * var(--pt));
  display: grid;
  place-items: center;
  width: calc(44 * var(--pt));
  height: calc(44 * var(--pt));
  border-radius: 50%;
  background: var(--surface);
  font-size: calc(20 * var(--pt));
  box-shadow: 0 6px 16px rgb(0 0 0 / 0.5);
}

.sheet {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  padding: 0 calc(20 * var(--pt)) calc(34 * var(--pt));
  border-radius: calc(24 * var(--pt)) calc(24 * var(--pt)) 0 0;
  background: var(--surface);
  box-shadow: 0 -6px 16px rgb(0 0 0 / 0.5);
}

.handle {
  display: block;
  width: calc(40 * var(--pt));
  height: calc(4 * var(--pt));
  margin: calc(10 * var(--pt)) auto calc(14 * var(--pt));
  border-radius: 2px;
  background: #353b45;
}

.row {
  display: flex;
  align-items: center;
  gap: calc(14 * var(--pt));
}

.pulse {
  display: grid;
  flex: none;
  place-items: center;
  width: calc(52 * var(--pt));
  height: calc(52 * var(--pt));
  border-radius: 50%;
  background: #101317;
  font-size: calc(25 * var(--pt));
}

.steps {
  display: flex;
  gap: calc(4 * var(--pt));
  margin-top: calc(18 * var(--pt));
}

.steps i {
  flex: 1;
  height: calc(4 * var(--pt));
  border-radius: 2px;
  background: var(--border);
}

.steps i.on {
  background: var(--ink);
}

.step-labels {
  display: flex;
  margin-top: calc(6 * var(--pt));
  color: #767d88;
  font-size: calc(11 * var(--pt));
  font-weight: 600;
}

.step-labels span {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.step-labels .on {
  color: var(--ink);
}

.live {
  display: inline-flex;
  align-items: center;
  gap: calc(8 * var(--pt));
  margin-top: calc(16 * var(--pt));
  padding: calc(8 * var(--pt)) calc(12 * var(--pt));
  border-radius: 999px;
  background: #12281e;
  color: #4cc38a;
  font-size: calc(13 * var(--pt));
  font-weight: 500;
}

.live i {
  width: calc(8 * var(--pt));
  height: calc(8 * var(--pt));
  border-radius: 50%;
  background: currentColor;
}

.places {
  display: flex;
  gap: calc(12 * var(--pt));
  margin: calc(18 * var(--pt)) 0 calc(8 * var(--pt));
}

.rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: calc(6 * var(--pt));
}

.ring {
  width: calc(10 * var(--pt));
  height: calc(10 * var(--pt));
  border: calc(2.5 * var(--pt)) solid var(--ink);
  border-radius: 50%;
}

.line {
  flex: 1;
  width: 2px;
  margin: calc(3 * var(--pt)) 0;
  background: #353b45;
}

.square {
  width: calc(10 * var(--pt));
  height: calc(10 * var(--pt));
  background: var(--ink);
}

.line-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: calc(46 * var(--pt));
  border-top: 1px solid var(--border);
}

.line-row .muted {
  font-size: calc(15 * var(--pt));
}

.success {
  color: #4cc38a;
}

.btn--danger {
  margin-top: calc(14 * var(--pt));
  background: #2e1714;
  color: #f0806f;
}

/* Account */
.account {
  position: absolute;
  inset: calc(54 * var(--pt)) 0 auto;
  padding: calc(20 * var(--pt)) calc(20 * var(--pt)) 0;
}

.avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: calc(64 * var(--pt));
  height: calc(64 * var(--pt));
  border-radius: 50%;
  background: #e7ecfb;
  color: #2350d6;
  font-size: calc(22 * var(--pt));
  font-weight: 700;
}

.btn--secondary {
  height: calc(46 * var(--pt));
  margin-top: calc(18 * var(--pt));
  background: #efefea;
  font-size: calc(15 * var(--pt));
}

.section-title {
  margin: calc(26 * var(--pt)) 0 calc(8 * var(--pt)) calc(4 * var(--pt));
  color: var(--muted);
  font-size: calc(13 * var(--pt));
  font-weight: 600;
}

.card {
  border-radius: calc(16 * var(--pt));
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--border);
}

.list-row {
  display: flex;
  align-items: center;
  gap: calc(14 * var(--pt));
  padding: calc(14 * var(--pt)) calc(16 * var(--pt));
}

.list-row b {
  display: block;
  font-weight: 600;
}

.row-icon {
  flex: none;
  font-size: calc(22 * var(--pt));
  color: var(--muted);
}

.prefs {
  display: grid;
  gap: calc(10 * var(--pt));
  padding: calc(16 * var(--pt));
}

.prefs b {
  font-weight: 600;
}

.segmented {
  display: flex;
  padding: calc(3 * var(--pt));
  border-radius: calc(12 * var(--pt));
  background: #edede8;
  font-size: calc(14 * var(--pt));
  font-weight: 600;
  font-style: normal;
}

.segmented i {
  flex: 1;
  padding: calc(8 * var(--pt)) 0;
  border-radius: calc(10 * var(--pt));
  color: var(--muted);
  font-style: normal;
  text-align: center;
}

.segmented i.on {
  background: #fff;
  color: var(--ink);
  box-shadow: 0 1px 3px rgb(15 17 21 / 0.12);
}

.tabs {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  display: flex;
  justify-content: space-around;
  padding: calc(10 * var(--pt)) 0 calc(30 * var(--pt));
  border-top: 1px solid var(--border);
  background: var(--surface);
  color: #80868f;
  font-size: calc(11 * var(--pt));
  font-weight: 600;
}

.tabs span {
  display: grid;
  justify-items: center;
  gap: calc(4 * var(--pt));
}

.tabs svg {
  font-size: calc(24 * var(--pt));
}

.tabs .on {
  color: var(--ink);
}
</style>
