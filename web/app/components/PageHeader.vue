<script setup lang="ts">
defineProps<{ title?: string; lead?: string; crumbs?: { name: string; to?: string }[] }>()
</script>

<template>
  <section class="cut-b relative overflow-hidden bg-ink text-white">
    <div class="pointer-events-none absolute inset-0 bg-grid text-white/[0.06]" aria-hidden="true" />
    <div class="relative mx-auto max-w-6xl px-4 pb-20 pt-28 sm:pb-28 sm:pt-32">
      <AppBreadcrumb :items="crumbs ?? [{ name: title ?? '' }]" />
      <h1 class="rise max-w-4xl font-display text-5xl leading-none sm:text-7xl">
        <slot>{{ title }}</slot>
      </h1>
      <p
        v-if="lead"
        class="rise mt-5 max-w-2xl font-subtitle text-lg leading-relaxed text-white/80"
        style="animation-delay: 80ms"
      >
        {{ lead }}
      </p>
    </div>
  </section>
</template>
