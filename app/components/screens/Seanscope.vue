<script lang="ts">
// A deterministic price walk, so the server and the browser draw the same
// chart. Seeded once at module load; the symbols are ones Seanscope seeds.
function walk(seed: number, count: number, start: number) {
  let s = seed
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }

  const candles: { o: number, h: number, l: number, c: number }[] = []
  let price = start

  for (let i = 0; i < count; i++) {
    const drift = (rand() - 0.47) * 2.4
    const o = price
    const c = Math.max(1, price + drift)
    const h = Math.max(o, c) + rand() * 1.1
    const l = Math.min(o, c) - rand() * 1.1
    candles.push({ o, h, l, c })
    price = c
  }

  return candles
}

const CANDLES = walk(7, 46, 312)
const MIN = Math.min(...CANDLES.map(c => c.l))
const MAX = Math.max(...CANDLES.map(c => c.h))
const W = 460
const H = 220
const y = (v: number) => H - ((v - MIN) / (MAX - MIN)) * (H - 16) - 8
const LAST = CANDLES[CANDLES.length - 1]!

const BARS = CANDLES.map((c, i) => ({
  x: 6 + i * ((W - 30) / CANDLES.length),
  up: c.c >= c.o,
  top: y(Math.max(c.o, c.c)),
  height: Math.max(1.2, Math.abs(y(c.o) - y(c.c))),
  wickTop: y(c.h),
  wickBottom: y(c.l),
}))

const WATCH = [
  { symbol: 'THYAO', price: LAST.c.toFixed(2), change: 1.84 },
  { symbol: 'GARAN', price: '128.40', change: -0.62 },
  { symbol: 'SISE', price: '41.06', change: 0.37 },
  { symbol: 'AAPL', price: '229.87', change: 0.91 },
  { symbol: 'MSFT', price: '441.12', change: -0.28 },
  { symbol: 'NVDA', price: '178.35', change: 2.46 },
]
</script>

<script setup lang="ts">
/*
 * A miniature of the Seanscope terminal: a watchlist, a live candlestick
 * chart and an order form. Only the last candle and the live dot move.
 */
const { locale } = useI18n()

const COPY = {
  tr: { watch: 'İzleme listesi', order: 'Emir formu', buy: 'Al', sell: 'Sat', qty: 'Adet', limit: 'Limit', balance: 'Sanal bakiye', live: 'Canlı', place: 'Emri gönder', positions: 'Pozisyonlar' },
  en: { watch: 'Watchlist', order: 'Order form', buy: 'Buy', sell: 'Sell', qty: 'Quantity', limit: 'Limit', balance: 'Paper balance', live: 'Live', place: 'Place order', positions: 'Positions' },
} as const

const copy = computed(() => COPY[locale.value as 'tr' | 'en'] ?? COPY.tr)
</script>

