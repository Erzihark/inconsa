<script setup lang="ts">
import type { Project, Service } from '~/types/content'
import { PROJECTS_BY_CATEGORY_QUERY, SERVICE_BY_GROUP_QUERY } from '~/utils/queries'
import { groupFromSlug, SERVICE_ORDER, SERVICE_SCOPE, servicePath } from '~/utils/services'

const route = useRoute()
const { t } = useI18n()
const loc = useLocalized()
const localePath = useLocalePath()
const site = useSiteConfig()

// Unknown slugs stop here, before setup runs.
definePageMeta({ validate: (to) => Boolean(groupFromSlug(to.params.slug as string)) })
const group = groupFromSlug(route.params.slug as string)!

const [{ data: service }, { data: projects }] = await Promise.all([
  useSanityData<Service | null>(`service-${group}`, SERVICE_BY_GROUP_QUERY, { group }),
  useSanityData<Project[]>(`service-projects-${group}`, PROJECTS_BY_CATEGORY_QUERY, { category: group }),
])

const heading = computed(() => t(`services.pages.${group}.heading`))
const body = computed(() => loc(service.value?.body))
const scope = computed(() =>
  (service.value?.scope?.length ? service.value.scope : SERVICE_SCOPE[group]).map((i) => loc(i)).filter(Boolean),
)
const others = SERVICE_ORDER.filter((g) => g !== group)

const description = computed(
  () => loc(service.value?.seo?.metaDescription) || t(`services.pages.${group}.metaDescription`),
)
const img = useSanityImage()
useSeoMeta({
  title: () => loc(service.value?.seo?.metaTitle) || t(`services.pages.${group}.metaTitle`),
  description: () => description.value,
  ogDescription: () => description.value,
  ...(service.value?.image?.asset
    ? { ogImage: img(service.value.image).width(1200).height(630).fit('crop').auto('format').url() }
    : {}),
})

useSchemaOrg([
  {
    '@type': 'Service',
    '@id': `${site.url}${localePath(servicePath(group))}#service`,
    'name': heading.value,
    'description': description.value,
    'serviceType': t(`services.groups.${group}`),
    'provider': { '@id': `${site.url}/#identity` },
    'areaServed': { '@type': 'State', 'name': 'Quintana Roo' },
    'hasOfferCatalog': {
      '@type': 'OfferCatalog',
      'name': heading.value,
      'itemListElement': scope.value.map((name) => ({
        '@type': 'Offer',
        'itemOffered': { '@type': 'Service', name },
      })),
    },
  },
])
</script>

<template>
  <div>
    <PageHeader
      :title="heading"
      :lead="t(`services.pages.${group}.lead`)"
      :crumbs="[{ name: t('services.title'), to: localePath('/servicios') }, { name: t(`services.groups.${group}`) }]"
    />

    <section class="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:py-20 md:grid-cols-[3fr_2fr] md:gap-16">
      <div>
        <div v-if="body?.length" class="rich text-lg"><SanityContent :value="body" /></div>
        <p v-else class="max-w-[62ch] font-body text-lg leading-relaxed text-ink/80">
          {{ t(`services.pages.${group}.body`) }}
        </p>
        <h2 class="mb-6 mt-12 font-display text-3xl text-ink sm:text-4xl">{{ t('services.scopeTitle') }}</h2>
        <ScopeList :items="scope" />
      </div>
      <aside>
        <AppImage
          v-if="service?.image"
          :source="service.image"
          :alt="heading"
          :widths="[400, 800]"
          sizes="(min-width: 768px) 40vw, 100vw"
          img-class="mb-8 aspect-[4/3] w-full object-cover"
        />
        <nav :aria-label="t('services.otherServices')" class="border-t-4 border-accent bg-surface p-6 sm:p-8">
          <h2 class="font-display text-2xl text-ink">{{ t('services.otherServices') }}</h2>
          <ul class="mt-3 divide-y divide-ink/10 font-subtitle">
            <li v-for="g in others" :key="g">
              <NuxtLink
                :to="localePath(servicePath(g))"
                class="flex min-h-12 items-center text-ink underline-offset-4 hover:underline"
              >
                {{ t(`services.groups.${g}`) }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </aside>
    </section>

    <section v-if="projects?.length" class="mx-auto max-w-6xl px-4 pb-20 sm:pb-28">
      <SectionHeading :title="t('services.relatedProjects')" class="mb-10" />
      <ProjectRow :projects="projects" />
    </section>

    <CtaBand topic="service" :subject="heading" />
  </div>
</template>
