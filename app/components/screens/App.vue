<script lang="ts">
/*
 * Interface designs for the projects that have no screen of their own in
 * this site: one layout per kind of product (an admin dashboard, a budget
 * app, a CV analyser, a chat, a store...). Each is drawn in HTML and laid out
 * in container units, so it stays sharp at any size inside a laptop or phone.
 */
export type ScreenKind
  = | 'dashboard' | 'finance' | 'document' | 'chat' | 'shop' | 'library'
    | 'media' | 'cms' | 'feed' | 'auth' | 'landing' | 'ride'

// Deterministic chart paths so server and client render the same markup.
function wave(seed: number, points = 24, w = 300, h = 90) {
  let v = 0.5
  let x = seed * 9301 + 49297
  const ys: number[] = []
  for (let i = 0; i < points; i++) {
    x = (x * 9301 + 49297) % 233280
    v = Math.min(0.92, Math.max(0.12, v + (x / 233280 - 0.42) * 0.22))
    ys.push(h - v * h)
  }
  const step = w / (points - 1)
  const line = ys.map((y, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)} ${y.toFixed(1)}`).join('')
  return { line, area: `${line}L${w} ${h}L0 ${h}Z` }
}

const CHART = wave(3)
const BARS = [42, 68, 51, 80, 63, 92, 58]
</script>

<script setup lang="ts">
defineProps<{
  kind: ScreenKind
  name: string
}>()
</script>

<template>
  <div class="app absolute inset-0 overflow-hidden" :class="`app--${kind}`" aria-hidden="true">
    <!-- Admin dashboard -->
    <template v-if="kind === 'dashboard'">
      <aside class="side">
        <b class="brand"><i class="dot bg-cyan" />{{ name }}</b>
        <span v-for="(item, i) in ['Overview', 'Customers', 'Inbox', 'Reports', 'Settings']" :key="item" class="nav" :class="{ on: i === 0 }">{{ item }}</span>
      </aside>
      <main class="main">
        <div class="bar">
          <b>Overview</b><span class="pill">Last 30 days</span>
        </div>
        <div class="kpis">
          <div v-for="k in [['Revenue', '$48.2k', '+12.4%'], ['Customers', '3,481', '+4.1%'], ['Orders', '1,209', '+8.9%'], ['Conversion', '3.4%', '+0.6%']]" :key="k[0]" class="kpi">
            <small>{{ k[0] }}</small><b>{{ k[1] }}</b><em class="up">{{ k[2] }}</em>
          </div>
        </div>
        <div class="panel chart">
          <small>Revenue</small>
          <svg viewBox="0 0 300 90" preserveAspectRatio="none">
            <defs>
              <linearGradient id="dash-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#16c6f4" stop-opacity="0.45" />
                <stop offset="1" stop-color="#16c6f4" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path :d="CHART.area" fill="url(#dash-fill)" />
            <path :d="CHART.line" fill="none" stroke="#16c6f4" stroke-width="1.6" vector-effect="non-scaling-stroke" />
          </svg>
        </div>
        <div class="panel rows">
          <span v-for="r in [['Ayşe K.', 'Pro plan', '$240'], ['Mert D.', 'Starter', '$48'], ['Elif T.', 'Team', '$520']]" :key="r[0]" class="row">
            <i class="avatar" />{{ r[0] }}<small>{{ r[1] }}</small><b>{{ r[2] }}</b>
          </span>
        </div>
      </main>
    </template>

    <!-- Budget app -->
    <template v-else-if="kind === 'finance'">
      <aside class="side">
        <b class="brand"><i class="dot bg-violet" />{{ name }}</b>
        <span v-for="(item, i) in ['Dashboard', 'Transactions', 'Categories', 'Reports']" :key="item" class="nav" :class="{ on: i === 0 }">{{ item }}</span>
      </aside>
      <main class="main">
        <div class="bar">
          <b>Good morning</b><span class="pill pill--accent">+ Add transaction</span>
        </div>
        <div class="kpis kpis--3">
          <div class="kpi kpi--accent">
            <small>Balance</small><b>₺24,860</b><em>December</em>
          </div>
          <div class="kpi">
            <small>Income</small><b>₺38,500</b><em class="up">+6%</em>
          </div>
          <div class="kpi">
            <small>Expenses</small><b>₺13,640</b><em class="down">-3%</em>
          </div>
        </div>
        <div class="split">
          <div class="panel bars">
            <small>Spending by month</small>
            <div class="bar-row">
              <i v-for="(b, i) in BARS" :key="i" :style="{ height: `${b}%` }" />
            </div>
          </div>
          <div class="panel rows">
            <span v-for="r in [['Groceries', '-₺420', '#ff4aa3'], ['Salary', '+₺38,500', '#8cf21a'], ['Transport', '-₺180', '#16c6f4'], ['Rent', '-₺9,000', '#f5a524']]" :key="r[0]" class="row">
              <i class="avatar" :style="{ background: r[2] }" />{{ r[0] }}<b>{{ r[1] }}</b>
            </span>
          </div>
        </div>
      </main>
    </template>

    <!-- CV analyser -->
    <template v-else-if="kind === 'document'">
      <main class="main main--full">
        <div class="bar">
          <b><i class="dot bg-signal" />{{ name }}</b><span class="pill pill--accent">Analyse CV</span>
        </div>
        <div class="split split--doc">
          <div class="paper">
            <b>Software Engineer</b>
            <small>Experience, education, skills</small>
            <i v-for="n in 14" :key="n" class="line" :style="{ width: `${60 + ((n * 37) % 40)}%` }" />
          </div>
          <div class="panel">
            <div class="score">
              <span class="ring" /><b>82</b><small>ATS score</small>
            </div>
            <small>Matched keywords</small>
            <div class="chips">
              <span v-for="c in ['TypeScript', 'React', 'REST', 'Docker', 'SQL']" :key="c" class="chip">{{ c }}</span>
            </div>
            <small>Suggestions</small>
            <span v-for="s in ['Quantify your impact', 'Add a summary line', 'List cloud experience']" :key="s" class="tip">{{ s }}</span>
          </div>
        </div>
      </main>
    </template>

    <!-- Chat -->
    <template v-else-if="kind === 'chat'">
      <aside class="side side--wide">
        <b class="brand"><i class="dot bg-cyan" />{{ name }}</b>
        <span v-for="(c, i) in [['Deniz', 'Online'], ['Selin', 'Online'], ['Arda', 'Online'], ['Ece', 'Last seen 2h']]" :key="c[0]" class="convo" :class="{ on: i === 0 }">
          <i class="avatar" /><b>{{ c[0] }}</b><small>{{ c[1] }}</small>
        </span>
      </aside>
      <main class="main">
        <div class="bar">
          <b>Deniz</b><span class="pill">Online</span>
        </div>
        <div class="thread">
          <span class="msg">Are you joining the review at 3?</span>
          <span class="msg me">Yes, I'll bring the new screens</span>
          <span class="msg">Great, see you there</span>
          <span class="typing"><i /><i /><i /></span>
        </div>
        <div class="input">
          Write a message<span class="send" />
        </div>
      </main>
    </template>

    <!-- Store -->
    <template v-else-if="kind === 'shop' || kind === 'library'">
      <main class="main main--full">
        <div class="bar">
          <b><i class="dot" :class="kind === 'shop' ? 'bg-amber' : 'bg-link'" />{{ name }}</b>
          <span class="search">{{ kind === 'shop' ? 'Search products' : 'Search exercises' }}</span>
          <span class="pill">{{ kind === 'shop' ? 'Cart (2)' : 'Favourites' }}</span>
        </div>
        <div class="chips">
          <span v-for="(c, i) in (kind === 'shop' ? ['All', 'Phones', 'Laptops', 'Audio', 'Home'] : ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms'])" :key="c" class="chip" :class="{ on: i === 0 }">{{ c }}</span>
        </div>
        <div class="grid4">
          <div v-for="(item, i) in (kind === 'shop' ? [['Wireless headphones', '$129'], ['Smart watch', '$249'], ['Laptop stand', '$39'], ['Desk lamp', '$59']] : [['Push-up', 'Bodyweight'], ['Bench press', 'Barbell'], ['Dumbbell fly', 'Dumbbell'], ['Cable crossover', 'Cable']])" :key="item[0]" class="card">
            <span class="thumb" :style="{ '--h': `${200 + i * 40}` }" />
            <b>{{ item[0] }}</b>
            <small>{{ item[1] }}</small>
          </div>
        </div>
      </main>
    </template>

    <!-- Film discovery -->
    <template v-else-if="kind === 'media'">
      <main class="main main--full">
        <div class="bar">
          <b><i class="dot bg-lime" />{{ name }}</b><span class="search">Search films</span><span class="pill">Favourites</span>
        </div>
        <div class="hero-card">
          <b>Night Train</b><small>Drama, 2h 04m, rated 8.1</small><span class="pill pill--accent">Add to list</span>
        </div>
        <small class="label">Popular this week</small>
        <div class="posters">
          <span v-for="n in 6" :key="n" class="poster" :style="{ '--h': `${(n * 47) % 360}` }" />
        </div>
      </main>
    </template>

    <!-- Content editor -->
    <template v-else-if="kind === 'cms'">
      <aside class="side">
        <b class="brand"><i class="dot bg-signal" />{{ name }}</b>
        <span v-for="(f, i) in ['index.yml', 'about.md', 'blog/', 'hello-world.md', 'projects.yml']" :key="f" class="nav" :class="{ on: i === 3 }">{{ f }}</span>
      </aside>
      <main class="main">
        <div class="bar">
          <b>hello-world.md</b><span class="pill pill--accent">Publish</span>
        </div>
        <div class="split">
          <div class="panel code">
            <span class="k">---</span><span><em>title:</em> Hello world</span><span><em>date:</em> 2026-11-02</span><span class="k">---</span>
            <span># Writing in the browser</span><span>Edit Markdown and YAML,</span><span>preview it live.</span>
          </div>
          <div class="panel preview">
            <b>Writing in the browser</b>
            <i v-for="n in 6" :key="n" class="line" :style="{ width: `${55 + ((n * 29) % 45)}%` }" />
          </div>
        </div>
      </main>
    </template>

    <!-- Social feed -->
    <template v-else-if="kind === 'feed'">
      <aside class="side">
        <b class="brand"><i class="dot bg-link" />{{ name }}</b>
        <span v-for="(item, i) in ['Home', 'Explore', 'Notifications', 'Messages', 'Profile']" :key="item" class="nav" :class="{ on: i === 0 }">{{ item }}</span>
      </aside>
      <main class="main">
        <div class="bar">
          <b>Home</b><span class="pill">For you</span>
        </div>
        <div v-for="(p, i) in [['Deniz', 'Virtualised timelines keep scrolling smooth.'], ['Selin', 'New workout logged, 5 x 5 squats.'], ['Arda', 'Modals built with Headless UI.']]" :key="p[0]" class="post">
          <i class="avatar" :style="{ background: ['#ff4aa3', '#8cf21a', '#16c6f4'][i] }" />
          <div><b>{{ p[0] }}</b><span>{{ p[1] }}</span><small>12 replies, 48 likes</small></div>
        </div>
      </main>
    </template>

    <!-- Sign-in -->
    <template v-else-if="kind === 'auth'">
      <main class="main main--full main--center">
        <div class="login">
          <b><i class="dot bg-[#dd0031]" />{{ name }}</b>
          <small>Sign in to continue</small>
          <span class="field">Email</span>
          <span class="field">Password</span>
          <span class="btn">Sign in</span>
          <small>Protected routes with refresh tokens</small>
        </div>
      </main>
    </template>

    <!-- Product page -->
    <template v-else-if="kind === 'landing'">
      <main class="main main--full">
        <div class="bar bar--center">
          <span v-for="item in ['Store', 'Laptops', 'Tablets', 'Phones', 'Watch', 'Support']" :key="item">{{ item }}</span>
        </div>
        <div class="product">
          <b>Designed to be Pro</b>
          <small>Light, fast and made to last</small>
          <div class="links">
            <span class="btn">Buy</span><span class="ghost">Learn more</span>
          </div>
          <span class="device" />
        </div>
      </main>
    </template>

    <!-- Ride hailing (phone) -->
    <template v-else-if="kind === 'ride'">
      <div class="map">
        <svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice">
          <path d="M-5 30 L105 18 M-5 70 L105 82 M20 -5 L34 125 M70 -5 L58 125 M-5 105 L105 95" stroke="#2c2f3a" stroke-width="4" fill="none" />
          <path d="M28 44 L32 72 L62 76 L66 40" stroke="#16c6f4" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="28" cy="44" r="3" fill="#fff" /><circle cx="66" cy="40" r="3.4" fill="#8cf21a" />
        </svg>
      </div>
      <div class="sheet">
        <b>Where to?</b>
        <span v-for="(r, i) in [['Comfort', '4 min', '₺185'], ['XL', '7 min', '₺240']]" :key="r[0]" class="ride" :class="{ on: i === 0 }">
          <i class="car" /><span>{{ r[0] }}<small>{{ r[1] }}</small></span><b>{{ r[2] }}</b>
        </span>
        <span class="btn">Confirm ride</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* Shared ---------------------------------------------------------------- */
.app {
  display: flex;
  font-size: 1.6cqw;
  line-height: 1.3;
  color: #e9eaf0;
  background: #0d1020;
}

.app :is(b, small, em, span) {
  font-style: normal;
}

.app small {
  font-size: 0.78em;
  opacity: 0.6;
}

.dot {
  display: inline-block;
  width: 0.7em;
  height: 0.7em;
  margin-right: 0.5em;
  border-radius: 0.2em;
  vertical-align: -0.05em;
}

.side {
  display: flex;
  flex-direction: column;
  gap: 0.35em;
  width: 17%;
  padding: 1.4em 1em;
  border-right: 1px solid rgb(255 255 255 / 0.07);
}

.side--wide {
  width: 28%;
}

.brand {
  margin-bottom: 1em;
  font-size: 1.1em;
}

.nav {
  padding: 0.45em 0.6em;
  border-radius: 0.4em;
  opacity: 0.65;
}

.nav.on {
  background: rgb(255 255 255 / 0.08);
  opacity: 1;
}

.main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1em;
  min-width: 0;
  padding: 1.4em 1.6em;
}

.main--center {
  align-items: center;
  justify-content: center;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
  font-size: 1.15em;
}

.bar--center {
  justify-content: center;
  gap: 2.4em;
  font-size: 0.85em;
  opacity: 0.75;
}

.pill {
  padding: 0.35em 0.8em;
  border-radius: 99px;
  background: rgb(255 255 255 / 0.08);
  font-size: 0.75em;
}

.pill--accent {
  background: var(--accent);
  color: #fff;
}

.search {
  flex: 1;
  padding: 0.45em 0.9em;
  border-radius: 99px;
  background: rgb(255 255 255 / 0.07);
  font-size: 0.75em;
  opacity: 0.7;
}

.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.8em;
}

.kpis--3 {
  grid-template-columns: 1.3fr 1fr 1fr;
}

.kpi,
.panel {
  padding: 0.9em 1em;
  border-radius: 0.7em;
  background: rgb(255 255 255 / 0.05);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06);
}

.kpi {
  display: grid;
  gap: 0.2em;
}

.kpi b {
  font-size: 1.45em;
}

.kpi--accent {
  background: var(--accent);
  color: #fff;
}

.up {
  color: #5fdc6a;
  font-size: 0.75em;
}

.down {
  color: #ff6b8b;
  font-size: 0.75em;
}

.chart {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chart svg {
  flex: 1;
  width: 100%;
  margin-top: 0.6em;
}

.rows {
  display: grid;
  gap: 0.55em;
}

.row {
  display: flex;
  align-items: center;
  gap: 0.6em;
}

.row small {
  margin-left: auto;
}

.row b {
  margin-left: auto;
}

.row small + b {
  margin-left: 1.2em;
}

.avatar {
  flex: none;
  width: 1.7em;
  height: 1.7em;
  border-radius: 50%;
  background: linear-gradient(135deg, #5a2fd6, #16c6f4);
}

.split {
  display: grid;
  flex: 1;
  grid-template-columns: 1.4fr 1fr;
  gap: 1em;
  min-height: 0;
}

.bars {
  display: flex;
  flex-direction: column;
}

.bar-row {
  display: flex;
  flex: 1;
  align-items: flex-end;
  gap: 6%;
  padding-top: 1em;
}

.bar-row i {
  flex: 1;
  border-radius: 0.3em 0.3em 0 0;
  background: linear-gradient(180deg, var(--accent), color-mix(in oklab, var(--accent) 40%, transparent));
}

.line {
  display: block;
  height: 0.45em;
  margin-top: 0.55em;
  border-radius: 99px;
  background: currentColor;
  opacity: 0.14;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45em;
}

.chip {
  padding: 0.3em 0.75em;
  border-radius: 99px;
  background: rgb(255 255 255 / 0.08);
  font-size: 0.78em;
}

.chip.on {
  background: var(--accent);
  color: #fff;
}

.btn {
  display: inline-block;
  padding: 0.6em 1.2em;
  border-radius: 0.5em;
  background: var(--accent);
  color: #fff;
  font-weight: 600;
  text-align: center;
}

/* Light products ---------------------------------------------------------- */
.app--finance,
.app--document,
.app--shop,
.app--library,
.app--auth,
.app--landing {
  color: #16171c;
  background: #f5f6fa;
}

:is(.app--finance, .app--document, .app--shop, .app--library, .app--auth, .app--landing) :is(.kpi, .panel, .card, .paper) {
  background: #fff;
  box-shadow: 0 0.3em 1em -0.4em rgb(20 20 40 / 0.18), inset 0 0 0 1px rgb(20 20 40 / 0.06);
}

:is(.app--finance, .app--document, .app--shop, .app--library, .app--auth, .app--landing) :is(.pill, .search, .chip, .nav.on) {
  background: rgb(20 20 40 / 0.06);
}

:is(.app--finance, .app--document, .app--shop, .app--library, .app--auth, .app--landing) .side {
  border-color: rgb(20 20 40 / 0.08);
  background: #fff;
}

.app--dashboard { --accent: #16c6f4; }
.app--finance { --accent: #6d4bdf; }
.app--document { --accent: #17923a; }
.app--chat { --accent: #2f6bff; }
.app--shop { --accent: #e0740b; }
.app--library { --accent: #1f5fe0; }
.app--media { --accent: #8cf21a; background: #08080b; }
.app--cms { --accent: #17923a; background: #0f1115; }
.app--feed { --accent: #1d9bf0; background: #000; }
.app--auth { --accent: #dd0031; }
.app--landing { --accent: #0a6cf0; background: #fbfbfd; }
.app--ride { --accent: #111; flex-direction: column; background: #e9eaee; color: #111; }

/* Kind specifics -------------------------------------------------------- */
.split--doc {
  grid-template-columns: 1fr 1fr;
}

.paper {
  display: flex;
  flex-direction: column;
  padding: 1.4em;
  border-radius: 0.5em;
}

.paper b {
  font-size: 1.3em;
}

.score {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  column-gap: 0.8em;
  margin-bottom: 1em;
}

.ring {
  grid-row: span 2;
  width: 4.2em;
  height: 4.2em;
  border-radius: 50%;
  background: conic-gradient(var(--accent) 0 82%, rgb(20 20 40 / 0.08) 0);
  mask: radial-gradient(circle, transparent 55%, #000 56%);
}

.score b {
  font-size: 2em;
  line-height: 1;
}

.panel > small {
  display: block;
  margin: 0.8em 0 0.4em;
}

.tip {
  display: block;
  margin-top: 0.4em;
  padding: 0.45em 0.7em;
  border-left: 0.2em solid var(--accent);
  border-radius: 0.2em;
  background: rgb(23 146 58 / 0.08);
  font-size: 0.85em;
}

.convo {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 0.6em;
  align-items: center;
  padding: 0.55em;
  border-radius: 0.5em;
}

.convo .avatar {
  grid-row: span 2;
}

.convo.on {
  background: rgb(255 255 255 / 0.07);
}

.thread {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.6em;
  justify-content: flex-end;
}

.msg {
  max-width: 62%;
  padding: 0.6em 0.9em;
  border-radius: 0.9em 0.9em 0.9em 0.25em;
  background: rgb(255 255 255 / 0.08);
}

.msg.me {
  align-self: flex-end;
  border-radius: 0.9em 0.9em 0.25em;
  background: var(--accent);
}

.typing {
  display: flex;
  gap: 0.3em;
  padding: 0.5em 0.2em;
}

.typing i {
  width: 0.45em;
  height: 0.45em;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.45);
}

.input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.7em 1em;
  border-radius: 99px;
  background: rgb(255 255 255 / 0.07);
  opacity: 0.8;
}

.send {
  width: 1.6em;
  height: 1.6em;
  border-radius: 50%;
  background: var(--accent);
}

.grid4 {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.9em;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 0.25em;
  padding: 0.7em;
  border-radius: 0.7em;
}

.thumb {
  flex: 1;
  margin-bottom: 0.5em;
  border-radius: 0.5em;
  background: linear-gradient(150deg, hsl(var(--h) 70% 86%), hsl(calc(var(--h) + 40) 60% 70%));
}

.hero-card {
  display: grid;
  align-content: end;
  justify-items: start;
  gap: 0.4em;
  height: 42%;
  padding: 1.4em;
  border-radius: 0.8em;
  background:
    linear-gradient(90deg, rgb(0 0 0 / 0.85), transparent 70%),
    linear-gradient(135deg, #3a1d6e, #b3325f 55%, #f0a33a);
}

.hero-card b {
  font-size: 1.9em;
}

.label {
  margin-bottom: -0.4em;
}

.posters {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.7em;
}

.poster {
  border-radius: 0.5em;
  background: linear-gradient(170deg, hsl(var(--h) 55% 42%), hsl(calc(var(--h) + 60) 60% 16%));
}

.code {
  display: flex;
  flex-direction: column;
  gap: 0.35em;
  font-family: ui-monospace, Consolas, monospace;
  font-size: 0.85em;
}

.code em {
  color: #8cf21a;
}

.code .k {
  opacity: 0.5;
}

.preview {
  background: #fff !important;
  color: #16171c;
}

.post {
  display: flex;
  gap: 0.8em;
  padding: 0.9em 0;
  border-bottom: 1px solid rgb(255 255 255 / 0.1);
}

.post div {
  display: grid;
  gap: 0.25em;
}

.login {
  display: grid;
  gap: 0.75em;
  width: 42%;
  padding: 2em;
  border-radius: 1em;
  background: #fff;
  box-shadow: 0 1em 3em -1em rgb(20 20 40 / 0.25);
}

.login b {
  font-size: 1.4em;
}

.field {
  padding: 0.7em 0.9em;
  border-radius: 0.5em;
  box-shadow: inset 0 0 0 1px rgb(20 20 40 / 0.18);
  opacity: 0.7;
}

.product {
  position: relative;
  display: grid;
  flex: 1;
  justify-items: center;
  align-content: start;
  gap: 0.6em;
  padding-top: 2em;
  text-align: center;
}

.product b {
  font-size: 3em;
  letter-spacing: -0.03em;
}

.links {
  display: flex;
  gap: 1em;
  align-items: center;
}

.ghost {
  color: var(--accent);
}

.device {
  position: absolute;
  bottom: -18%;
  width: 46%;
  aspect-ratio: 16 / 10;
  border-radius: 0.8em 0.8em 0 0;
  background: linear-gradient(160deg, #d9dbe2, #8e939f);
  box-shadow: inset 0 0 0 0.5em #2a2c33;
}

.map {
  position: relative;
  flex: 1;
  background: #1a1c24;
}

.map svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.sheet {
  display: grid;
  gap: 0.8em;
  padding: 1.4em 1.2em 1.8em;
  border-radius: 1.4em 1.4em 0 0;
  background: #fff;
  font-size: 2.6em;
}

.ride {
  display: flex;
  align-items: center;
  gap: 0.8em;
  padding: 0.7em;
  border-radius: 0.7em;
}

.ride.on {
  box-shadow: inset 0 0 0 2px #111;
}

.ride span {
  display: grid;
  flex: 1;
}

.car {
  width: 2.4em;
  height: 1.4em;
  border-radius: 0.5em;
  background: linear-gradient(180deg, #3a3d48, #111);
}
</style>
