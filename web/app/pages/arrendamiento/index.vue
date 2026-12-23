<script setup lang="ts">
import { PhClock, PhClipboardText } from '@phosphor-icons/vue'
import type { MachineCategory } from '~/types/content'
import { MACHINE_CATEGORIES_QUERY } from '~/utils/queries'

const { t } = useI18n()
const localePath = useLocalePath()
const site = useSiteConfig()
const loc = useLocalized()
const contactLink = useContactLink()
const { data: categories } = await useSanityData<MachineCategory[]>('machine-categories', MACHINE_CATEGORIES_QUERY)

// Hero background: first category image (excavator placeholder until replaced).
const heroImage = computed(() => categories.value?.[0]?.image ?? null)

const modes = [
  { icon: PhClock, title: 'leasing.byHour', text: 'leasing.hourDesc' },
  { icon: PhClipboardText, title: 'leasing.byProject', text: 'leasing.projectDesc' },
]

useSeoMeta({ title: () => t('meta.leasingTitle'), description: () => t('meta.leasingDescription') })

useSchemaOrg([
  {
    '@type': 'Service',
    '@id': `${site.url}${localePath('/arrendamiento')}#service`,
    'name': t('leasing.title'),
    'description': t('meta.leasingDescription'),
    'serviceType': t('services.groups.equipment'),
    'provider': { '@id': `${site.url}/#identity` },
    'areaServed': { '@type': 'State', 'name': 'Quintana Roo' },
    'hasOfferCatalog': {
      '@type': 'OfferCatalog',
      'name': t('leasing.categories'),
      'itemListElement': (categories.value ?? []).map((c) => ({
        '@type': 'Offer',
        'itemOffered': {
          '@type': 'Service',
          'name': loc(c.name),
          'url': `${site.url}${localePath(`/arrendamiento/${c.slug?.current}`)}`,
        },
      })),
    },
  },
])
</script>

<template>
  <div class="bg-steel text-white">
    <section class="relative flex min-h-[80svh] items-end overflow-hidden bg-steel">
      <div v-if="heroImage" class="absolute inset-0 overflow-hidden" aria-hidden="true">
        <AppImage
          :source="heroImage"
          alt=""
          loading="eager"
          fetchpriority="high"
          :widths="[640, 960, 1440, 1920]"
          :quality="55"
          sizes="100vw"
          img-class="kenburns absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-steel via-steel/80 to-steel/40"
        aria-hidden="true"
      />
      <div class="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-32 sm:pb-20">
        <AppBreadcrumb :items="[{ name: t('leasing.title') }]" accent="machine" />
        <h1 class="max-w-4xl font-display text-6xl leading-[0.92] sm:text-8xl">{{ t('leasing.title') }}</h1>
        <p class="mt-6 max-w-2xl font-subtitle text-lg leading-relaxed text-white/85">{{ t('leasing.intro') }}</p>
        <div class="rise mt-10 flex flex-wrap gap-4">
          <UiButton :to="contactLink('leasing')" variant="machine" arrow>{{ t('actions.requestQuote') }}</UiButton>
          <UiButton href="#categorias" variant="outline-light">{{ t('leasing.seeCategories') }}</UiButton>
        </div>
      </div>
    </section>
    <div class="bg-stripes h-2 [--stripe:var(--color-machine)]" aria-hidden="true" />

    <section id="categorias" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:py-24">
      <h2 class="mb-10 font-display text-4xl leading-none text-white sm:text-6xl">{{ t('leasing.categories') }}</h2>
      <div v-if="categories?.length" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
        <Reveal
          v-for="(c, i) in categories"
          :key="c._id"
          :delay="(i % 3) * 80"
          variant="wipe"
          :class="gridSpan(i, categories.length)"
          style="--wipe-color: var(--color-steel-3)"
        >
          <CategoryCard :category="c" />
        </Reveal>
      </div>
      <p v-else class="py-12 font-subtitle text-lg text-white/75">{{ t('leasing.noMachines') }}</p>
    </section>

    <section class="bg-steel-2">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <h2 class="mb-10 font-display text-4xl leading-none text-white sm:text-5xl">{{ t('leasing.howItWorks') }}</h2>
        <div class="grid gap-10 md:grid-cols-2 md:gap-16">
          <div v-for="m in modes" :key="m.title" class="border-t-4 border-machine pt-6">
            <component :is="m.icon" :size="36" weight="light" class="text-machine" aria-hidden="true" />
            <h3 class="mt-4 font-display text-3xl text-white">{{ t(m.title) }}</h3>
            <p class="mt-2 max-w-[50ch] font-body leading-relaxed text-white/80">{{ t(m.text) }}</p>
          </div>
        </div>
      </div>
    </section>

    <CtaBand topic="leasing" tone="machine" />
  </div>
</template>
