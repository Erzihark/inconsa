<script setup lang="ts">
import type { Machine, MachineCategory } from '~/types/content'
import {
  MACHINE_CATEGORIES_QUERY,
  MACHINE_CATEGORY_BY_SLUG_QUERY,
  MACHINES_BY_CATEGORY_QUERY,
} from '~/utils/queries'

const route = useRoute()
const { t } = useI18n()
const loc = useLocalized()
const localePath = useLocalePath()
const contactLink = useContactLink()

const slug = route.params.slug as string
const { data: category, error } = await useSanityData<MachineCategory | null>(
  `machine-category-${slug}`,
  MACHINE_CATEGORY_BY_SLUG_QUERY,
  { slug },
)

assertFound(category.value, error.value)

const { data: machines } = await useSanityData<Machine[]>(
  `machines-${slug}`,
  MACHINES_BY_CATEGORY_QUERY,
  { slug },
)

const { data: categories } = await useSanityData<MachineCategory[]>('machine-categories', MACHINE_CATEGORIES_QUERY)

const img = useSanityImage()
const share = (source?: { asset?: { _ref?: string } } | null) =>
  source?.asset?._ref
    ? img(source).width(1200).height(630).fit('crop').auto('format').url()
    : undefined

const ogImage = computed(
  () => share(category.value?.seo?.ogImage) || share(category.value?.image),
)

// Category descriptions are short by nature, so pad a bare one with the leasing
// pitch rather than shipping a 40-character meta description.
const metaDescription = computed(() => {
  const override = loc(category.value?.seo?.metaDescription)
  if (override) return override
  const own = loc(category.value?.description)?.trim()
  if (!own) return t('meta.leasingDescription')
  if (own.length >= 70) return truncateAtWord(own, 155)
  return truncateAtWord(`${own} ${t('meta.leasingDescription')}`, 155)
})

useSeoMeta({
  title: () => loc(category.value?.seo?.metaTitle) || loc(category.value?.name) || t('leasing.title'),
  description: () => metaDescription.value,
  ogTitle: () => `${loc(category.value?.name)}, ${t('leasing.title')}`,
  ogDescription: () => metaDescription.value,
  ogImage: () => ogImage.value,
})

const others = computed(() => (categories.value ?? []).filter((c) => c.slug?.current !== slug))
</script>

<template>
  <div v-if="category" class="bg-steel text-white">
    <!-- Header -->
    <section class="cut-b relative overflow-hidden bg-steel-2">
      <div v-if="category.image" class="absolute inset-0 overflow-hidden" aria-hidden="true">
        <AppImage
          :source="category.image"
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
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-steel via-steel/80 to-steel/50"
        aria-hidden="true"
      />
      <div class="relative mx-auto max-w-6xl px-4 pb-24 pt-32 sm:pb-28 sm:pt-44">
        <AppBreadcrumb
          :items="[{ name: t('leasing.title'), to: localePath('/arrendamiento') }, { name: loc(category.name) || '' }]"
          accent="machine"
        />
        <h1 class="font-display text-6xl leading-none sm:text-8xl">{{ loc(category.name) }}</h1>
        <p
          v-if="loc(category.description)"
          class="mt-5 max-w-2xl font-subtitle text-lg leading-relaxed text-white/85"
        >
          {{ loc(category.description) }}
        </p>
      </div>
    </section>

    <!-- Machines -->
    <section class="mx-auto max-w-6xl px-4 py-16">
      <div v-if="machines?.length" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Reveal
          v-for="(m, i) in machines"
          :key="m._id"
          :delay="(i % 3) * 100"
          variant="wipe"
          style="--wipe-color: var(--color-steel-3)"
        >
          <MachineCard :machine="m" />
        </Reveal>
      </div>
      <div v-else class="bg-steel-2 p-10 text-center ring-1 ring-white/5">
        <p class="mx-auto max-w-[50ch] font-subtitle text-lg leading-relaxed text-white/80">{{ t('leasing.noMachines') }}</p>
        <UiButton
          :to="contactLink('machineCategory', loc(category.name))"
          variant="machine"
          class="mt-6"
        >
          {{ t('actions.requestQuote') }}
        </UiButton>
      </div>
    </section>

    <nav v-if="others.length" :aria-label="t('leasing.otherCategories')" class="border-t border-white/10">
      <div class="mx-auto max-w-6xl px-4 py-12">
        <h2 class="font-display text-3xl text-white">{{ t('leasing.otherCategories') }}</h2>
        <ul class="mt-5 flex flex-wrap gap-3 font-subtitle">
          <li v-for="c in others" :key="c._id">
            <NuxtLink
              :to="localePath(`/arrendamiento/${c.slug?.current}`)"
              class="inline-flex min-h-11 items-center px-4 text-white ring-1 ring-white/30 hover:text-machine hover:ring-machine"
            >
              {{ loc(c.name) }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </nav>
  </div>
</template>
