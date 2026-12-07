<script setup lang="ts">
/*
 * The opening picture of each solution page, after the reference's solution
 * shots: web is three layers of one product fanned out in perspective (code,
 * wireframe, finished screen); mobile is a sign-up flow of wireframe phones
 * around two real screens; backend, system design and DevOps are a display
 * and a laptop showing the real work (Velora's checkout code and order
 * flow, Supbort.io's inbox, MotionMeet's outbox write, a Helm release and
 * its pods, the quality workflow). Everything is drawn in HTML and SVG in container units, so it
 * stays sharp at any width. The layers spread apart on arrival (transform and
 * opacity only).
 */
defineProps<{
  kind: string
}>()

// Deterministic "code": token widths and colours per line.
const CODE = [
  [['#c792ea', 10], ['#82aaff', 18], ['#c3e88d', 22]],
  [['#c792ea', 8], ['#ffcb6b', 14], ['#89ddff', 6], ['#f78c6c', 12]],
  [['#82aaff', 26], ['#c3e88d', 18]],
  [['#89ddff', 6], ['#c792ea', 12], ['#ffcb6b', 20], ['#c3e88d', 10]],
  [['#82aaff', 14], ['#f78c6c', 8]],
  [['#c792ea', 10], ['#82aaff', 22], ['#89ddff', 8], ['#c3e88d', 16]],
  [['#ffcb6b', 18], ['#c3e88d', 26]],
  [['#89ddff', 6], ['#82aaff', 16], ['#f78c6c', 10]],
  [['#c792ea', 12], ['#c3e88d', 20], ['#82aaff', 8]],
  [['#82aaff', 20], ['#ffcb6b', 12]],
  [['#89ddff', 6], ['#c792ea', 14], ['#c3e88d', 24]],
  [['#82aaff', 10], ['#f78c6c', 16], ['#89ddff', 6]],
] as const
</script>

<template>
  <div class="visual relative mx-auto aspect-[1000/580] w-full max-w-[62rem]" :class="`visual--${kind}`" aria-hidden="true">
    <!-- Web: code, wireframe and the finished screen, fanned out. -->
    <div v-if="kind === 'web'" class="fan absolute inset-[8%_8%_10%_17%]">
      <div class="layer layer-1 pane pane--code">
        <div class="wire-code">
          <p v-for="(line, i) in CODE" :key="i" :style="{ paddingLeft: `${(i % 4) * 3}cqw` }">
            <i v-for="(token, j) in line" :key="j" :style="{ width: `${token[1]}cqw`, background: token[0] }" />
          </p>
        </div>
      </div>
      <div class="layer layer-2 pane pane--wire">
        <div class="wire">
          <span class="wire-bar" />
          <span class="wire-hero" />
          <span v-for="n in 3" :key="n" class="wire-card" />
          <svg class="wire-flow" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M10 15 H45 M55 15 H90" /><circle cx="50" cy="15" r="3" /></svg>
        </div>
      </div>
      <div class="layer layer-3 pane">
        <ScreensApp kind="dashboard" name="Dashboard" />
      </div>
    </div>

    <!-- Mobile: a sign-up flow of wireframes around two real screens. -->
    <div v-else-if="kind === 'mobile'" class="flow absolute inset-0 flex items-center justify-center">
      <div v-for="(step, i) in ['Welcome', 'Sign in']" :key="step" class="flow-step hidden sm:flex" :style="{ '--d': `${i * 90}ms` }">
        <small>{{ step }}</small>
        <span class="mini-phone"><i class="mini-avatar" /><i /><i /><i class="mini-btn" /></span>
        <span class="flow-arrow" />
      </div>

      <div class="flow-center relative">
        <div class="pane pane--code flow-code">
          <div class="wire-code">
            <p v-for="(line, i) in CODE.slice(0, 9)" :key="i" :style="{ paddingLeft: `${(i % 3) * 4}cqw` }">
              <i v-for="(token, j) in line" :key="j" :style="{ width: `${token[1] * 0.8}cqw`, background: token[0] }" />
            </p>
          </div>
        </div>
        <DevicePhone class="flow-phone flow-phone--a absolute">
          <ScreensApp kind="ride" name="Ride" />
        </DevicePhone>
        <DevicePhone class="flow-phone flow-phone--b absolute">
          <ScreensMotionMeet />
        </DevicePhone>
      </div>

      <div v-for="(step, i) in ['Details', 'Confirm']" :key="step" class="flow-step flow-step--after hidden sm:flex" :style="{ '--d': `${200 + i * 90}ms` }">
        <span class="flow-arrow" />
        <small>{{ step }}</small>
        <span class="mini-phone" :class="{ 'mini-phone--done': i === 1 }"><i class="mini-avatar" /><i /><i /><i class="mini-btn" /></span>
      </div>
    </div>

    <!-- Backend, system design and DevOps: the work on real machines, a
         display at the back and a laptop in front, after the device shots
         on the web and mobile pages. -->
    <div v-else class="scene absolute inset-0">
      <DeviceMonitor class="scene-monitor absolute">
        <CodeScreen v-if="kind === 'backend'" snippet="checkout" />
        <ScreensVelora v-else-if="kind === 'architecture'" />
        <CodeScreen v-else snippet="deploy" />
      </DeviceMonitor>

      <div class="scene-laptop absolute">
        <LaptopFrame>
          <NuxtImg
            v-if="kind === 'backend'"
            src="/images/projects/supbort-inbox.jpg"
            alt=""
            width="1800"
            height="1075"
            sizes="sm:100vw md:520px"
            loading="lazy"
            class="absolute inset-0 size-full object-cover object-top-left"
          />
          <CodeScreen v-else-if="kind === 'architecture'" snippet="outbox" />
          <CodeScreen v-else snippet="workflow" />
        </LaptopFrame>
      </div>
    </div>
  </div>
