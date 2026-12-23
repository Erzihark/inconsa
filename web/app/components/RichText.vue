<script setup lang="ts">
/**
 * Portable Text from the CMS. Use this, not `SanityContent`: the module's
 * component drags the Sanity client and visual editing (~57 kB brotli) into
 * every page that renders a paragraph.
 */
import { PortableText } from '@portabletext/vue'

defineProps<{ value: unknown[] | null | undefined }>()
</script>

<template>
  <PortableText v-if="value?.length" :value="(value as never)" />
</template>
