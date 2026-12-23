<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import { SERVICE_ORDER, servicePath } from '~/utils/services'

const { t } = useI18n()
const loc = useLocalized()
const localePath = useLocalePath()
const { data: settings } = useSiteSettings()

const about = computed(() => loc(settings.value?.about))
const more = computed(() => [
  { to: '/mensaje-del-fundador', title: t('footer.founder'), text: t('about.founderLead') },
  { to: '/politica-de-calidad', title: t('footer.quality'), text: t('about.qualityLead') },
])

useSeoMeta({ title: () => t('meta.aboutTitle'), description: () => t('meta.aboutDescription') })
</script>

<template>
  <div>
    <PageHeader :title="t('nav.about')" :lead="t('about.lead')" />

    <section class="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:py-20 md:grid-cols-[3fr_2fr] md:gap-16">
      <div>
        <div v-if="about?.length" class="rich text-lg"><RichText :value="about" /></div>
      </div>
      <dl class="self-start border-t-4 border-accent font-subtitle">
        <div class="border-b border-ink/15 py-4">
          <dt class="text-sm text-ink/70">{{ t('about.founded') }}</dt>
          <dd class="mt-0.5 text-lg font-bold">2006</dd>
        </div>
        <div class="border-b border-ink/15 py-4">
          <dt class="text-sm text-ink/70">{{ t('about.base') }}</dt>
          <dd class="mt-0.5 text-lg font-bold">Cancún, Quintana Roo</dd>
        </div>
        <div class="border-b border-ink/15 py-4">
          <dt class="text-sm text-ink/70">{{ t('nav.services') }}</dt>
          <dd>
            <ul class="mt-1">
              <li v-for="g in SERVICE_ORDER" :key="g">
                <NuxtLink
                  :to="localePath(servicePath(g))"
                  class="inline-flex min-h-9 items-center text-lg font-bold underline underline-offset-4"
                >
                  {{ t(`services.groups.${g}`) }}
                </NuxtLink>
              </li>
            </ul>
          </dd>
        </div>
      </dl>
    </section>

    <section class="bg-surface">
      <div class="mx-auto grid max-w-6xl gap-px px-4 py-16 sm:py-20 md:grid-cols-2 md:gap-16">
        <NuxtLink v-for="m in more" :key="m.to" :to="localePath(m.to)" class="group border-t-2 border-ink py-6">
          <h2 class="font-display text-3xl leading-none text-ink group-hover:underline group-hover:decoration-accent sm:text-4xl">
            {{ m.title }}
          </h2>
          <p class="mt-3 max-w-[50ch] font-body leading-relaxed text-ink/80">{{ m.text }}</p>
          <span class="mt-4 inline-flex items-center gap-2 font-subtitle text-sm font-bold text-ink">
            {{ t('about.read') }}
            <PhArrowRight
              :size="16"
              weight="bold"
              aria-hidden="true"
              class="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </NuxtLink>
      </div>
    </section>

    <CtaBand topic="about" />
  </div>
</template>
