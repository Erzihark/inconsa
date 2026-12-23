/**
 * Contact form endpoint. Sends an email via Resend. Without NUXT_RESEND_API_KEY
 * it logs in dev, and fails in production: answering "ok" there would tell the
 * visitor their message arrived while it was thrown away.
 */
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
/** For values that end up in the subject line. */
const oneLine = (v: unknown, max: number) => clean(v, max).replace(/\s+/g, ' ')

export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown> | null>(event)

  // Honeypot: silently accept bots without sending.
  if (body?.company) return { ok: true }

  const name = oneLine(body?.name, 120)
  const email = oneLine(body?.email, 200)
  const phone = oneLine(body?.phone, 30)
  const message = clean(body?.message, 5000)
  // Page the visitor came from: tells the sales team what they were looking at.
  const context = (body?.context ?? {}) as { topic?: unknown; subject?: unknown }
  const topic = oneLine(context.topic, 40)
  const subject = oneLine(context.subject, 120)
  const origin = topic ? `Interés: ${topic}${subject ? ` - ${subject}` : ''}` : ''

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid form submission' })
  }

  const config = useRuntimeConfig(event)

  if (!config.resendApiKey) {
    if (import.meta.dev) {
      console.info('[contact] (no RESEND key set) message received:', { name, email, phone, message, origin })
      return { ok: true, dev: true }
    }
    console.error('[contact] NUXT_RESEND_API_KEY is not set: message NOT delivered')
    throw createError({ statusCode: 503, statusMessage: 'Contact form unavailable' })
  }

  try {
    await $fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.resendApiKey}` },
      body: {
        from: config.contactFromEmail,
        to: [config.contactToEmail],
        reply_to: email,
        subject: `Nuevo mensaje de ${name}${subject ? ` - ${subject}` : ''} | inconsa.mx`,
        text: [message, '', `- ${name} <${email}>`, phone && `Teléfono: ${phone}`, origin]
          .filter((l) => l !== '' || l === message)
          .join('\n'),
      },
    })
  } catch (e) {
    console.error('[contact] Resend rejected the message:', (e as { data?: unknown }).data ?? e)
    throw createError({ statusCode: 502, statusMessage: 'Message not delivered' })
  }

  return { ok: true }
})
