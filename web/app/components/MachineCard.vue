<script setup lang="ts">
import type { Machine } from '~/types/content'
const props = defineProps<{ machine: Machine }>()
const loc = useLocalized()
const { t, locale } = useI18n()
const contactLink = useContactLink()

const rate = computed(() => {
  const r = props.machine.rental
  if (!r?.hourly || !r.hourlyRate) return undefined
  return new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'es-MX', {
    style: 'currency',
    currency: 'MXN',
    currencyDisplay: locale.value === 'en' ? 'code' : 'symbol',
    maximumFractionDigits: 0,
  }).format(r.hourlyRate)
})
const modes = computed(() =>
  [
    props.machine.rental?.hourly && t('leasing.byHour'),
    props.machine.rental?.perProject && t('leasing.byProject'),
  ].filter(Boolean),
)
</script>

<template>
  <article class="flex h-full flex-col overflow-hidden bg-steel-2 ring-1 ring-white/10">
    <div class="relative aspect-[4/3] overflow-hidden bg-steel-3">
      <AppImage
        :source="machine.images?.[0]"
        :alt="loc(machine.name) || ''"
        :widths="[400, 640, 960]"
        sizes="(min-width: 1152px) 368px, (min-width: 640px) 50vw, 100vw"
        img-class="absolute inset-0 h-full w-full object-cover"
      />
    </div>

    <div class="flex flex-1 flex-col p-6 font-subtitle">
      <h2 class="font-display text-3xl leading-none text-white">{{ loc(machine.name) }}</h2>
      <p v-if="loc(machine.description)" class="mt-2 leading-relaxed text-white/75">
        {{ loc(machine.description) }}
      </p>

      <dl v-if="machine.specs?.length" class="mt-4">
        <div
          v-for="(s, i) in machine.specs"
          :key="i"
          class="flex justify-between gap-3 border-b border-white/10 py-2"
        >
          <dt class="text-white/70">{{ loc(s.label) }}</dt>
          <dd class="tabular text-right font-bold text-white">{{ s.value }}</dd>
        </div>
      </dl>

      <p v-if="rate" class="mt-5 text-white/75">
        <span class="tabular text-2xl font-bold text-white">{{ rate }}</span> {{ t('leasing.perHour') }}
      </p>
      <p v-if="modes.length" class="mt-4 text-white/75">
        {{ t('leasing.rental') }}: <span class="font-bold text-white">{{ modes.join(', ') }}</span>
      </p>
      <p v-if="loc(machine.rental?.notes)" class="mt-1 text-sm leading-relaxed text-white/75">
        {{ loc(machine.rental?.notes) }}
      </p>

      <div class="mt-auto pt-6">
        <UiButton :to="contactLink('machine', loc(machine.name))" variant="machine" class="w-full">
          {{ t('actions.requestQuote') }}
        </UiButton>
      </div>
    </div>
  </article>
</template>