</template>

<style scoped>
.visual {
  perspective: 1800px;
  font-family: var(--font-sans, Inter, sans-serif);
}

/* A window: dark, rounded, with a shadow, and a size container so what is
   drawn inside scales with it. */
.pane {
  position: absolute;
  overflow: hidden;
  border-radius: 0.8rem;
  background: #0f1117;
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.08),
    0 40px 70px -40px rgb(0 0 0 / 0.65);
  container-type: size;
}

.layer {
  animation: layer-in 1100ms var(--ease-out-expo) both;
}

.layer-2 {
  animation-delay: 120ms;
}

.layer-3 {
  animation-delay: 240ms;
}

@keyframes layer-in {
  from {
    opacity: 0;
    transform: translate3d(0, 2.5rem, 0);
  }
}

/* Web ------------------------------------------------------------------ */
.fan {
  transform-style: preserve-3d;
  transform: rotateX(14deg) rotateY(-26deg) rotateZ(4deg);
}

.fan .layer {
  width: 74%;
  aspect-ratio: 16 / 10;
}

.fan .layer-1 {
  top: -6%;
  left: -6%;
  transform: translateZ(-60px);
}

.fan .layer-2 {
  top: 6%;
  left: 12%;
  transform: translateZ(0);
}

.fan .layer-3 {
  top: 18%;
  left: 30%;
  transform: translateZ(60px);
}

.fan .layer-1,
.fan .layer-2,
.fan .layer-3 {
  animation-name: fan-in;
}

@keyframes fan-in {
  from {
    opacity: 0;
    transform: translateZ(0) translate3d(0, 3rem, 0);
  }
}

.wire-code {
  display: grid;
  gap: 2.4cqh;
  padding: 6cqh 5cqw;
}

.wire-code p {
  display: flex;
  gap: 1.4cqw;
}

.wire-code i {
  height: 2.6cqh;
  border-radius: 99px;
  opacity: 0.85;
}

.pane--wire {
  background: #eef0f5;
}

.wire {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4cqw;
  height: 100%;
  padding: 6cqh 6cqw;
  align-content: start;
}

.wire-bar {
  grid-column: 1 / -1;
  height: 6cqh;
  border-radius: 1cqw;
  background: #d6d9e2;
}

