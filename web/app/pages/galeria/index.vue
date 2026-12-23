<script setup lang="ts">
import type { GalleryImage } from '~/types/content'
import { GALLERY_QUERY } from '~/utils/queries'

const { t } = useI18n()
const { data: gallery } = useSanityData<GalleryImage[]>('gallery', GALLERY_QUERY)

const items = computed(() => (gallery.value ?? []).filter((g) => g.image?.asset))
const category = ref<string | null>(null)

// The CMS stores one Spanish label per photo; the four service names translate.
const GROUP_BY_LABEL: Record<string, string> = {
  'Infraestructura': 'infrastructure',
  'Urbanización': 'urbanization',
  'Proyectos': 'projects',
  'Renta de equipo': 'equipment',
}
const labelOf = (c: string) => (GROUP_BY_LABEL[c] ? t(`services.groups.${GROUP_BY_LABEL[c]}`) : c)

const categories = computed(() => [...new Set(items.value.map((g) => g.category).filter(Boolean))] as string[])
const figures = computed(() =>
  items.value.filter((g) => !category.value || g.category === category.value).map((g) => g.image),
)

useSeoMeta({ title: () => t('meta.galleryTitle'), description: () => t('meta.galleryDescription') })
</script>

<template>
  <div>
    <PageHeader :title="t('nav.gallery')" :lead="t('gallery.lead')" />
    <section class="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pb-28">
      <div
        v-if="categories.length > 1"
        role="group"
        :aria-label="t('gallery.filterLabel')"
        class="mb-10 flex flex-wrap gap-2"
      >
        <button
          v-for="c in [null, ...categories]"
          :key="c ?? 'all'"
          type="button"
          :aria-pressed="category === c"
          class="inline-flex min-h-11 cursor-pointer items-center px-4 font-subtitle font-bold transition-colors"
          :class="category === c ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-ink/20 hover:ring-ink'"
          @click="category = c"
        >
          {{ c ? labelOf(c) : t('gallery.all') }}
        </button>
      </div>
      <ImageGallery v-if="figures.length" :images="figures" />
      <p v-else class="py-16 text-center font-subtitle text-lg text-ink/75">{{ t('gallery.empty') }}</p>
    </section>
    <CtaBand topic="gallery" />
  </div>
</template>
