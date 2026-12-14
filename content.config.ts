import {
  defineCollection,
  defineContentConfig,
  z,
} from '@nuxt/content'

// Copy that differs per language lives in content/<locale>/*.yml and is
// queried through the `<name>_<locale>` collection of the active locale.
const locales = ['tr', 'en'] as const

const seoSchema = z.object({
  title: z.string().editor({ label: 'SEO title' }),
  description: z.string().editor({
    label: 'SEO description',
    description: 'Shown by search engines under the title. Aim for 140–160 characters.',
  }),
})

const linkSchema = z.object({
  label: z.string().editor({ label: 'Text' }),
  to: z.string().editor({
    label: 'Link',
    description: 'An internal path such as /projects, or a full https:// URL.',
  }),
})

// A field written once per language inside shared data files (projects).
const localized = z.object({
  tr: z.string(),
  en: z.string(),
})

const localizedList = z.object({
  tr: z.array(z.string()),
  en: z.array(z.string()),
})

const homeSchema = z.object({
  seo: seoSchema,

  hero: z.object({
    statement: z.string().editor({
      label: 'Opening sentence',
      description: 'The first line on a black screen before the ink animation.',
    }),
    intro: z.string().editor({ input: 'textarea', label: 'Text under the laptop' }),
    cta: linkSchema,
  }),

  features: z.object({
    items: z.array(z.object({
      icon: z.string().editor({ input: 'icon', label: 'Icon' }),
      label: z.string(),
    })),
    cta: linkSchema,
  }),

  work: z.object({
    title: z.string(),
    description: z.string().editor({ input: 'textarea' }),
    cta: linkSchema,
  }),

  faq: z.object({
    title: z.string(),
    items: z.array(z.object({
      question: z.string(),
      answer: z.string().editor({ input: 'textarea' }),
    })),
  }),

  idea: z.object({
    title: z.string(),
    description: z.string(),
    cta: linkSchema,
  }),

  principles: z.array(z.object({
    title: z.string(),
    text: z.string().editor({ input: 'textarea' }),
    link: linkSchema,
  })),

  contact: z.object({
    tagline: z.string().editor({ label: 'Quick contact tagline' }),
  }),
})

const discoverSchema = z.object({
  seo: seoSchema,
  title: z.string(),
  start: z.string(),

  develop: z.object({
    word: z.string(),
    text: z.string().editor({ input: 'textarea' }),
  }),

  craft: z.object({
    lead: z.string(),
    text: z.string(),
  }),

  partner: z.object({
    label: z.string(),
    text: z.string(),
    links: z.array(linkSchema),
  }),

  spotlight: z.string().editor({ input: 'textarea' }),

  care: z.array(z.object({
    label: z.string(),
    visual: z.string().editor({
      description: 'A drawn scene from ArtPanel: security or observability.',
    }),
    text: z.string(),
  })),

  sequenceLead: z.string(),

  sequence: z.array(z.object({
    title: z.string(),
  })),

  closing: z.object({
    title: z.string(),
    cta: linkSchema,
  }),

  contact: z.object({
    tagline: z.string(),
  }),
})

const projectsPageSchema = z.object({
  seo: seoSchema,
  notice: z.string(),
  headline: z.object({
    emphasis: z.string(),
    rest: z.string(),
  }),
  intro: z.string().editor({ input: 'textarea' }),

  process: z.object({
    title: z.string(),
    steps: z.array(z.object({
      title: z.string(),
      text: z.string().editor({ input: 'textarea' }),
    })),
  }),

  band: z.object({
    title: z.string(),
    text: z.string(),
    note: z.string(),
  }),

  capabilities: z.object({
    title: z.string(),
    items: z.array(z.object({
      title: z.string(),
      text: z.string().editor({ input: 'textarea' }),
    })),
  }),

  topics: z.object({
    title: z.string(),
    items: z.array(z.object({
      title: z.string(),
      text: z.string(),
      image: z.string().editor({ input: 'media' }).optional(),
      alt: z.string().optional(),
    })),
  }),

  list: z.object({
    title: z.string(),
    intro: z.string().editor({ input: 'textarea' }),
    archiveTitle: z.string(),
    archiveText: z.string(),
  }),

  contact: z.object({
    tagline: z.string(),
  }),

  solutions: z.object({
    seo: seoSchema,
    notice: z.string(),
    title: z.string(),
    intro: z.string().editor({ input: 'textarea' }),
    related: z.string(),
    items: z.array(z.object({
      id: z.string(),
      title: z.string(),
      summary: z.string().editor({ input: 'textarea' }),
      text: z.string().editor({ input: 'textarea' }),
      sections: z.array(z.object({
        title: z.string(),
        text: z.string().editor({ input: 'textarea' }),
      })),
      projects: z.array(z.string()),
      stack: z.array(z.string()),
    })),
  }),
})

