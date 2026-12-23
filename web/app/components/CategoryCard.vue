<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import type { MachineCategory } from '~/types/content'
const props = defineProps<{ category: MachineCategory }>()
const loc = useLocalized()
const { t } = useI18n()
const localePath = useLocalePath()
const to = computed(() => localePath(`/arrendamiento/${props.category.slug?.current}`))
</script>

<template>
  <NuxtLink
    :to="to"
    class="group relative flex h-full flex-col overflow-hidden bg-steel-2 ring-1 ring-white/10 transition-shadow duration-300 hover:ring-2 hover:ring-machine"
  >
    <div class="relative h-56 overflow-hidden bg-steel-3 sm:h-64">
      <AppImage
        :source="category.image"
        alt=""
        :widths="[400, 640, 960]"
        sizes="(min-width: 1152px) 560px, (min-width: 640px) 50vw, 100vw"
        img-class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
    </div>
    <div class="flex flex-1 flex-col p-6">
      <h3 class="font-display text-3xl leading-none text-white">{{ loc(category.name) }}</h3>
      <p v-if="loc(category.description)" class="mt-2.5 font-body leading-relaxed text-white/75">
        {{ loc(category.description) }}
      </p>
      <span class="mt-auto inline-flex items-center gap-2 pt-5 font-subtitle text-sm font-bold text-machine">
        {{ t('leasing.viewMachines') }}
        <PhArrowRight
          :size="16"
          weight="bold"
          aria-hidden="true"
          class="transition-transform duration-300 group-hover:translate-x-1"
        />
      </span>
    </div>
  </NuxtLink>
</template>
