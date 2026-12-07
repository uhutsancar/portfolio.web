const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/
const TOPICS = ['job', 'freelance', 'collab', 'other'] as const
const TOPIC_LABELS: Record<typeof TOPICS[number], string> = {
  job: 'Full-time role',
  freelance: 'Freelance project',
  collab: 'Collaboration',
  other: 'Other',
}

function field(body: Record<string, unknown>, key: string, max = 2000) {
  const value = body[key]
  return typeof value === 'string' ? value.trim().slice(0, max + 1) : ''
}

function validate(body: Record<string, unknown>) {
  const name = field(body, 'name', 100)
  const email = field(body, 'email', 254)
  const message = field(body, 'message', 4000)
  const company = field(body, 'company', 120)
  const topic = field(body, 'topic', 20)
  const kind = field(body, 'kind', 10) === 'full' ? 'full' : 'quick'
  const locale = field(body, 'locale', 5) === 'en' ? 'en' : 'tr'

  const errors: string[] = []

  if (name.length < 2 || name.length > 100)
    errors.push('Name must be between 2 and 100 characters.')

  if (!EMAIL.test(email) || email.length > 254)
    errors.push('A valid email address is required.')

  if (message.length < 10 || message.length > 4000)
    errors.push('Message must be between 10 and 4000 characters.')

  if (company.length > 120)
    errors.push('Company must be 120 characters or less.')

  if (topic && !(TOPICS as readonly string[]).includes(topic))
    errors.push('Unknown topic.')

  if (errors.length) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Invalid form submission',
      data: { errors },
    })
  }

  return { name, email, message, company, topic: topic as typeof TOPICS[number] | '', kind, locale }
}

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) ?? {}

  // Honeypot: the field is hidden from people, so anything in it is a bot.
  // Answer as if it worked, so the bot has nothing to learn from.
  if (field(body, 'website'))
    return { success: true }

  const { resend: options } = useRuntimeConfig(event)

  if (!options.apiKey || !options.from || !options.to) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Email service is not configured',
    })
  }

  const payload = validate(body)
  const topic = payload.topic ? TOPIC_LABELS[payload.topic] : 'Quick contact'
  const resend = useResend()

  const { error } = await resend.emails.send({
    from: options.from,
    to: [options.to],
    replyTo: payload.email,
    subject: `[Portfolio] ${topic}: ${payload.name}`,
    text: [
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      ...(payload.company ? [`Company: ${payload.company}`] : []),
      `Topic: ${topic}`,
      `Form: ${payload.kind} (${payload.locale})`,
      '',
      payload.message,
    ].join('\n'),
  })

  if (error) {
    console.error('[contact] Resend error:', error)

    throw createError({
      statusCode: 502,
      statusMessage: 'Unable to send your message right now',
    })
  }

  return { success: true }
})
