<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import type { Service } from '~/types/content'
import { SERVICES_QUERY } from '~/utils/queries'
import { SERVICE_ORDER, SERVICE_SCOPE, servicePath } from '~/utils/services'

const { t } = useI18n()
const loc = useLocalized()
const localePath = useLocalePath()
const { data: services } = useSanityData<Service[]>('services', SERVICES_QUERY)

const ordered = computed(() =>
  [...(services.value ?? [])].sort((a, b) => SERVICE_ORDER.indexOf(a.group) - SERVICE_ORDER.indexOf(b.group)),
)
const scopeOf = (s: Service) =>
  (s.scope?.length ? s.scope : SERVICE_SCOPE[s.group]).map((i) => loc(i)).filter(Boolean)

useSeoMeta({
  title: () => t('meta.servicesTitle'),
  description: () => t('meta.servicesDescription'),
})
</script>

<template>
  <div>
    <PageHeader :title="t('services.title')" :lead="t('services.lead')" />

    <!-- One row per service line: name, what it covers, where to go. -->
    <section class="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:pb-28">
      <article
        v-for="s in ordered"
        :key="s._id"
        class="grid gap-x-12 gap-y-6 border-b-2 border-ink py-12 last:border-b-0 md:grid-cols-[2fr_3fr]"
      >
        <div>
          <h2 class="font-display text-4xl leading-none text-ink sm:text-5xl">
            <NuxtLink :to="localePath(servicePath(s.group))" class="hover:underline hover:decoration-accent">
              {{ loc(s.title) }}
            </NuxtLink>
          </h2>
          <AppImage
            v-if="s.image"
            :source="s.image"
            :alt="loc(s.title)"
            :widths="[400, 800]"
            sizes="(min-width: 768px) 40vw, 100vw"
            img-class="mt-6 aspect-[4/3] w-full object-cover"
          />
        </div>
        <div>
          <p v-if="loc(s.description)" class="max-w-[60ch] font-body text-lg leading-relaxed text-ink/80">
            {{ loc(s.description) }}
          </p>
          <ScopeList :items="scopeOf(s)" class="mt-6" />
          <NuxtLink
            :to="localePath(servicePath(s.group))"
            class="group mt-6 inline-flex min-h-11 items-center gap-2 font-subtitle font-bold text-ink"
            :aria-label="`${t('services.viewService')}: ${loc(s.title)}`"
          >
            {{ s.group === 'equipment' ? t('leasing.viewMachines') : t('services.viewService') }}
            <PhArrowRight
              :size="18"
              weight="bold"
              aria-hidden="true"
              class="transition-transform duration-300 group-hover:translate-x-1"
            />
          </NuxtLink>
        </div>
      </article>
    </section>

    <CtaBand topic="services" />
  </div>
</template>
