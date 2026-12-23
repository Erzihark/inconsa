<script setup lang="ts">
import type { ClientDoc, Figure, Project, Service } from '~/types/content'
import { CLIENTS_QUERY, HOME_PHOTOS_QUERY, HOME_PROJECTS_QUERY, SERVICES_QUERY } from '~/utils/queries'

const { t } = useI18n()
const localePath = useLocalePath()
const loc = useLocalized()

const { data: settings } = useSiteSettings()
const { data: projects } = useSanityData<Project[]>('home-projects', HOME_PROJECTS_QUERY)
const { data: services } = useSanityData<Service[]>('services', SERVICES_QUERY)
const { data: clients } = useSanityData<ClientDoc[]>('clients', CLIENTS_QUERY)
const heroImage = computed(() => settings.value?.heroImage ?? projects.value?.[0]?.coverImage ?? null)
const { data: photos } = useSanityData<Figure[]>('home-photos', HOME_PHOTOS_QUERY)
// A gallery photo that the page does not already show higher up.
const photo = computed(() => {
  const used = [heroImage.value, ...(projects.value ?? []).map((p) => p.coverImage)].map((i) => i?.asset?._ref)
  return photos.value?.find((p) => !used.includes(p.asset?._ref)) ?? photos.value?.[0]
})

const about = computed(() => loc(settings.value?.about))
const years = new Date().getFullYear() - 2006

// Services bento: cells 1 and 4 of every group of four run wide, so a run of
// four services tiles a 3-col grid exactly (2+1 / 1+2) with no empty cell.
const isFeatureCell = (i: number) => i % 4 === 0 || i % 4 === 3

// One or two logos argue against the company rather than for it.
const showClients = computed(() => (clients.value?.length ?? 0) >= 3)

// siteSettings.defaultSeo lets the client retitle the home page from the Studio
// without a deploy; the i18n strings are the fallback.
useSeoMeta({
  title: () => loc(settings.value?.defaultSeo?.metaTitle) || t('meta.homeTitle'),
  description: () => loc(settings.value?.defaultSeo?.metaDescription) || t('meta.homeDescription'),
})
</script>

<template>
  <div>
    <HomeHero :image="heroImage" />

    <!-- Proof band: facts that hold whatever the CMS contains, not live counts. -->
    <section class="cut-t cut-join relative bg-accent text-ink">
      <div class="mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-24 md:grid-cols-[auto_1fr] md:items-center md:gap-16 md:pt-28">
        <p class="flex items-end gap-4">
          <span class="font-display text-[7rem] leading-[0.8] sm:text-[9rem]">
            <StatCounter :to="years" />
          </span>
          <span class="max-w-[10ch] font-subtitle text-lg font-bold leading-tight">{{ t('home.proof.years') }}</span>
        </p>
        <dl class="grid gap-6 font-subtitle sm:grid-cols-3">
          <div v-for="k in ['scope', 'region', 'sector']" :key="k" class="border-t-2 border-ink pt-3">
            <dt class="font-bold">{{ t(`home.proof.${k}Title`) }}</dt>
            <dd class="mt-1 leading-relaxed">{{ t(`home.proof.${k}Text`) }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- Featured projects -->
    <section v-if="projects?.length" class="mx-auto max-w-6xl px-4 py-20 sm:py-28">
      <div class="mb-12 flex flex-wrap items-end justify-between gap-4">
        <SectionHeading :title="t('home.featuredProjects')" />
        <NuxtLink
          :to="localePath('/proyectos')"
          class="inline-flex min-h-11 items-center font-subtitle font-bold underline decoration-accent decoration-4 underline-offset-8 hover:decoration-ink"
        >
          {{ t('actions.allProjects') }}
        </NuxtLink>
      </div>
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Reveal
          v-for="(p, i) in projects"
          :key="p._id"
          :delay="i * 80"
          variant="wipe"
          :class="i === 2 ? 'max-lg:sm:hidden' : ''"
        >
          <ProjectCard :project="p" />
        </Reveal>
      </div>
    </section>

    <!-- Who we are -->
    <section v-if="about?.length" class="bg-surface">
      <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:py-28 md:grid-cols-2 md:gap-16">
        <div>
          <SectionHeading :title="t('home.aboutTitle')" class="mb-6" />
          <div class="rich text-lg"><RichText :value="about" /></div>
          <NuxtLink
            :to="localePath('/nosotros')"
            class="mt-2 inline-flex min-h-11 items-center font-subtitle font-bold underline decoration-accent decoration-4 underline-offset-8 hover:decoration-ink"
          >
            {{ t('home.aboutLink') }}
          </NuxtLink>
        </div>
        <Reveal variant="wipe">
          <AppImage
            :source="photo"
            :widths="[480, 800, 1200]"
            sizes="(min-width: 1152px) 544px, (min-width: 768px) 50vw, 100vw"
            img-class="aspect-[4/3] w-full object-cover"
          />
        </Reveal>
      </div>
    </section>

    <!-- Services: asymmetric bento, wide cells carry the dark blueprint texture -->
    <section v-if="services?.length" class="mx-auto max-w-6xl px-4 py-20 sm:py-28">
      <SectionHeading :title="t('home.ourServices')" class="mb-12 max-w-2xl" />
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Reveal
          v-for="(s, i) in services"
          :key="s._id"
          :delay="(i % 2) * 80"
          :class="isFeatureCell(i) ? 'lg:col-span-2' : ''"
        >
          <ServiceCard :service="s" :feature="isFeatureCell(i)" />
        </Reveal>
      </div>
    </section>

    <section v-if="showClients" class="bg-surface">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <SectionHeading :title="t('home.ourClients')" align="center" class="mb-12" />
        <ClientWall :clients="clients!" />
      </div>
    </section>

    <CtaBand />
  </div>
</template>
