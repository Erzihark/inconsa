/** Phone and WhatsApp hrefs from the site settings, in the format dialers expect. */
export function useSiteContact() {
  const { data: settings } = useSiteSettings()
  // National 10-digit numbers get Mexico's country code.
  const e164 = (v?: string) => {
    const d = (v ?? '').replace(/\D/g, '')
    return d.length === 10 ? `52${d}` : d
  }

  const contact = computed(() => settings.value?.contact)
  const phoneHref = computed(() => {
    const n = e164(contact.value?.phone)
    return n ? `tel:+${n}` : undefined
  })
  const whatsappHref = computed(() => {
    const n = e164(contact.value?.whatsapp)
    return n ? `https://wa.me/${n}` : undefined
  })
  return { settings, contact, phoneHref, whatsappHref }
}
