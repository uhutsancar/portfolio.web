<script setup lang="ts">
/*
 * A miniature of the Velora back office: one order's integration events
 * light up one after another (the real event names from the services), on
 * a loop. Each step only fades and slides; nothing reflows.
 */
const { locale } = useI18n()

const COPY = {
  tr: {
    nav: ['Panel', 'Siparişler', 'Ürünler', 'Kampanyalar', 'Müşteriler'],
    order: 'Sipariş #10482',
    status: 'Ödendi',
    flow: 'Olay akışı',
    items: 'Ürünler',
    total: 'Toplam',
    lines: [['Keten gömlek', '2 × ₺1.290'], ['Deri kemer', '1 × ₺740']],
  },
  en: {
    nav: ['Overview', 'Orders', 'Products', 'Campaigns', 'Customers'],
    order: 'Order #10482',
    status: 'Paid',
    flow: 'Event flow',
    items: 'Items',
    total: 'Total',
    lines: [['Linen shirt', '2 × ₺1,290'], ['Leather belt', '1 × ₺740']],
  },
} as const

const copy = computed(() => COPY[locale.value as 'tr' | 'en'] ?? COPY.tr)

const EVENTS = [
  { name: 'OrderCreated', service: 'Basket' },
  { name: 'OrderStarted', service: 'Order' },
  { name: 'StockReservationConfirmed', service: 'Catalog' },
  { name: 'OrderPaymentSuccess', service: 'Payment' },
  { name: 'OrderPaid', service: 'Order' },
]
</script>

<template>
  <div class="vl absolute inset-0 grid text-[#2b2f38]" aria-hidden="true">
    <aside class="vl-side flex flex-col gap-[1.2cqh]">
      <p class="mb-[2cqh] flex items-center gap-[0.8cqw] font-bold text-[#11131a]">
        <span class="vl-logo" />
        Velora
      </p>
      <span v-for="(item, i) in copy.nav" :key="item" class="vl-nav" :class="{ 'is-on': i === 1 }">{{ item }}</span>
    </aside>

    <main class="vl-main flex flex-col gap-[2cqh]">
      <header class="flex items-center justify-between">
        <p class="text-[2.1cqw] font-semibold text-[#11131a]">
          {{ copy.order }}
        </p>
        <span class="vl-chip">{{ copy.status }}</span>
      </header>

      <div class="grid flex-1 grid-cols-[1.5fr_1fr] gap-[1.4cqw]">
        <section class="vl-card">
          <p class="vl-title">
            {{ copy.flow }}
          </p>
          <ol class="relative grid gap-[1.6cqh]">
            <li
              v-for="(event, i) in EVENTS"
              :key="event.name"
              class="vl-step flex items-center gap-[1cqw]"
              :style="{ '--i': i }"
            >
              <span class="vl-dot" />
              <span class="flex-1 truncate font-medium text-[#11131a]">{{ event.name }}</span>
              <span class="vl-svc">{{ event.service }}</span>
            </li>
          </ol>
        </section>

        <section class="vl-card flex flex-col">
          <p class="vl-title">
            {{ copy.items }}
          </p>
          <ul class="grid gap-[1.4cqh]">
            <li v-for="line in copy.lines" :key="line[0]" class="flex items-center gap-[0.8cqw]">
              <span class="vl-thumb" />
              <span class="flex-1">
                <span class="block font-medium text-[#11131a]">{{ line[0] }}</span>
                <span class="text-[#6b7180]">{{ line[1] }}</span>
              </span>
            </li>
          </ul>
          <p class="mt-auto flex justify-between border-t border-[#e7e8ec] pt-[1.4cqh] font-semibold text-[#11131a]">
            <span>{{ copy.total }}</span>
            <span class="tabular">₺3.320</span>
          </p>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.vl {
  grid-template-columns: 19cqw 1fr;
  background: #f4f5f8;
  font-size: 1.55cqw;
  line-height: 1.3;
}

.vl-side {
  padding: 2.4cqh 1.6cqw;
  background: #fff;
  border-right: 1px solid #e7e8ec;
}

.vl-logo {
  width: 2cqw;
  height: 2cqw;
  border-radius: 0.5cqw;
  background: linear-gradient(135deg, #ff7a45, #d9820b);
}

.vl-nav {
  padding: 0.8cqh 0.9cqw;
  border-radius: 0.6cqw;
  color: #6b7180;
}

.vl-nav.is-on {
  background: #eef1ff;
  color: #3a4bd8;
  font-weight: 600;
}

.vl-main {
  padding: 2.4cqh 2cqw;
}

.vl-chip {
  padding: 0.4cqh 1cqw;
  border-radius: 999px;
  background: #e3f6ea;
  color: #17923a;
  font-weight: 600;
  font-size: 1.35cqw;
}

.vl-card {
  padding: 2cqh 1.4cqw;
  border-radius: 1cqw;
  background: #fff;
  border: 1px solid #e7e8ec;
}

.vl-title {
  margin-bottom: 1.8cqh;
  font-weight: 600;
  color: #6b7180;
}

.vl-step {
  --cycle: 7s;
  opacity: 0.3;
  animation: vl-step var(--cycle) var(--ease-out-quart) infinite;
  animation-delay: calc(var(--i) * 0.7s);
}

.vl-dot {
  width: 1.3cqw;
  height: 1.3cqw;
  border-radius: 50%;
  background: #17923a;
  box-shadow: 0 0 0 0.4cqw #e3f6ea;
}

.vl-svc {
  padding: 0.2cqh 0.7cqw;
  border-radius: 0.5cqw;
  background: #f4f5f8;
  color: #6b7180;
  font-size: 1.3cqw;
}

.vl-thumb {
  width: 4cqw;
  height: 4cqw;
  border-radius: 0.6cqw;
  background: linear-gradient(135deg, #e9dfd2, #c9b8a2);
}

/* Each event lights up in turn, holds, and the whole flow resets. */
@keyframes vl-step {
  0% {
    opacity: 0.3;
    transform: translate3d(-0.6cqw, 0, 0);
  }

  8%,
  70% {
    opacity: 1;
    transform: none;
  }

  80%,
  100% {
    opacity: 0.3;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vl-step {
    animation: none;
    opacity: 1;
  }
}
</style>
