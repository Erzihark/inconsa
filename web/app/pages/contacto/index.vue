<script setup lang="ts">
import { PhArrowSquareOut } from '@phosphor-icons/vue'

const { t } = useI18n()
const localePath = useLocalePath()
const { contact, phoneHref, whatsappHref } = useSiteContact()

const form = reactive({ name: '', email: '', phone: '', message: '', company: '' })
const state = ref<'idle' | 'sending' | 'success' | 'error'>('idle')

// Pre-fill the message from where the visitor came from. Client-only and after
// hydration: the page is ISR-cached, so this must never end up in the HTML.
const { resolve, message: prefillMessage } = useContactPrefill()
const context = ref<{ topic: string; subject?: string }>()
const draft = ref('')

onMounted(() => {
  if (form.message) return
  const text = prefillMessage()
  if (!text) return
  context.value = resolve()
  draft.value = text
  form.message = text
})

// Once the visitor edits the draft it's their own message, so drop the hint.
const prefilled = computed(() => !!draft.value && form.message === draft.value)

// Validation: on blur first, then live once a field has been flagged.
type Field = 'name' | 'email' | 'phone' | 'message'
const FIELDS: Field[] = ['name', 'email', 'phone', 'message']
const touched = reactive<Record<Field, boolean>>({ name: false, email: false, phone: false, message: false })