.wire-hero {
  grid-column: 1 / -1;
  height: 26cqh;
  border-radius: 1.4cqw;
  background: repeating-linear-gradient(135deg, #e1e4ec 0 2cqw, #d6d9e2 2cqw 4cqw);
}

.wire-card {
  height: 22cqh;
  border-radius: 1.4cqw;
  background: #fff;
  box-shadow: inset 0 0 0 1px #d6d9e2;
}

.wire-flow {
  grid-column: 1 / -1;
  height: 10cqh;
  width: 100%;
}

.wire-flow path {
  stroke: #9aa0ad;
  stroke-width: 1;
  fill: none;
  vector-effect: non-scaling-stroke;
}

.wire-flow circle {
  fill: #16c6f4;
}

/* Mobile --------------------------------------------------------------- */
.flow {
  gap: 1.6%;
}

.flow-step {
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  position: relative;
  width: 9%;
  animation: layer-in 900ms var(--ease-out-expo) var(--d) both;
}

.flow-step small {
  font-size: clamp(0.75rem, 1.1vw, 0.9375rem);
  font-weight: 600;
  color: rgb(0 0 0 / 0.78);
}

.mini-phone {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9%;
  width: 100%;
  aspect-ratio: 9 / 17;
  padding: 18% 14%;
  border-radius: 0.5rem;
  background: #f4f5f8;
  box-shadow: inset 0 0 0 1.5px #b9bdc8, 0 14px 24px -16px rgb(0 0 0 / 0.4);
}

.mini-phone i {
  width: 100%;
  height: 5%;
  border-radius: 99px;
  background: #d6d9e2;
}

.mini-phone .mini-avatar {
  width: 34%;
  height: auto;
  aspect-ratio: 1;
  border-radius: 50%;
}

.mini-phone .mini-btn {
  margin-top: auto;
  height: 9%;
  background: #6fcf97;
}

.mini-phone--done .mini-avatar {
  background: #6fcf97;
}

.flow-arrow {
  position: absolute;
  top: 55%;
  right: -45%;
  width: 40%;
  height: 1.5px;
  background: rgb(0 0 0 / 0.35);
}

.flow-step--after .flow-arrow {
  right: auto;
  left: -45%;
}

.flow-arrow::after {
  content: '';
  position: absolute;
  right: -1px;
  top: -3px;
  border: 3.5px solid transparent;
  border-left: 6px solid rgb(0 0 0 / 0.45);
  border-right: 0;
}

.flow-center {
  width: 40%;
  aspect-ratio: 1 / 1.02;
  margin-inline: 3%;
}

.flow-code {
  inset: 0 6% 18% 10%;
  animation: layer-in 1000ms var(--ease-out-expo) both;
}

.flow-phone {
  animation: layer-in 1100ms var(--ease-out-expo) both;
}

.flow-phone--a {
  left: 0;
  bottom: -2%;
  width: 40%;
  animation-delay: 150ms;
}

.flow-phone--b {
  right: 0;
  bottom: 6%;
  width: 38%;
  animation-delay: 260ms;
}

/* Backend, system design, DevOps ---------------------------------------- */
.scene-monitor,
.scene-laptop {
  filter: drop-shadow(0 26px 22px rgb(0 0 0 / 0.22)) drop-shadow(0 6px 6px rgb(0 0 0 / 0.1));
  animation: layer-in 1100ms var(--ease-out-expo) both;
}

.scene-monitor {
  left: 3%;
  top: 0;
  width: 60%;
}

.scene-laptop {
  right: 1%;
  top: 34%;
  width: 52%;
  animation-delay: 140ms;
}

@media (max-width: 639px) {
  .visual {
    aspect-ratio: 1 / 0.82;
  }

  .fan {
    inset: 12% 4% 10% 10%;
  }

  .fan .layer {
    width: 82%;
  }

  .flow-center {
    width: 78%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .layer,
  .flow-step,
  .flow-code,
  .flow-phone,
  .scene-monitor,
  .scene-laptop {
    animation: none;
  }
}
</style>
