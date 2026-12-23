<script setup lang="ts">
/** What a service covers, as a two-column list with accent markers. */
defineProps<{ items: (string | undefined)[] }>()
</script>

<template>
  <ul class="grid gap-x-8 gap-y-3 font-subtitle text-ink sm:grid-cols-2">
    <li v-for="(item, i) in items" :key="i" class="flex items-start gap-3 leading-snug">
      <span class="mt-1.5 size-2.5 shrink-0 bg-accent ring-1 ring-ink/40" aria-hidden="true" />{{ item }}
    </li>
  </ul>
</template>