function problem(f: Field): string | undefined {
  const v = form[f].trim()
  if (f === 'phone') return v && v.replace(/\D/g, '').length < 10 ? t('contact.errors.phone') : undefined
  if (!v) return t(`contact.errors.${f}`)
  if (f === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return t('contact.errors.emailFormat')
  return undefined
}
const errors = computed(
  () => Object.fromEntries(FIELDS.map((f) => [f, touched[f] ? problem(f) : undefined])) as Record<Field, string | undefined>,
)
const field = (f: Field) => ({
  id: `contact-${f}`,
  'aria-invalid': errors.value[f] ? ('true' as const) : undefined,
  'aria-describedby': errors.value[f] ? `contact-${f}-error` : undefined,
  // An empty field waits for submit. The delay lets a click on the submit button
  // land before a new error message moves that button.
  'onBlur': () => form[f].trim() && setTimeout(() => (touched[f] = true), 200),
})

const successPanel = ref<HTMLElement | null>(null)

async function submit() {
  if (state.value === 'sending') return
  FIELDS.forEach((f) => (touched[f] = true))
  const firstBad = FIELDS.find((f) => problem(f))
  if (firstBad) {
    document.getElementById(`contact-${firstBad}`)?.focus()
    return
  }
  state.value = 'sending'
  try {
    await $fetch('/api/contact', { method: 'POST', body: { ...form, context: context.value } })
    state.value = 'success'
    await nextTick()
    successPanel.value?.focus()
  } catch {
    state.value = 'error'
  }
}

const input =
  'w-full border border-ink/50 bg-white px-4 py-3 font-subtitle text-base text-ink outline-none focus:border-ink'

useSeoMeta({ title: () => t('meta.contactTitle'), description: () => t('meta.contactDescription') })

// CTAs link here with ?topic=&subject= — keep the clean path canonical.
const site = useSiteConfig()
useHead({ link: [{ rel: 'canonical', href: () => `${site.url}${localePath('/contacto')}` }] })
</script>

<template>
  <div>
    <PageHeader :title="t('contact.title')" :lead="t('contact.lead')" />

    <section class="mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-10 sm:pb-28 lg:grid-cols-5">
      <div class="lg:col-span-3">
        <div
          v-if="state === 'success'"
          ref="successPanel"
          tabindex="-1"
          class="border-t-4 border-accent bg-surface p-8 outline-none!"
        >
          <h2 class="font-display text-4xl text-ink">{{ t('contact.success') }}</h2>
          <p class="mt-3 max-w-[55ch] font-subtitle text-lg leading-relaxed text-ink/80">{{ t('contact.successText') }}</p>
          <UiButton :to="localePath('/proyectos')" variant="dark" class="mt-6">{{ t('actions.viewProjects') }}</UiButton>
        </div>

        <form v-else novalidate class="space-y-5" @submit.prevent="submit">
          <h2 class="font-display text-4xl text-ink">{{ t('contact.formTitle') }}</h2>

          <div>
            <label for="contact-name" class="mb-1.5 block font-subtitle font-bold">{{ t('contact.name') }}</label>
            <input v-bind="field('name')" v-model="form.name" type="text" required maxlength="120" autocomplete="name" :class="input" />
            <p v-if="errors.name" id="contact-name-error" class="mt-1.5 font-subtitle text-danger-ink">{{ errors.name }}</p>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label for="contact-email" class="mb-1.5 block font-subtitle font-bold">{{ t('contact.email') }}</label>
              <input v-bind="field('email')" v-model="form.email" type="email" required maxlength="200" autocomplete="email" :class="input" />
              <p v-if="errors.email" id="contact-email-error" class="mt-1.5 font-subtitle text-danger-ink">{{ errors.email }}</p>
            </div>
            <div>
              <label for="contact-phone" class="mb-1.5 block font-subtitle font-bold">
                {{ t('contact.phone') }} <span class="font-normal text-ink/70">({{ t('contact.optional') }})</span>
              </label>
              <input v-bind="field('phone')" v-model="form.phone" type="tel" maxlength="30" autocomplete="tel" :class="input" />
              <p v-if="errors.phone" id="contact-phone-error" class="mt-1.5 font-subtitle text-danger-ink">{{ errors.phone }}</p>
            </div>
          </div>

          <div>
            <label for="contact-message" class="mb-1.5 block font-subtitle font-bold">{{ t('contact.message') }}</label>
            <textarea v-bind="field('message')" v-model="form.message" rows="6" required maxlength="5000" :class="input" />
            <p v-if="errors.message" id="contact-message-error" class="mt-1 font-subtitle text-danger-ink">{{ errors.message }}</p>
            <p v-else-if="prefilled" class="mt-1 font-subtitle text-sm text-ink/75">{{ t('contact.prefillNote') }}</p>
          </div>

          <!-- honeypot -->
          <input v-model="form.company" type="text" name="company" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />

          <p class="font-subtitle text-sm leading-relaxed text-ink/75">
            {{ t('contact.privacyNote') }}
            <NuxtLink :to="localePath('/politica-de-privacidad')" class="text-ink underline underline-offset-4">{{
              t('footer.privacy')
            }}</NuxtLink>.
          </p>

          <UiButton type="submit" :disabled="state === 'sending'">
            {{ state === 'sending' ? t('contact.sending') : t('contact.submit') }}
          </UiButton>
          <div role="alert">
            <p v-if="state === 'error'" class="border-l-4 border-danger bg-surface p-4 font-subtitle leading-relaxed text-ink">
              {{ t('contact.error') }}
              <a v-if="phoneHref" :href="phoneHref" class="font-bold underline">{{ contact?.phone }}</a>
            </p>
          </div>
        </form>
      </div>

      <aside class="lg:col-span-2">
        <div class="bg-ink p-8 font-subtitle text-white">
          <h2 class="mb-6 font-display text-3xl tracking-wide">{{ t('contact.infoTitle') }}</h2>
          <dl class="space-y-5">
            <div v-if="phoneHref">
              <dt class="text-sm text-white/75">{{ t('contact.phone') }}</dt>
              <dd>
                <a :href="phoneHref" class="inline-flex min-h-11 items-center text-2xl font-bold hover:text-accent">{{ contact?.phone }}</a>
              </dd>
              <dd v-if="whatsappHref">
                <a :href="whatsappHref" target="_blank" rel="noopener" class="inline-flex min-h-9 items-center underline underline-offset-4 hover:text-accent">WhatsApp</a>
              </dd>
            </div>
            <div v-if="contact?.emailQuotes">
              <dt class="text-sm text-white/75">{{ t('contact.emailQuotes') }}</dt>
              <dd>
                <a :href="`mailto:${contact.emailQuotes}`" class="inline-flex min-h-9 items-center break-all hover:text-accent">{{ contact.emailQuotes }}</a>
              </dd>
            </div>
            <div v-if="contact?.emailContact">
              <dt class="text-sm text-white/75">{{ t('contact.emailGeneral') }}</dt>
              <dd>
                <a :href="`mailto:${contact.emailContact}`" class="inline-flex min-h-9 items-center break-all hover:text-accent">{{ contact.emailContact }}</a>
              </dd>
            </div>
            <div v-if="contact?.address">
              <dt class="text-sm text-white/75">{{ t('contact.address') }}</dt>
              <dd class="mt-1 leading-relaxed">{{ contact.address }}</dd>
              <dd v-if="contact.mapUrl">
                <a
                  :href="contact.mapUrl"
                  target="_blank"
                  rel="noopener"
                  class="mt-1 inline-flex min-h-11 items-center gap-2 font-bold text-accent underline-offset-4 hover:underline"
                >
                  {{ t('contact.openMap') }}<PhArrowSquareOut :size="18" aria-hidden="true" />
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </section>
  </div>
</template>
