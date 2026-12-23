<script setup lang="ts">
import type { SanityImage } from '~/types/content'
defineProps<{ image?: SanityImage | null }>()
const { t } = useI18n()
const localePath = useLocalePath()
const contactLink = useContactLink()

// The last word of the headline takes the accent colour.
const title = computed(() => {
  const words = t('home.heroTitle').split(' ')
  return { last: words.pop(), rest: words.join(' ') }
})
</script>

<template>
  <section class="cut-b relative flex min-h-[92svh] items-center overflow-hidden bg-ink text-white">
    <div v-if="image" class="absolute inset-0 overflow-hidden" aria-hidden="true">
      <AppImage
        :source="image"
        alt=""
        loading="eager"
        fetchpriority="high"
        :widths="[640, 960, 1440, 1920]"
        :quality="55"
        sizes="100vw"
        img-class="kenburns absolute inset-0 h-full w-full object-cover"
      />
    </div>
    <!-- Dark on the text side only, so the photo of the work stays visible. -->
    <div
      class="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/60 md:bg-gradient-to-r md:from-ink md:via-ink/80 md:to-ink/20"
      aria-hidden="true"
    />
    <div class="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/80 to-transparent" aria-hidden="true" />

    <div class="relative mx-auto w-full max-w-6xl px-4 pb-32 pt-28">
      <!-- No entrance animation on the headline: it is the LCP element. -->
      <h1 class="max-w-4xl font-display text-6xl leading-[0.9] sm:text-7xl md:text-8xl">
        {{ title.rest }} <span class="text-accent">{{ title.last }}</span>
      </h1>
      <p class="mt-6 max-w-xl font-subtitle text-lg leading-relaxed text-white/85 sm:text-xl">
        {{ t('home.heroSubtitle') }}
      </p>
      <div class="rise mt-10 flex flex-wrap gap-4">
        <UiButton :to="contactLink('general')" arrow>{{ t('actions.requestQuote') }}</UiButton>
        <UiButton :to="localePath('/proyectos')" variant="outline-light">{{ t('actions.viewProjects') }}</UiButton>
      </div>
    </div>
  </section>
</template>
