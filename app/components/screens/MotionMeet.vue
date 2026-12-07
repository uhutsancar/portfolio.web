<script setup lang="ts">
/*
 * A miniature of the MotionMeet feed on a phone: stories along the top and
 * a post with an attached workout: a photo from the gym and the session's
 * numbers under it.
 */
const { locale } = useI18n()

const COPY = {
  tr: { time: '2 sa', tag: 'Göğüs günü', workout: 'Toplam yük', volume: '6,4 t', best: '32,5 kg', sets: 'set × tekrar', pr: 'Yeni rekor', likes: '128 beğeni', caption: 'Dumbbell press ile 5 set. Son sette yeni rekor!' },
  en: { time: '2h', tag: 'Chest day', workout: 'Total load', volume: '6.4 t', best: '32.5 kg', sets: 'sets × reps', pr: 'New record', likes: '128 likes', caption: 'Five sets of dumbbell press. A new record on the last one!' },
} as const

const copy = computed(() => COPY[locale.value as 'tr' | 'en'] ?? COPY.tr)
const STORIES = ['#ff1688', '#16c6f4', '#8cf21a', '#d9820b', '#5a2fd6']
</script>

<template>
  <div class="mm absolute inset-0 flex flex-col text-[#e9eaee]" aria-hidden="true">
    <header class="mm-top flex items-end justify-between">
      <span class="font-bold tracking-[-0.02em]">MotionMeet</span>
      <span class="flex gap-[3cqw]">
        <UIcon name="i-lucide-heart" class="size-[5.5cqw]" />
        <UIcon name="i-lucide-send" class="size-[5.5cqw]" />
      </span>
    </header>

    <div class="mm-stories flex gap-[3cqw]">
      <span v-for="color in STORIES" :key="color" class="mm-story" :style="{ '--ring': color }" />
    </div>

    <article class="flex flex-col">
      <p class="mm-author flex items-center gap-[2.4cqw]">
        <span class="mm-avatar" />
        <span class="flex-1 font-semibold">uhut</span>
        <span class="text-[#8a8d97]">{{ copy.time }}</span>
      </p>

      <div class="mm-photo relative overflow-hidden">
        <img src="/images/photos/gym-plates.jpg" alt="" width="1920" height="1280" loading="lazy" decoding="async" class="absolute inset-0 size-full object-cover">
        <span class="mm-tag absolute">{{ copy.tag }}</span>
      </div>

      <div class="mm-workout grid grid-cols-3 text-center">
        <span><b class="block">5 × 8</b>{{ copy.sets }}</span>
        <span><b class="block">{{ copy.volume }}</b>{{ copy.workout }}</span>
        <span class="text-[#8cf21a]"><b class="block">{{ copy.best }}</b>{{ copy.pr }}</span>
      </div>

      <p class="mm-actions flex gap-[4cqw]">
        <UIcon name="i-lucide-heart" class="size-[6cqw] text-[#ff1688]" />
        <UIcon name="i-lucide-message-circle" class="size-[6cqw]" />
        <UIcon name="i-lucide-repeat-2" class="size-[6cqw]" />
      </p>
      <p class="mm-caption">
        <b>{{ copy.likes }}</b><br>
        {{ copy.caption }}
      </p>
    </article>

    <nav class="mm-tabs mt-auto flex justify-around">
      <UIcon name="i-lucide-house" class="size-[6cqw]" />
      <UIcon name="i-lucide-search" class="size-[6cqw]" />
      <UIcon name="i-lucide-dumbbell" class="size-[6cqw] text-[#8cf21a]" />
      <UIcon name="i-lucide-user-round" class="size-[6cqw]" />
    </nav>
  </div>
</template>

<style scoped>
.mm {
  background: #0c0c0f;
  font-size: 3.6cqw;
  line-height: 1.3;
}

.mm-top {
  height: 10.5cqh;
  padding: 0 5cqw 2cqh;
  font-size: 5.4cqw;
}

.mm-stories {
  padding: 0 5cqw 2.4cqh;
}

.mm-story {
  width: 12cqw;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #23232a;
  box-shadow:
    0 0 0 0.6cqw #0c0c0f,
    0 0 0 1.2cqw var(--ring);
}

.mm-author {
  padding: 1.6cqh 5cqw;
}

.mm-avatar {
  width: 8cqw;
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff1688, #5a2fd6);
}

.mm-photo {
  aspect-ratio: 1 / 0.8;
}

.mm-tag {
  top: 3cqw;
  left: 4cqw;
  padding: 0.8cqw 2.4cqw;
  border-radius: 99px;
  background: rgb(0 0 0 / 0.55);
  font-size: 3cqw;
  font-weight: 600;
}

.mm-workout {
  margin: 2cqh 4cqw 0;
  padding: 1.6cqh 0;
  border-radius: 3cqw;
  background: #17171c;
  color: #8a8d97;
  font-size: 3cqw;
}

.mm-workout b {
  color: #e9eaee;
  font-size: 3.8cqw;
}

.mm-workout span:last-child b {
  color: #8cf21a;
}

.mm-actions {
  padding: 2cqh 5cqw 1cqh;
}

.mm-caption {
  padding: 0 5cqw;
  font-size: 3.3cqw;
  color: #c9cbd2;
}

.mm-tabs {
  height: 10cqh;
  align-items: center;
  border-top: 1px solid #1d1d23;
  color: #8a8d97;
}
</style>
