<script setup lang="ts">
import { PhCheck } from '@phosphor-icons/vue'
import type { ProjectStatus } from '~/types/content'
const props = defineProps<{ status: ProjectStatus }>()
const { t } = useI18n()
const isDone = computed(() => props.status === 'completed')
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 px-2.5 py-1 font-subtitle text-sm font-bold"
    :class="isDone ? 'bg-white text-ink' : 'bg-accent text-ink'"
  >
    <PhCheck v-if="isDone" :size="14" weight="bold" aria-hidden="true" />
    <span v-else class="size-2 bg-ink" aria-hidden="true" />
    {{ isDone ? t('projects.statusCompleted') : t('projects.statusInProgress') }}
  </span>
</template>
