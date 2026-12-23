<script setup lang="ts">
import { PhList, PhPhone, PhX } from '@phosphor-icons/vue'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const contactLink = useContactLink()
const { settings, contact, phoneHref } = useSiteContact()
const route = useRoute()
const scrolled = useScrolled(24)

const nav = computed(() => [
  { to: localePath('/nosotros'), label: t('nav.about') },
  { to: localePath('/servicios'), label: t('nav.services') },
  { to: localePath('/proyectos'), label: t('nav.projects') },
  { to: localePath('/clientes'), label: t('nav.clients') },
  { to: localePath('/galeria'), label: t('nav.gallery') },
  { to: localePath('/arrendamiento'), label: t('nav.leasing') },
])

// Detail pages keep their section lit (/proyectos/prado-norte → Proyectos).
const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`)

const cvUrl = computed(() => settings.value?.cv?.[locale.value] || settings.value?.cv?.es)

// The leasing section carries its own industrial accent — the header follows.
const isLeasing = computed(() => route.path.includes('/arrendamiento'))

const open = ref(false)
const toggle = ref<HTMLButtonElement | null>(null)

function closeMenu(returnFocus = false) {
  if (!open.value) return
  open.value = false
  if (returnFocus) toggle.value?.focus()
}
watch(
  () => route.fullPath,
  () => closeMenu(),
)
// The menu covers the page, so the page behind it must not scroll.
watch(open, (v) => document.documentElement.classList.toggle('overflow-hidden', v))
onBeforeUnmount(() => document.documentElement.classList.remove('overflow-hidden'))
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-40 transition-colors duration-300"
    :class="[
      scrolled || open
        ? isLeasing
          ? 'bg-steel shadow-lg shadow-black/20'
          : 'bg-ink shadow-lg shadow-ink/20'
        : 'bg-transparent',
    ]"
    @keydown.esc="closeMenu(true)"
  >
    <!-- Keeps the menu readable over a light photo. -->
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b to-transparent"
      :class="[isLeasing ? 'from-steel/90 via-steel/50' : 'from-ink/90 via-ink/50', scrolled || open ? 'hidden' : '']"
      aria-hidden="true"
    />
    <div class="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4">
      <NuxtLink :to="localePath('/')" class="flex items-center gap-3" aria-label="Grupo INCONSA">
        <!-- The logo is red, blue and black: it needs a white ground to be seen. -->
        <span v-if="settings?.logo" class="bg-white">
          <AppImage :source="settings.logo" alt="" :widths="[96, 192]" sizes="48px" loading="eager" img-class="size-12" />
        </span>
        <span class="whitespace-nowrap font-display text-2xl leading-none tracking-wide text-white">Grupo INCONSA</span>
      </NuxtLink>

      <nav :aria-label="t('a11y.mainNav')" class="hidden items-center gap-5 font-subtitle text-sm lg:flex">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="group/link relative py-3 hover:text-white"
          :class="isActive(item.to) ? 'text-white' : 'text-white/80'"
          :aria-current="route.path === item.to ? 'page' : undefined"
        >
          {{ item.label }}
          <span
            class="absolute inset-x-0 bottom-1.5 h-0.5 origin-left transition-transform duration-300 group-hover/link:scale-x-100"
            :class="[isLeasing ? 'bg-machine' : 'bg-accent', isActive(item.to) ? 'scale-x-100' : 'scale-x-0']"
          />
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-2">
        <LocaleSwitcher />
        <UiButton
          :to="contactLink(isLeasing ? 'leasing' : 'general')"
          :variant="isLeasing ? 'machine' : 'accent'"
          size="sm"
          class="max-lg:hidden"
        >
          {{ t('actions.quoteShort') }}
        </UiButton>
        <button
          ref="toggle"
          type="button"
          class="-mr-2 flex size-11 items-center justify-center text-white lg:hidden"
          :aria-label="open ? t('a11y.closeMenu') : t('a11y.openMenu')"
          :aria-expanded="open"
          aria-controls="mobile-nav"
          @click="open = !open"
        >
          <component :is="open ? PhX : PhList" :size="28" aria-hidden="true" />
        </button>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-250 ease-out"
      enter-from-class="-translate-y-3 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="-translate-y-3 opacity-0"
    >
      <nav
        v-if="open"
        id="mobile-nav"
        :aria-label="t('a11y.mainNav')"
        class="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-white/10 pb-8 lg:hidden"
        :class="isLeasing ? 'bg-steel' : 'bg-ink'"
      >
        <NuxtLink
          v-for="item in [...nav, { to: localePath('/contacto'), label: t('nav.contact') }]"
          :key="item.to"
          :to="item.to"
          class="flex items-center border-b border-l-4 border-b-white/10 px-4 py-4 font-display text-2xl tracking-wide text-white"
          :class="isActive(item.to) ? (isLeasing ? 'border-l-machine' : 'border-l-accent') : 'border-l-transparent'"
          :aria-current="route.path === item.to ? 'page' : undefined"
        >
          {{ item.label }}
        </NuxtLink>
        <div class="grid gap-3 px-4 pt-6">
          <UiButton :to="contactLink(isLeasing ? 'leasing' : 'general')" :variant="isLeasing ? 'machine' : 'accent'">
            {{ t('actions.requestQuote') }}
          </UiButton>
          <a
            v-if="phoneHref"
            :href="phoneHref"
            class="flex min-h-12 items-center justify-center gap-2 border-2 border-white/30 font-subtitle font-semibold text-white"
          >
            <PhPhone :size="20" aria-hidden="true" />{{ contact?.phone }}
          </a>
          <a
            v-if="cvUrl"
            :href="cvUrl"
            class="flex min-h-12 items-center justify-center font-subtitle text-white underline underline-offset-4"
          >
            {{ t('actions.downloadCv') }}
          </a>
        </div>
      </nav>
    </Transition>
  </header>
</template>
