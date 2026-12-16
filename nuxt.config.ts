import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

// https://nuxt.com/docs/api/configuration/nuxt-config

const siteUrl = 'https://uhutsancar.com'

// Studio parses every component's metadata on start (~35s). Skip it in dev
// unless NUXT_STUDIO_DEV=true; production builds always include it.
const withStudio = process.env.NODE_ENV !== 'development'
  || process.env.NUXT_STUDIO_DEV === 'true'

// Collects every i-lucide-* / i-simple-icons-* name written in these folders,
// including content YAML the icon scanner never sees, so SSR renders icons
// from the bundle instead of fetching them from the icon API.
function usedIcons(dirs: string[]) {
  const icons = new Set<string>()

  const read = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)

      if (entry.isDirectory()) {
        read(path)
      }
      else if (/\.(?:vue|ts|ya?ml|md|json)$/.test(entry.name)) {
        for (const [, prefix, name] of readFileSync(path, 'utf8').matchAll(/\bi-(lucide|simple-icons)-([a-z0-9]+(?:-[a-z0-9]+)*)/g))
          icons.add(`${prefix}:${name}`)
      }
    }
  }

  dirs.forEach(read)

  return [...icons]
}

// Pages that render the same for everyone are cached at the edge for an hour.
const cachedPages = ['/', '/discover', '/about', '/solutions', '/solutions/**', '/projects', '/projects/**', '/blog', '/blog/**', '/contact', '/credits']

const isr = Object.fromEntries(
  cachedPages.flatMap(path => [
    [path, { isr: 3600 }],
    [`/en${path === '/' ? '' : path}`, { isr: 3600 }],
  ]),
)

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  css: ['~/assets/css/main.css'],

  // All CSS goes into the HTML instead of separate files: nothing blocks the
  // first paint and the @font-face rules are seen at once, so the fonts no
  // longer wait for a stylesheet to arrive first.
  features: {
    inlineStyles: true,
  },

  app: {
    pageTransition: {
      name: 'page',
      mode: 'out-in',
    },

    head: {
      // Flags JS before first paint so intro and scroll-linked states never
      // hide content from visitors (or crawlers) that run without scripts.
      // Styles target `html:not(.js)` for the no-script case; a `no-js` class
      // in htmlAttrs would be re-applied by the head manager on hydration.
      script: [
        {
          innerHTML: 'document.documentElement.classList.add(\'js\')',
          tagPosition: 'head',
        },
      ],
    },
  },

  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/content',
    '@nuxtjs/i18n',
    ...(withStudio ? ['nuxt-studio'] : []),
    '@vercel/analytics',
  ],

  ui: {
    colorMode: false,
    fonts: true,
    // Only UApp and UIcon are used: generate theme CSS for those alone
    // instead of every Nuxt UI component (the stylesheet was ~260 KB).
    experimental: {
      componentDetection: true,
    },
  },

  icon: {
    clientBundle: {
      icons: usedIcons(['app', 'content', 'i18n']),
    },
  },

  fonts: {
    families: [
      {
        name: 'Inter',
        provider: 'google',
        weights: [200, 300, 400, 500, 600, 700, 800],
        styles: ['normal', 'italic'],
        subsets: ['latin', 'latin-ext'],
        global: true,
      },
      // Local only: never fetched or served (see --font-sans in main.css).
      { name: 'SF Pro Display', provider: 'none' },
      { name: 'SF Pro Text', provider: 'none' },
    ],
  },

  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'tr',
    strategy: 'prefix_except_default',

    // Language is chosen by the visitor's location and their own choice,
    // handled in LanguagePrompt.vue; the module must not redirect on its own.
    detectBrowserLanguage: false,

    locales: [
      {
        code: 'tr',
        language: 'tr-TR',
        name: 'Türkçe',
        file: 'tr.json',
      },
      {
        code: 'en',
        language: 'en-US',
        name: 'English',
        file: 'en.json',
      },
    ],
  },

  hooks: {
    // pnpm does not hoist @nuxtjs/mdc, so these entries never resolve and Vite
    // skips them anyway; dropping them silences NUXT_B7002 on every start.
    'vite:extendConfig': function (config) {
      const include = config.optimizeDeps?.include
      if (include)
        config.optimizeDeps!.include = include.filter(id => !id.startsWith('@nuxtjs/mdc >'))
    },
  },

  studio: {
    route: '/admin',

    // Where Studio publishes. Vercel's own values win there; a build on any
    // other machine has nothing else to read them from.
    repository: {
      provider: 'github',
      owner: 'uhutsancar',
      repo: 'portfolio.web',
      branch: 'main',
    },
  },

  content: {
    experimental: {
      sqliteConnector: 'native',
    },

    build: {
      markdown: {
        highlight: {
          theme: 'github-dark-default',
          langs: ['ts', 'js', 'json', 'csharp', 'bash', 'yaml', 'sql', 'vue', 'tsx'],
        },
      },
    },
  },

  image: {
    format: ['avif', 'webp'],
    quality: 78,
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1600,
    },
  },

  nitro: {
    routeRules: {
      // Ryde was listed as uber-clone before it grew into a platform.
      '/projects/uber-clone': { redirect: { to: '/projects/ryde', statusCode: 301 } },
      '/en/projects/uber-clone': { redirect: { to: '/en/projects/ryde', statusCode: 301 } },

      '/sitemap.xml': {
        headers: {
          'Cache-Control': 'public, max-age=86400',
        },
      },

      '/robots.txt': {
        headers: {
          'Cache-Control': 'public, max-age=86400',
        },
      },

      '/rss.xml': {
        headers: {
          'Cache-Control': 'public, max-age=3600',
        },
      },

      // Content JSON behind client-side navigation, cached like the pages.
      '/api/content/**': {
        isr: 3600,
      },

      '/images/**': {
        headers: {
          'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400',
        },
      },

      ...isr,
    },
  },

  runtimeConfig: {
    resend: {
      apiKey: '',
      from: '',
      to: '',
    },

    public: {
      siteUrl,
    },
  },
})
