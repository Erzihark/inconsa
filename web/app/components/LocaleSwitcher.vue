<script setup lang="ts">
const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
</script>

<template>
  <nav :aria-label="t('a11y.language')" class="flex items-center font-subtitle text-sm">
    <NuxtLink
      v-for="l in locales"
      :key="l.code"
      :to="switchLocalePath(l.code)"
      :lang="l.language"
      :hreflang="l.language"
      :aria-label="`${l.code.toUpperCase()}, ${l.name}`"
      :aria-current="l.code === locale ? 'true' : undefined"
      class="flex min-h-11 min-w-9 items-center justify-center uppercase"
      :class="l.code === locale ? 'font-bold text-white' : 'text-white/70 hover:text-white'"
    >
      {{ l.code }}
    </NuxtLink>
  </nav>
</template>
