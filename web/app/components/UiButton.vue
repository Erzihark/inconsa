<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import { NuxtLink } from '#components'

const props = withDefaults(
  defineProps<{
    to?: string
    href?: string
    variant?: 'accent' | 'dark' | 'outline-light' | 'machine'
    size?: 'md' | 'sm'
    type?: 'button' | 'submit'
    arrow?: boolean
  }>(),
  { variant: 'accent', size: 'md', type: 'button', arrow: false },
)

// A darker layer wipes across on hover (before:) for a machined, deliberate feel.
const base =
  'group/btn relative inline-flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap font-subtitle text-sm font-bold uppercase tracking-wider transition-[color,scale] duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 before:absolute before:inset-0 before:-translate-x-full before:transition-transform before:duration-300 before:ease-out hover:before:translate-x-0'
const sizes = { md: 'min-h-13 px-7 py-3', sm: 'min-h-11 px-5 py-2' }
const variants = {
  accent: 'bg-accent text-ink before:bg-ink/10',
  dark: 'bg-ink text-white before:bg-white/10',
  'outline-light': 'border-2 border-white text-white before:bg-white hover:text-ink',
  machine: 'bg-machine text-steel before:bg-steel/15',
}

const tag = computed(() => (props.to ? NuxtLink : props.href ? 'a' : 'button'))
const attrs = computed(() =>
  props.to ? { to: props.to } : props.href ? { href: props.href } : { type: props.type },
)
</script>

<template>
  <component :is="tag" v-bind="attrs" :class="[base, sizes[size], variants[variant]]">
    <span class="relative z-10 inline-flex items-center gap-2">
      <slot />
      <PhArrowRight
        v-if="arrow"
        :size="18"
        weight="bold"
        aria-hidden="true"
        class="transition-transform duration-300 group-hover/btn:translate-x-1"
      />
    </span>
  </component>
</template>
