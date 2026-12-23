<script setup lang="ts">
import type { LocaleBlock } from '~/types/content'
/** A page whose whole body is one rich-text field of the site settings. */
defineProps<{ title: string; lead: string; content?: LocaleBlock }>()
const { t } = useI18n()
const loc = useLocalized()
</script>

<template>
  <div>
    <PageHeader
      :title="title"
      :lead="lead"
    />
    <section class="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pb-28">
      <div v-if="loc(content)?.length" class="rich text-lg"><SanityContent :value="loc(content)" /></div>
      <p v-else class="font-subtitle text-lg text-ink/75">{{ t('error.emptyPage') }}</p>
    </section>
  </div>
</template>
