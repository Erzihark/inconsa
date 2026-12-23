<script setup lang="ts">
import type { Figure, SanityImage } from '~/types/content'

const props = withDefaults(
  defineProps<{
    source?: Figure | SanityImage | null
    alt?: string
    sizes?: string
    widths?: number[]
    /**
     * Height / width of the box. The CDN then crops around the focal point.
     * Set it for tall boxes: `sizes` only describes a width, so an uncropped
     * landscape photo would be stretched to fill the height.
     */
    ratio?: number
    /** 1-100. Drop it for images that sit under a dark overlay. */
    quality?: number
    loading?: 'lazy' | 'eager'
    /** Set 'high' on the hero/LCP image so it outranks the JS bundle. */
    fetchpriority?: 'high' | 'low' | 'auto'
    imgClass?: string
  }>(),
  {
    sizes: '100vw',
    widths: () => [400, 800, 1200, 1600],
    quality: 75,
    loading: 'lazy',
    fetchpriority: 'auto',
  },
)

const img = useSanityImage()
const loc = useLocalized()
const hasImage = computed(() => !!props.source?.asset?._ref)

/**
 * Alt text, best available first: the editor's own description on the figure,
 * then whatever the caller derived (a title, a client name), then empty.
 *
 * `alt=""` passed explicitly is a decorative image (hero backgrounds sitting
 * inside `aria-hidden` wrappers) and short-circuits — announcing those would
 * just repeat the heading next to them.
 */
const resolvedAlt = computed(() => {
  if (props.alt === '') return ''
  return loc((props.source as Figure | null | undefined)?.alt) || props.alt || ''
})

const urlFor = (w: number) => {
  const url = img(props.source!).width(w).auto('format').quality(props.quality)
  return (props.ratio ? url.height(Math.round(w * props.ratio)).fit('crop') : url).url()
}

const srcset = computed(() =>
  hasImage.value ? props.widths.map((w) => `${urlFor(w)} ${w}w`).join(', ') : '',
)
const fallbackSrc = computed(() =>
  hasImage.value ? urlFor(props.widths[props.widths.length - 1]!) : '',
)

// Sanity refs carry the pixel size (`image-<id>-1800x1200-jpg`). Emitting it as
// width/height lets the browser reserve the box before the file arrives.
const dimensions = computed(() => {
  if (props.ratio) return { width: 1000, height: Math.round(1000 * props.ratio) }
  const size = props.source?.asset?._ref.match(/-(\d+)x(\d+)-/)
  if (!size) return {}
  const crop = props.source?.crop
  return {
    width: Math.round(Number(size[1]) * (1 - (crop?.left ?? 0) - (crop?.right ?? 0))),
    height: Math.round(Number(size[2]) * (1 - (crop?.top ?? 0) - (crop?.bottom ?? 0))),
  }
})

// The focal point the editor sets in the Studio, honoured wherever CSS crops.
const focalPoint = computed(() => {
  if (props.ratio) return undefined
  const h = props.source?.hotspot
  if (h?.x == null || h?.y == null) return undefined
  const crop = props.source?.crop
  const within = (v: number, start = 0, end = 0) =>
    Math.round(Math.min(1, Math.max(0, (v - start) / (1 - start - end))) * 100)
  return {
    objectPosition: `${within(h.x, crop?.left, crop?.right)}% ${within(h.y, crop?.top, crop?.bottom)}%`,
  }
})
</script>

<template>
  <img
    v-if="hasImage"
    v-bind="dimensions"
    :src="fallbackSrc"
    :srcset="srcset"
    :sizes="sizes"
    :alt="resolvedAlt"
    :loading="loading"
    :fetchpriority="fetchpriority"
    :class="imgClass"
    :style="focalPoint"
    decoding="async"
  />
  <!-- No photo yet: a blueprint panel reads as intentional, an empty box does not. -->
  <div
    v-else
    :class="['relative flex items-center justify-center bg-ink-700 text-white', imgClass]"
    aria-hidden="true"
  >
    <span class="absolute inset-0 bg-grid text-white/[0.08]" />
    <span class="relative font-display text-2xl tracking-widest text-white/60">INCONSA</span>
  </div>
</template>
