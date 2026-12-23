<script setup lang="ts">
import type { ClientDoc } from '~/types/content'
defineProps<{ clients: ClientDoc[] }>()
</script>

<template>
  <!-- Static on purpose: moving logos cannot be read, and need a pause control. -->
  <ul class="flex flex-wrap items-center justify-center gap-x-14 gap-y-10">
    <li v-for="c in clients" :key="c._id" class="flex h-16 items-center">
      <AppImage
        v-if="c.logo"
        :source="c.logo"
        :alt="c.name"
        :widths="[160, 320]"
        sizes="160px"
        img-class="max-h-16 w-auto max-w-40 object-contain"
      />
      <span v-else class="font-display text-2xl tracking-wide text-ink/75">{{ c.name }}</span>
    </li>
  </ul>
</template>
