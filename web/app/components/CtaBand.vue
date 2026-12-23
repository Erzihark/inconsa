<script setup lang="ts">
/** Closing call to action: one quote button, with the phone as the direct route. */
import { PhPhone } from '@phosphor-icons/vue'
import type { ContactTopic } from '~/composables/useContactLink'

withDefaults(
  defineProps<{ topic?: ContactTopic; subject?: string; tone?: 'accent' | 'machine' }>(),
  { topic: 'general', tone: 'accent' },
)
const { t } = useI18n()
const contactLink = useContactLink()
const { contact, phoneHref } = useSiteContact()
</script>

<template>
  <section :class="tone === 'machine' ? 'bg-machine text-steel' : 'bg-accent text-ink'">
    <div class="mx-auto flex max-w-6xl flex-col items-start gap-8 px-4 py-16 sm:py-20 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 class="max-w-xl font-display text-4xl leading-none sm:text-6xl">{{ t(tone === 'machine' ? 'leasing.ctaTitle' : 'home.cta.title') }}</h2>
        <p class="mt-4 max-w-lg font-subtitle text-lg leading-relaxed">{{ t(tone === 'machine' ? 'leasing.ctaText' : 'home.cta.text') }}</p>
      </div>
      <div class="flex shrink-0 flex-col items-start gap-2 md:items-end">
        <UiButton :to="contactLink(topic, subject)" variant="dark" arrow>{{ t('actions.requestQuote') }}</UiButton>
        <a
          v-if="phoneHref"
          :href="phoneHref"
          class="inline-flex min-h-11 items-center gap-2 font-subtitle font-bold underline-offset-4 hover:underline"
        >
          <PhPhone :size="18" weight="bold" aria-hidden="true" />{{ contact?.phone }}
        </a>
      </div>
    </div>
  </section>
</template>
