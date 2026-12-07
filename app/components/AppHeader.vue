<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

const items = computed(() => [
  { key: 'discover', to: localePath('/discover') },
  { key: 'solutions', to: localePath('/solutions') },
  { key: 'projects', to: localePath('/projects') },
  { key: 'blog', to: localePath('/blog') },
  { key: 'about', to: localePath('/about') },
  { key: 'contact', to: localePath('/contact') },
])

function isActive(to: string) {
  return route.path === to || route.path.startsWith(`${to}/`)
}

const open = shallowRef(false)
const toggle = useTemplateRef<HTMLButtonElement>('toggle')
const panel = useTemplateRef<HTMLElement>('panel')

function close(returnFocus = false) {
  open.value = false
  if (returnFocus)
    toggle.value?.focus()
}

watch(() => route.fullPath, () => close())

watch(open, (value) => {
  if (!import.meta.client)
    return

  document.documentElement.style.overflow = value ? 'hidden' : ''

  if (value)
    nextTick(() => panel.value?.querySelector<HTMLElement>('a')?.focus())
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value)
    close(true)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50">
    <LanguagePrompt />

    <div class="header-bar relative">
      <div class="site-container relative flex h-(--header-h) items-center md:mx-auto md:max-w-[64rem]">
        <AppLogo />

        <nav
          :aria-label="t('nav.label')"
          class="ml-[clamp(1.5rem,6vw,6rem)] hidden flex-1 md:block"
        >
          <ul class="flex items-center justify-between">
            <li v-for="item in items" :key="item.key">
              <NuxtLink
                :to="item.to"
                class="nav-link relative inline-flex min-h-11 items-center px-1 text-[0.875rem] font-normal text-paper/80 transition-colors duration-200 hover:text-paper"
                :class="isActive(item.to) ? 'is-active text-paper' : ''"
                :aria-current="isActive(item.to) ? 'page' : undefined"
              >
                <span class="relative">{{ t(`nav.${item.key}`) }}</span>
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div class="ml-auto flex items-center gap-1 md:ml-[clamp(1rem,3vw,2.5rem)] xl:absolute xl:right-[-6.5rem]">
          <LanguageSwitch class="hidden md:inline-flex" />

          <button
            ref="toggle"
            type="button"
            class="relative grid size-11 place-items-center md:hidden"
            :aria-expanded="open"
            aria-controls="mobile-menu"
            :aria-label="open ? t('nav.closeMenu') : t('nav.openMenu')"
            @click="open = !open"
          >
            <span class="burger" :class="open ? 'is-open' : ''" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile menu: a full black sheet, links arrive one after another. -->
    <div
      id="mobile-menu"
      ref="panel"
      class="mobile-menu fixed inset-x-0 bottom-0 top-[calc(var(--header-h)+var(--bar-h))] bg-ink md:hidden"
      :class="open ? 'is-open' : ''"
      :inert="!open"
      :aria-hidden="!open"
    >
      <nav :aria-label="t('nav.label')" class="site-container flex h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-8">
        <ul class="flex flex-col gap-1">
          <li
            v-for="(item, index) in [{ key: 'home', to: localePath('/') }, ...items]"
            :key="item.key"
            class="menu-item"
            :style="{ '--i': index }"
          >
            <NuxtLink
              :to="item.to"
              class="flex min-h-14 items-center text-[2rem] font-semibold tracking-[-0.03em] text-paper/60 transition-colors duration-200 hover:text-paper"
              :class="(item.key === 'home' ? route.path === item.to : isActive(item.to)) ? 'text-paper' : ''"
            >
              {{ t(`nav.${item.key}`) }}
            </NuxtLink>
          </li>
        </ul>

        <div class="menu-item mt-auto flex items-center justify-between border-t border-paper/10 pt-5" :style="{ '--i': items.length + 1 }">
          <LanguageSwitch display="name" />
          <p class="text-[0.9375rem] text-paper/45">
            {{ t('site.slogan') }}
          </p>
        </div>
      </nav>
    </div>
  </header>
</template>

<style scoped>
/* The reference's bar is 81% black with a blur: pure black over the dark
   sections and a deep grey (#313131) over white ones. */
.header-bar {
  background: rgb(0 0 0 / 0.81);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  backdrop-filter: blur(14px) saturate(140%);
  transform: translate3d(0, var(--bar-h, 0px), 0);
  transition: transform 420ms var(--ease-out-expo);
}

/* A soft pool of light sits behind the current page's link, like a lamp
   left on in that room. */
.nav-link::before {
  content: '';
  position: absolute;
  inset: 0.2rem -1.4rem;
  border-radius: 999px;
  background: radial-gradient(closest-side, rgb(255 255 255 / 0.16), rgb(255 255 255 / 0));
  opacity: 0;
  transform: scale(0.7);
  transition:
    opacity 320ms var(--ease-out-quart),
    transform 420ms var(--ease-out-expo);
  pointer-events: none;
}

.nav-link.is-active::before {
  opacity: 1;
  transform: none;
}

@media (hover: hover) {
  .nav-link:hover::before {
    opacity: 0.7;
    transform: none;
  }
}

.burger {
  position: relative;
  display: block;
  width: 1.25rem;
  height: 0.625rem;
}

.burger span {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.5px;
  border-radius: 2px;
  background: currentColor;
  transition: transform 320ms var(--ease-out-expo);
}

.burger span:first-child {
  top: 0;
}

.burger span:last-child {
  bottom: 0;
}

.burger.is-open span:first-child {
  transform: translateY(4.25px) rotate(45deg);
}

.burger.is-open span:last-child {
  transform: translateY(-4.25px) rotate(-45deg);
}

.mobile-menu {
  visibility: hidden;
  opacity: 0;
  transition:
    opacity 220ms ease,
    visibility 0s linear 220ms;
}

.mobile-menu.is-open {
  visibility: visible;
  opacity: 1;
  transition:
    opacity 220ms ease,
    visibility 0s;
}

.menu-item {
  opacity: 0;
  filter: blur(8px);
  transform: translate3d(0, 0.75rem, 0);
}

.mobile-menu.is-open .menu-item {
  opacity: 1;
  filter: none;
  transform: none;
  transition:
    opacity 420ms var(--ease-out-quart),
    filter 520ms var(--ease-out-quart),
    transform 520ms var(--ease-out-expo);
  transition-delay: calc(60ms + var(--i) * 45ms);
}
</style>
