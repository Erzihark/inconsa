<script setup lang="ts">
/**
 * Visible breadcrumb trail plus its BreadcrumbList JSON-LD, from one list.
 * The last item is the current page and carries no `to`.
 */
const props = withDefaults(
  defineProps<{ items: { name: string; to?: string }[]; accent?: 'accent' | 'machine' }>(),
  { accent: 'accent' },
)
const { t } = useI18n()
const localePath = useLocalePath()

const trail = computed(() => [{ name: t('nav.home'), to: localePath('/') }, ...props.items])

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: trail.value.map((i) => (i.to ? { name: i.name, item: i.to } : { name: i.name })),
  }),
])
</script>

<template>
  <nav :aria-label="t('a11y.breadcrumb')" class="mb-6">
    <ol class="flex flex-wrap items-center gap-x-2 font-subtitle text-sm text-white/70">
      <li v-for="(item, i) in trail" :key="i" class="flex items-center gap-x-2">
        <span v-if="i" aria-hidden="true" class="text-white/40">/</span>
        <NuxtLink
          v-if="item.to"
          :to="item.to"
          class="inline-flex min-h-8 items-center"
          :class="accent === 'machine' ? 'hover:text-machine' : 'hover:text-accent'"
        >
          {{ item.name }}
        </NuxtLink>
        <span v-else aria-current="page" class="text-white">{{ item.name }}</span>
      </li>
    </ol>
  </nav>
</template>
