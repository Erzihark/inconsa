<script setup lang="ts">
import { PhMapPin } from '@phosphor-icons/vue'
import type { Project } from '~/types/content'
const props = withDefaults(defineProps<{ project: Project; level?: 'h2' | 'h3'; wide?: boolean }>(), { level: 'h3' })
const loc = useLocalized()
const localePath = useLocalePath()
const to = computed(() => localePath(`/proyectos/${props.project.slug?.current}`))
</script>

<template>
  <NuxtLink :to="to" class="group relative block overflow-hidden bg-ink">
    <div class="relative aspect-[4/5] overflow-hidden sm:aspect-auto sm:h-[30rem]">
      <!-- The title right below names the card, so the photo is decorative here. -->
      <AppImage
        :source="project.coverImage"
        alt=""
        :ratio="wide ? undefined : 1.3"
        :quality="65"
        :widths="wide ? [640, 960, 1440] : [400, 560, 760, 960]"
        img-class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        :sizes="
          wide
            ? '(min-width: 640px) 1120px, 190vw'
            : '(min-width: 1152px) 368px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
        "
      />
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent"
        aria-hidden="true"
      />
      <div class="absolute left-4 top-4">
        <StatusBadge :status="project.status" />
      </div>
      <div class="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <component :is="level" class="font-display text-3xl leading-none text-white sm:text-4xl">
          {{ loc(project.title) }}
        </component>
        <p v-if="project.location" class="mt-2 flex items-center gap-1.5 font-subtitle text-white/85">
          <PhMapPin :size="16" aria-hidden="true" />
          {{ project.location }}
        </p>
        <span
          class="mt-4 block h-1 w-10 origin-left bg-accent transition-transform duration-300 group-hover:scale-x-[2.4]"
          aria-hidden="true"
        />
      </div>
    </div>
  </NuxtLink>
</template>
