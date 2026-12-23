<script setup lang="ts">
import { PhCaretLeft, PhCaretRight, PhX } from '@phosphor-icons/vue'
import type { Figure } from '~/types/content'

const props = withDefaults(defineProps<{ images: Figure[]; /** Two columns at most. */ compact?: boolean }>(), {
  compact: false,
})
const { t } = useI18n()
const loc = useLocalized()

const dialog = ref<HTMLDialogElement | null>(null)
const index = ref<number | null>(null)
const active = computed(() => (index.value === null ? null : props.images[index.value]))
const describe = (img: Figure) => loc(img.caption) || loc(img.alt) || ''

// The native modal dialog brings the focus trap, Esc, inert background and
// return of focus to the thumbnail.
async function open(i: number) {
  index.value = i
  await nextTick()
  dialog.value?.showModal()
  document.documentElement.classList.add('overflow-hidden')
}
function onClose() {
  index.value = null
  document.documentElement.classList.remove('overflow-hidden')
}
onBeforeUnmount(onClose)

function step(delta: number) {
  if (index.value === null) return
  index.value = (index.value + delta + props.images.length) % props.images.length
}

let touchX = 0
const onTouchStart = (e: TouchEvent) => (touchX = e.changedTouches[0]!.clientX)
function onTouchEnd(e: TouchEvent) {
  const dx = e.changedTouches[0]!.clientX - touchX
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
}

// The first photo grows to absorb the remainder, so no row ends in a hole.
const leadClass = computed(() => {
  const n = props.images.length
  const two = n % 2 ? 'col-span-2 aspect-[2/1]' : 'aspect-square'
  if (props.compact) return two
  const three = {
    0: 'sm:col-span-1 sm:aspect-square',
    1: 'sm:col-span-3 sm:aspect-[5/2]',
    2: 'sm:col-span-2 sm:aspect-auto',
  }[n % 3]
  return `${two} ${three}`
})
</script>

<template>
  <div>
    <div class="grid grid-cols-2 gap-3" :class="compact ? '' : 'sm:grid-cols-3'">
      <button
        v-for="(img, i) in images"
        :key="img.asset?._ref ?? i"
        type="button"
        class="group relative block w-full cursor-zoom-in overflow-hidden bg-ink/5"
        :class="i === 0 ? leadClass : 'aspect-square'"
        :aria-label="`${t('a11y.enlarge')}: ${describe(img)}`"
        @click="open(i)"
      >
        <AppImage
          :source="img"
          alt=""
          :ratio="i === 0 ? undefined : 1"
          :widths="i === 0 ? [400, 800, 1200] : [300, 600]"
          :sizes="i === 0 ? '(min-width: 1152px) 744px, 100vw' : '(min-width: 1152px) 368px, (min-width: 640px) 33vw, 50vw'"
          img-class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </button>
    </div>

    <dialog
      ref="dialog"
      class="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-white"
      :aria-label="t('projects.gallery')"
      @close="onClose"
      @keydown.left.prevent="step(-1)"
      @keydown.right.prevent="step(1)"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div v-if="active" class="flex h-full flex-col">
        <div class="flex items-center justify-between px-4 py-2 font-subtitle">
          <p class="tabular" aria-live="polite">{{ index! + 1 }} / {{ images.length }}</p>
          <button
            type="button"
            class="flex size-12 cursor-pointer items-center justify-center hover:text-accent"
            :aria-label="t('a11y.close')"
            @click="dialog?.close()"
          >
            <PhX :size="28" aria-hidden="true" />
          </button>
        </div>
        <div class="relative min-h-0 flex-1 px-4 sm:px-20" @click.self="dialog?.close()">
          <AppImage
            :key="active.asset?._ref"
            :source="active"
            :alt="describe(active)"
            :widths="[800, 1200, 1600]"
            sizes="90vw"
            loading="eager"
            img-class="pointer-events-none mx-auto h-full w-full object-contain"
          />
          <template v-if="images.length > 1">
            <button
              type="button"
              class="absolute left-2 top-1/2 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center bg-ink/80 hover:bg-accent hover:text-ink"
              :aria-label="t('a11y.previous')"
              @click="step(-1)"
            >
              <PhCaretLeft :size="28" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="absolute right-2 top-1/2 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center bg-ink/80 hover:bg-accent hover:text-ink"
              :aria-label="t('a11y.next')"
              @click="step(1)"
            >
              <PhCaretRight :size="28" aria-hidden="true" />
            </button>
          </template>
        </div>
        <p class="min-h-16 px-4 py-4 text-center font-subtitle text-white/85">{{ describe(active) }}</p>
      </div>
    </dialog>
  </div>
</template>
