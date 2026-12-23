<script setup lang="ts">
import { PhArrowUp, PhFacebookLogo, PhInstagramLogo, PhLinkedinLogo } from '@phosphor-icons/vue'
import { SERVICE_ORDER, servicePath } from '~/utils/services'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { settings, contact, phoneHref, whatsappHref } = useSiteContact()
const year = new Date().getFullYear()

const cvUrl = computed(() => settings.value?.cv?.[locale.value] || settings.value?.cv?.es)

const socials = computed(() => {
  const s = settings.value?.social
  return [
    { key: 'facebook', label: 'Facebook', icon: PhFacebookLogo, url: s?.facebook },
    { key: 'instagram', label: 'Instagram', icon: PhInstagramLogo, url: s?.instagram },
    { key: 'linkedin', label: 'LinkedIn', icon: PhLinkedinLogo, url: s?.linkedin },
  ].filter((x) => !!x.url)
})

const company = computed(() => [
  { to: '/nosotros', label: t('nav.about') },
  { to: '/proyectos', label: t('nav.projects') },
  { to: '/clientes', label: t('nav.clients') },
  { to: '/galeria', label: t('nav.gallery') },
  { to: '/mensaje-del-fundador', label: t('footer.founder') },
  { to: '/politica-de-calidad', label: t('footer.quality') },
])

const link = 'inline-flex min-h-9 items-center hover:text-accent'
</script>

<template>
  <!-- Extra bottom room on phones: the action bar sits over the last strip. -->
  <footer class="bg-ink pb-16 text-white/80 lg:pb-0">
    <div class="bg-stripes h-2 w-full" aria-hidden="true" />

    <div class="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-16 font-subtitle lg:grid-cols-[1.3fr_1.3fr_1fr_1fr] lg:gap-x-10">
      <div class="max-sm:col-span-2">
        <p class="font-display text-3xl leading-none tracking-wide text-white">Grupo INCONSA</p>
        <p class="mt-4 max-w-xs leading-relaxed text-white/70">{{ t('footer.tagline') }}</p>
        <div v-if="socials.length" class="mt-5 flex gap-2">
          <a
            v-for="s in socials"
            :key="s.key"
            :href="s.url"
            target="_blank"
            rel="noopener"
            :aria-label="s.label"
            class="flex size-11 items-center justify-center bg-white/10 text-white hover:bg-accent hover:text-ink"
          >
            <component :is="s.icon" :size="20" weight="fill" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div class="max-sm:col-span-2">
        <h2 class="font-display text-xl tracking-wide text-white">
          <NuxtLink :to="localePath('/contacto')" class="hover:text-accent hover:underline">{{ t('nav.contact') }}</NuxtLink>
        </h2>
        <address class="mt-3 not-italic">
          <p v-if="contact?.address" class="mb-2 max-w-xs leading-relaxed">{{ contact.address }}</p>
          <ul>
            <li v-if="phoneHref"><a :href="phoneHref" :class="link">{{ contact?.phone }}</a></li>
            <li v-if="whatsappHref">
              <a :href="whatsappHref" target="_blank" rel="noopener" :class="link">WhatsApp</a>
            </li>
            <li v-if="contact?.emailContact">
              <a :href="`mailto:${contact.emailContact}`" :class="link">{{ contact.emailContact }}</a>
            </li>
            <li v-if="contact?.emailQuotes">
              <a :href="`mailto:${contact.emailQuotes}`" :class="link">{{ contact.emailQuotes }}</a>
            </li>
          </ul>
        </address>
      </div>

      <nav :aria-label="t('nav.services')">
        <h2 class="font-display text-xl tracking-wide text-white">{{ t('nav.services') }}</h2>
        <ul class="mt-3">
          <li v-for="g in SERVICE_ORDER" :key="g">
            <NuxtLink :to="localePath(servicePath(g))" :class="link">{{ t(`services.groups.${g}`) }}</NuxtLink>
          </li>
        </ul>
      </nav>

      <nav :aria-label="t('footer.company')">
        <h2 class="font-display text-xl tracking-wide text-white">{{ t('footer.company') }}</h2>
        <ul class="mt-3">
          <li v-for="item in company" :key="item.to">
            <NuxtLink :to="localePath(item.to)" :class="link">{{ item.label }}</NuxtLink>
          </li>
          <li v-if="cvUrl"><a :href="cvUrl" :class="link">{{ t('actions.downloadCv') }}</a></li>
        </ul>
      </nav>
    </div>

    <div class="border-t border-white/10">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-4 font-subtitle text-sm text-white/70">
        <p>© {{ year }} {{ settings?.companyName || 'Grupo INCONSA' }}. {{ t('footer.rights') }}</p>
        <NuxtLink :to="localePath('/politica-de-privacidad')" :class="link">{{ t('footer.privacy') }}</NuxtLink>
        <a href="#main" class="inline-flex min-h-11 items-center gap-2 hover:text-accent sm:ml-auto">
          {{ t('a11y.backToTop') }}<PhArrowUp :size="16" aria-hidden="true" />
        </a>
      </div>
    </div>
  </footer>
</template>
