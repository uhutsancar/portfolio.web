export interface ContactFields {
  name: string
  email: string
  message: string
  company?: string
  topic?: string
  consent: boolean
  /** Honeypot: hidden from people, filled in by bots. */
  website: string
}

type FieldError = 'name' | 'email' | 'message' | 'consent'

const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/

/** Shared state, validation and submit for the quick and full forms. */
export function useContactForm(kind: 'quick' | 'full') {
  const { t, locale } = useI18n()

  const fields = reactive<ContactFields>({
    name: '',
    email: '',
    message: '',
    company: '',
    topic: kind === 'full' ? 'job' : undefined,
    consent: false,
    website: '',
  })

  const errors = reactive<Partial<Record<FieldError, string>>>({})
  const status = shallowRef<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  function validate() {
    for (const key of Object.keys(errors) as FieldError[])
      delete errors[key]

    if (fields.name.trim().length < 2)
      errors.name = t('form.errors.name')

    if (!EMAIL.test(fields.email.trim()))
      errors.email = t('form.errors.email')

    if (fields.message.trim().length < 10)
      errors.message = t('form.errors.message')

    if (!fields.consent)
      errors.consent = t('form.errors.consent')

    return Object.keys(errors).length === 0
  }

  async function submit() {
    if (status.value === 'sending' || !validate())
      return false

    status.value = 'sending'

    try {
      await $fetch('/api/contact', {
        method: 'POST',
        body: {
          name: fields.name,
          email: fields.email,
          message: fields.message,
          company: fields.company,
          topic: fields.topic,
          website: fields.website,
          kind,
          locale: locale.value,
        },
      })

      status.value = 'sent'
      fields.name = ''
      fields.email = ''
      fields.message = ''
      fields.company = ''
      fields.consent = false
      return true
    }
    catch {
      status.value = 'failed'
      return false
    }
  }

  return { fields, errors, status, submit }
}
