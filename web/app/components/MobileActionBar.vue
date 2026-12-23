<script setup lang="ts">
import { PhPhone, PhWhatsappLogo } from '@phosphor-icons/vue'

/**
 * Call / WhatsApp / quote, one thumb away on phones. Appears once the hero (and
 * its own buttons) is out of view; the contact page already is the destination.
 */
const { t } = useI18n()
const route = useRoute()
const contactLink = useContactLink()
const { phoneHref, whatsappHref } = useSiteContact()
const scrolled = useScrolled(520)

const isLeasing = computed(() => route.path.includes('/arrendamiento'))
const visible = computed(() => scrolled.value && !route.path.endsWith('/contacto'))
const cell = 'flex min-h-14 flex-1 items-center justify-center gap-2 px-2 font-subtitle font-semibold'
</script>

<template>
  <Transition
    enter-active-class="transition-transform duration-250 ease-out"
    enter-from-class="translate-y-full"
    leave-active-class="transition-transform duration-150 ease-in"
    leave-to-class="translate-y-full"
  >
    <nav
      v-if="visible"
      :aria-label="t('a11y.quickContact')"
      class="fixed inset-x-0 bottom-0 z-30 flex border-t border-white/15 bg-ink pb-[env(safe-area-inset-bottom)] text-white lg:hidden"
    >
      <a v-if="phoneHref" :href="phoneHref" :class="cell">
        <PhPhone :size="20" aria-hidden="true" />{{ t('actions.call') }}
      </a>
      <a
        v-if="whatsappHref"
        :href="whatsappHref"
        target="_blank"
        rel="noopener"
        :class="[cell, 'border-l border-white/15']"
      >
        <PhWhatsappLogo :size="20" aria-hidden="true" />WhatsApp
      </a>
      <NuxtLink
        :to="contactLink(isLeasing ? 'leasing' : 'general')"
        :class="[cell, isLeasing ? 'bg-machine text-steel' : 'bg-accent text-ink']"
      >
        {{ t('actions.quoteShort') }}
      </NuxtLink>
    </nav>
  </Transition>
</template>
