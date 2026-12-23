<script setup lang="ts">
import type { ClientDoc } from '~/types/content'
import { CLIENTS_QUERY } from '~/utils/queries'

const { t } = useI18n()
const loc = useLocalized()
const { data: clients } = useSanityData<ClientDoc[]>('clients', CLIENTS_QUERY)
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

useSeoMeta({ title: () => t('meta.clientsTitle'), description: () => t('meta.clientsDescription') })
</script>

<template>
  <div>
    <PageHeader :title="t('nav.clients')" :lead="t('clients.lead')" />
    <section class="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:pb-28">
      <ul v-if="clients?.length" class="divide-y divide-ink/15">
        <li
          v-for="c in clients"
          :key="c._id"
          class="grid gap-x-10 gap-y-4 py-8 sm:grid-cols-[12rem_1fr] sm:items-center"
        >
          <div class="flex h-24 items-center justify-center bg-white p-4">
            <AppImage
              v-if="c.logo"
              :source="c.logo"
              alt=""
              :widths="[160, 320]"
              sizes="160px"
              img-class="max-h-16 w-auto max-w-40 object-contain"
            />
            <span v-else class="text-center font-display text-xl text-ink/75" aria-hidden="true">{{ c.name }}</span>
          </div>
          <div class="font-subtitle">
            <h2 class="font-display text-3xl leading-none text-ink">{{ c.name }}</h2>
            <p v-if="loc(c.description)" class="mt-2 max-w-[65ch] text-lg leading-relaxed text-ink/80">
              {{ loc(c.description) }}
            </p>
            <a
              v-if="c.website"
              :href="c.website"
              target="_blank"
              rel="noopener"
              class="inline-flex min-h-9 items-center text-danger-ink underline underline-offset-4"
            >
              {{ host(c.website) }}
            </a>
          </div>
        </li>
      </ul>
      <p v-else class="py-16 text-center font-subtitle text-lg text-ink/75">{{ t('clients.empty') }}</p>
    </section>
    <CtaBand topic="clients" />
  </div>
</template>
