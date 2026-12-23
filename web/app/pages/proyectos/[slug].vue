<script setup lang="ts">
import type { Project } from '~/types/content'
import { PROJECT_BY_SLUG_QUERY, RELATED_PROJECTS_QUERY } from '~/utils/queries'
import { servicePath } from '~/utils/services'

const route = useRoute()
const { t, locale } = useI18n()
const loc = useLocalized()
const localePath = useLocalePath()
const site = useSiteConfig()

const slug = route.params.slug as string
const { data: project, error } = await useSanityData<Project | null>(
  `project-${slug}`,
  PROJECT_BY_SLUG_QUERY,
  { slug },
)

assertFound(project.value, error.value)

const { data: related } = await useSanityData<Project[]>(
  `project-related-${slug}`,
  RELATED_PROJECTS_QUERY,
  { slug, category: project.value?.category ?? '' },
)

const clientName = computed(() => {
  const c = project.value?.client
  return c && typeof c === 'object' ? c.name : typeof c === 'string' ? c : null
})

const formattedDate = computed(() => {
  if (!project.value?.date) return null
  const d = new Date(project.value.date)
  if (Number.isNaN(d.getTime())) return project.value.date
  return d.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'es-MX', {
    year: 'numeric',
    month: 'long',
  })
})

const description = computed(() => loc(project.value?.description))

const facts = computed(() =>
  [
    {
      label: t('projects.status'),
      value: t(project.value?.status === 'completed' ? 'projects.statusCompleted' : 'projects.statusInProgress'),
    },
    { label: t('projects.location'), value: project.value?.location },
    { label: t('projects.client'), value: clientName.value },
    { label: t('projects.date'), value: formattedDate.value },
    {
      label: t('projects.service'),
      value: project.value?.category && t(`services.groups.${project.value.category}`),
      to: project.value?.category && localePath(servicePath(project.value.category)),
    },
  ].filter((f) => !!f.value),
)

const img = useSanityImage()
const share = (source?: { asset?: { _ref?: string } } | null) =>
  source?.asset?._ref
    ? img(source).width(1200).height(630).fit('crop').auto('format').url()
    : undefined

// The editor's own share image wins; otherwise crop the cover to 1200x630.
const ogImage = computed(
  () => share(project.value?.seo?.ogImage) || share(project.value?.coverImage),
)

// Meta description, best available first: the editor's override, then the
// project's own prose trimmed to a snippet, then title + location as a floor.
const metaDescription = computed(() => {
  const override = loc(project.value?.seo?.metaDescription)
  if (override) return override
  const prose = loc(project.value?.excerpt)?.replace(/\s+/g, ' ').trim()
  if (prose && prose.length > 60) return truncateAtWord(prose, 155)
  const title = loc(project.value?.title)
  const where = project.value?.location
  const padded = where
    ? `${title}, ${where}. ${t('meta.projectsDescription')}`
    : t('meta.projectsDescription')
  return truncateAtWord(padded, 155)
})

useSeoMeta({
  title: () => loc(project.value?.seo?.metaTitle) || loc(project.value?.title) || t('projects.title'),
  description: () => metaDescription.value,
  ogTitle: () => loc(project.value?.title) || t('projects.title'),
  ogDescription: () => metaDescription.value,
  ogImage: () => ogImage.value,
})

// Schema.org has no "construction project" type that Google reads; CreativeWork
// is the accepted fit for a portfolio entry and ties the work to the company.
useSchemaOrg([
  {
    '@type': 'CreativeWork',
    '@id': `${site.url}${localePath(`/proyectos/${slug}`)}#project`,
    'name': loc(project.value?.title),
    'description': metaDescription.value,
    'creator': { '@id': `${site.url}/#identity` },
    ...(ogImage.value ? { image: ogImage.value } : {}),
    ...(project.value?.location
      ? { locationCreated: { '@type': 'Place', 'name': project.value.location } }
      : {}),
  },
])
</script>

<template>
  <div v-if="project">
    <!-- Hero cover -->
    <section class="cut-b relative overflow-hidden bg-ink text-white">
      <div v-if="project.coverImage" class="absolute inset-0 overflow-hidden" aria-hidden="true">
        <AppImage
          :source="project.coverImage"
          alt=""
          loading="eager"
          fetchpriority="high"
          :widths="[640, 960, 1440, 1920]"
          :quality="60"
          sizes="100vw"
          img-class="kenburns absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/40"
        aria-hidden="true"
      />
      <div class="relative mx-auto max-w-6xl px-4 pb-24 pt-32 sm:pb-32 sm:pt-52">
        <AppBreadcrumb
          :items="[{ name: t('projects.title'), to: localePath('/proyectos') }, { name: loc(project.title) || '' }]"
        />
        <h1 class="max-w-4xl font-display text-6xl leading-none sm:text-8xl">{{ loc(project.title) }}</h1>
      </div>
    </section>

    <!-- Facts first: they exist for every project, a written description may not. -->
    <section class="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:py-20 md:grid-cols-[1fr_2fr] md:gap-16">
      <dl class="self-start border-t-4 border-accent font-subtitle">
        <div v-for="f in facts" :key="f.label" class="border-b border-ink/15 py-4">
          <dt class="text-sm text-ink/70">{{ f.label }}</dt>
          <dd class="mt-0.5 text-lg font-bold text-ink">
            <NuxtLink v-if="f.to" :to="f.to" class="underline underline-offset-4">{{ f.value }}</NuxtLink>
            <template v-else>{{ f.value }}</template>
          </dd>
        </div>
      </dl>
      <div>
        <template v-if="description?.length">
          <SectionHeading :title="t('projects.aboutProject')" class="mb-6" />
          <div class="rich mb-14 text-lg"><SanityContent :value="description" /></div>
        </template>
        <template v-if="project.images?.length">
          <SectionHeading :title="t('projects.gallery')" class="mb-8" />
          <ImageGallery :images="project.images" compact />
        </template>
      </div>
    </section>

    <section v-if="related?.length" class="mx-auto max-w-6xl px-4 pb-20 sm:pb-28">
      <SectionHeading :title="t('projects.related')" class="mb-10" />
      <ProjectRow :projects="related" />
    </section>

    <CtaBand topic="project" :subject="loc(project.title)" />
  </div>
</template>