<template>
  <div class="ss absolute inset-0 flex flex-col text-[#c9ccd3]" aria-hidden="true">
    <div class="ss-bar flex items-center justify-between">
      <span class="flex items-center gap-[0.8cqw] font-semibold text-[#eef0f3]">
        <span class="ss-logo" />
        Seanscope
      </span>
      <span class="flex items-center gap-[2cqw]">
        <span class="ss-tab is-on">BIST</span>
        <span class="ss-tab">US</span>
        <span class="flex items-center gap-[0.6cqw] text-[#8cf21a]"><span class="ss-live" />{{ copy.live }}</span>
      </span>
    </div>

    <div class="ss-body grid flex-1">
      <section class="ss-panel">
        <p class="ss-title">
          {{ copy.watch }}
        </p>
        <ul class="grid gap-[1.1cqh]">
          <li v-for="(row, i) in WATCH" :key="row.symbol" class="ss-row flex items-center justify-between" :class="{ 'is-on': i === 0 }">
            <span class="font-semibold text-[#eef0f3]">{{ row.symbol }}</span>
            <span class="tabular">{{ row.price }}</span>
            <span class="tabular" :class="row.change >= 0 ? 'text-[#34d27b]' : 'text-[#ff5d6c]'">{{ row.change >= 0 ? '+' : '' }}{{ row.change.toFixed(2) }}%</span>
          </li>
        </ul>
      </section>

      <section class="ss-panel flex flex-col">
        <p class="ss-title flex justify-between">
          <span>THYAO 1m</span>
          <span class="tabular text-[#34d27b]">{{ LAST.c.toFixed(2) }}</span>
        </p>
        <svg class="mt-[1cqh] w-full flex-1" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none">
          <g stroke="#1f232b" stroke-width="1">
            <line v-for="n in 4" :key="n" x1="0" :x2="W" :y1="n * H / 5" :y2="n * H / 5" />
          </g>
          <g v-for="(bar, i) in BARS" :key="i" :class="{ 'ss-last': i === BARS.length - 1 }">
            <line :x1="bar.x + 3" :x2="bar.x + 3" :y1="bar.wickTop" :y2="bar.wickBottom" :stroke="bar.up ? '#34d27b' : '#ff5d6c'" stroke-width="1" />
            <rect :x="bar.x" :y="bar.top" width="6" :height="bar.height" :fill="bar.up ? '#34d27b' : '#ff5d6c'" />
          </g>
          <line x1="0" :x2="W" :y1="y(LAST.c)" :y2="y(LAST.c)" stroke="#34d27b" stroke-dasharray="3 4" stroke-width="1" opacity="0.6" />
        </svg>
        <div class="ss-positions mt-[1.2cqh] flex justify-between border-t border-[#1f232b] pt-[1cqh]">
          <span>{{ copy.positions }}</span>
          <span class="tabular">THYAO 120 <span class="text-[#34d27b]">+412.80</span></span>
        </div>
      </section>

      <section class="ss-panel flex flex-col gap-[1.4cqh]">
        <p class="ss-title">
          {{ copy.order }}
        </p>
        <div class="grid grid-cols-2 gap-[0.6cqw]">
          <span class="ss-btn bg-[#123d27] text-[#34d27b]">{{ copy.buy }}</span>
          <span class="ss-btn bg-[#1a1d23]">{{ copy.sell }}</span>
        </div>
        <span class="ss-field"><span>{{ copy.qty }}</span><span class="tabular text-[#eef0f3]">120</span></span>
        <span class="ss-field"><span>{{ copy.limit }}</span><span class="tabular text-[#eef0f3]">{{ LAST.c.toFixed(2) }}</span></span>
        <span class="ss-btn mt-auto bg-[#1f9d57] text-white">{{ copy.place }}</span>
        <span class="ss-field"><span>{{ copy.balance }}</span><span class="tabular text-[#eef0f3]">₺100.000</span></span>
      </section>
    </div>
  </div>
</template>

<style scoped>
.ss {
  background: #0b0d11;
  font-size: 1.55cqw;
  line-height: 1.25;
}

.ss-bar {
  height: 7cqh;
  padding-inline: 1.6cqw;
  border-bottom: 1px solid #1a1e25;
}

.ss-logo {
  width: 1.8cqw;
  height: 1.8cqw;
  border-radius: 0.4cqw;
  background: linear-gradient(135deg, #16c6f4, #5a2fd6);
}

.ss-tab {
  padding: 0.3cqh 0.8cqw;
  border-radius: 0.5cqw;
  color: #8d93a0;
}

.ss-tab.is-on {
  background: #1a1e25;
  color: #eef0f3;
}

.ss-live {
  width: 0.8cqw;
  height: 0.8cqw;
  border-radius: 50%;
  background: currentColor;
  animation: ss-pulse 1.6s ease-in-out infinite;
}

.ss-body {
  grid-template-columns: 24cqw 1fr 21cqw;
  gap: 0.8cqw;
  padding: 0.8cqw;
}

.ss-panel {
  padding: 1.4cqh 1.2cqw;
  border-radius: 0.8cqw;
  background: #11141a;
  border: 1px solid #1a1e25;
}

.ss-title {
  margin-bottom: 1.4cqh;
  font-size: 1.4cqw;
  font-weight: 600;
  color: #8d93a0;
}

.ss-row {
  padding: 0.5cqh 0.5cqw;
  border-radius: 0.4cqw;
}

.ss-row.is-on {
  background: #1a1e25;
}

.ss-btn {
  display: grid;
  place-items: center;
  height: 5cqh;
  border-radius: 0.6cqw;
  font-weight: 600;
}

.ss-field {
  display: flex;
  justify-content: space-between;
  padding: 0.9cqh 0.8cqw;
  border-radius: 0.6cqw;
  background: #0b0d11;
  border: 1px solid #1a1e25;
}

.ss-positions {
  font-size: 1.35cqw;
}

/* The forming candle breathes like a live bar. */
.ss-last {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: ss-candle 2.4s ease-in-out infinite alternate;
}

@keyframes ss-candle {
  to {
    transform: scaleY(0.55);
  }
}

@keyframes ss-pulse {
  50% {
    opacity: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ss-live,
  .ss-last {
    animation: none;
  }
}
</style>
