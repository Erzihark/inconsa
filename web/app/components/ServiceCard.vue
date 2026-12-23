<script setup lang="ts">
import type { Component } from 'vue'
import { PhArrowRight, PhBuildings, PhCompassTool, PhDrop, PhTruck } from '@phosphor-icons/vue'
import type { Service } from '~/types/content'
import { servicePath, type ServiceGroup } from '~/utils/services'

withDefaults(defineProps<{ service: Service; feature?: boolean }>(), { feature: false })
const loc = useLocalized()
const { t } = useI18n()
const localePath = useLocalePath()

const icons: Record<ServiceGroup, Component> = {
  infrastructure: PhDrop,
  urbanization: PhBuildings,
  projects: PhCompassTool,
  equipment: PhTruck,
}
</script>

<template>
  <NuxtLink
    :to="localePath(servicePath(service.group))"
    class="group relative flex h-full flex-col overflow-hidden p-7 transition-colors duration-300 sm:p-8"
    :class="feature ? 'bg-ink text-white hover:bg-ink-700' : 'bg-surface text-ink ring-1 ring-ink/10 hover:ring-ink'"
  >
    <!-- Feature cells carry a blueprint texture so the grid is not four flat boxes. -->
    <span v-if="feature" class="pointer-events-none absolute inset-0 bg-grid text-white/[0.06]" aria-hidden="true" />
    <component
      :is="icons[service.group]"
      :size="40"
      weight="light"
      aria-hidden="true"
      class="relative"
      :class="feature ? 'text-accent' : 'text-ink'"
    />
    <h3 class="relative mt-6 font-display text-3xl leading-none sm:text-4xl">{{ loc(service.title) }}</h3>
    <p
      v-if="loc(service.description)"
      class="relative mt-3 max-w-[55ch] font-subtitle leading-relaxed"
      :class="feature ? 'text-white/80' : 'text-ink/75'"
    >
      {{ loc(service.description) }}
    </p>
    <span class="relative mt-auto inline-flex items-center gap-2 pt-6 font-subtitle text-sm font-bold">
      {{ service.group === 'equipment' ? t('leasing.viewMachines') : t('services.viewService') }}
      <PhArrowRight
        :size="16"
        weight="bold"
        aria-hidden="true"
        class="transition-transform duration-300 group-hover:translate-x-1"
      />
    </span>
  </NuxtLink>
</template>
