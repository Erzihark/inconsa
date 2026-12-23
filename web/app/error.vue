<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const localePath = useLocalePath()

const isNotFound = computed(() => props.error?.statusCode === 404)
const code = computed(() => String(props.error?.statusCode ?? 500))
const links = [
  { to: '/proyectos', label: 'nav.projects' },
  { to: '/servicios', label: 'nav.services' },
  { to: '/arrendamiento', label: 'nav.leasing' },
  { to: '/contacto', label: 'nav.contact' },
]

useSeoMeta({
  title: () => (isNotFound.value ? t('error.notFoundTitle') : t('error.genericTitle')),
  robots: 'noindex',
})
</script>

<template>
  <main class="relative flex min-h-svh flex-col justify-center overflow-hidden bg-ink text-white">
    <div class="pointer-events-none absolute inset-0 bg-grid text-white/[0.05]" aria-hidden="true" />
    <div class="bg-stripes absolute inset-x-0 top-0 h-2" aria-hidden="true" />
    <div class="relative mx-auto w-full max-w-6xl px-4 py-24 font-subtitle">
      <p class="font-bold text-accent">Error {{ code }}</p>
      <h1 class="mt-4 max-w-3xl font-display text-6xl leading-none sm:text-8xl">
        {{ isNotFound ? t('error.notFoundTitle') : t('error.genericTitle') }}
      </h1>
      <p class="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
        {{ isNotFound ? t('error.notFoundText') : t('error.genericText') }}
      </p>
      <UiButton :to="localePath('/')" class="mt-10">{{ t('actions.backHome') }}</UiButton>
      <ul class="mt-8 flex flex-wrap gap-x-8">
        <li v-for="l in links" :key="l.to">
          <NuxtLink :to="localePath(l.to)" class="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent">
            {{ t(l.label) }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </main>
</template>