const aboutSchema = z.object({
  seo: seoSchema,
  title: z.string(),
  subtitle: z.string(),

  years: z.object({
    value: z.string(),
    label: z.string(),
  }),

  bio: z.array(z.string()).editor({ label: 'Paragraphs' }),

  banner: z.object({
    title: z.string(),
    text: z.string().optional(),
  }),

  values: z.object({
    title: z.string(),
    items: z.array(z.string()),
  }),

  experience: z.object({
    title: z.string(),
    items: z.array(z.object({
      role: z.string(),
      company: z.string(),
      period: z.string(),
      url: z.string().optional(),
      text: z.string().editor({ input: 'textarea' }),
    })),
  }),

  principles: z.array(z.object({
    title: z.string(),
    text: z.string().editor({ input: 'textarea' }),
  })),

  contact: z.object({
    tagline: z.string(),
  }),
})

function perLocale<T extends z.ZodTypeAny>(name: string, schema: T) {
  return Object.fromEntries(locales.map(locale => [
    `${name}_${locale}`,
    defineCollection({
      type: 'data',
      source: `${locale}/${name}.yml`,
      schema,
    }),
  ]))
}

const blogSchema = z.object({
  date: z.date(),
  minRead: z.number(),
  cover: z.enum(['widget', 'idempotency', 'realtime', 'events', 'documents', 'chat', 'outbox']).editor({
    label: 'Cover',
    description: 'The machine and screen shown on the card and at the top of the post.',
  }),
  tags: z.array(z.string()),
  pair: z.string().editor({
    label: 'Translation key',
    description: 'The same value on the Turkish and English versions of a post links them together.',
  }),
  project: z.string().optional().editor({
    label: 'Related project',
    description: 'The slug of a project in content/projects, e.g. velora.',
  }),
})

export default defineContentConfig({
  collections: {
    ...perLocale('home', homeSchema),
    ...perLocale('discover', discoverSchema),
    ...perLocale('work', projectsPageSchema),
    ...perLocale('about', aboutSchema),

    projects: defineCollection({
      type: 'data',
      source: 'projects/*.yml',
      schema: z.object({
        slug: z.string(),
        order: z.number(),
        featured: z.boolean(),
        name: z.string(),
        year: z.string(),
        repo: z.string(),
        live: z.string().optional(),
        icon: z.string().editor({ input: 'icon' }),
        visual: z.string().editor({
          description: 'A built-in screen (seanscope, velora, supbort, motionmeet) or an image path.',
        }),
        visualAlt: localized,
        category: localized,
        summary: localized,
        intro: localized,
        stack: z.array(z.string()),
        sections: z.array(z.object({
          title: localized,
          body: localized,
        })),
        highlights: localizedList,
        phones: z.array(z.object({
          screen: z.string().editor({
            description: 'A built-in phone screen: ryde-welcome, ryde-trip or ryde-account.',
          }),
          caption: localized,
        })).optional(),
        diagram: z.object({
          columns: z.array(z.array(z.object({
            id: z.string(),
            label: z.string(),
            note: localized.optional(),
          }))),
          edges: z.array(z.object({
            from: z.string(),
            to: z.string(),
            label: z.string().optional(),
          })),
        }).optional(),
      }),
    }),

    blog_tr: defineCollection({
      type: 'page',
      source: {
        include: 'blog/tr/*.md',
        prefix: '/blog',
      },
      schema: blogSchema,
    }),

    blog_en: defineCollection({
      type: 'page',
      source: {
        include: 'blog/en/*.md',
        prefix: '/en/blog',
      },
      schema: blogSchema,
    }),
  },
})
