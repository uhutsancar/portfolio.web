import { queryCollection } from '@nuxt/content/server'

interface Entry {
  paths: Partial<Record<SiteLocale, string>>
  priority: string
  changefreq: string
  lastmod?: string
}

const PAGES: [string, string, string][] = [
  ['/', '1.0', 'weekly'],
  ['/discover', '0.8', 'monthly'],
  ['/solutions', '0.8', 'monthly'],
  ['/projects', '0.8', 'monthly'],
  ['/blog', '0.8', 'weekly'],
  ['/about', '0.8', 'monthly'],
  ['/contact', '0.6', 'yearly'],
  ['/credits', '0.2', 'yearly'],
]

const SOLUTIONS = ['web', 'mobile', 'backend', 'architecture', 'devops']

/** Every page in both languages, each with its hreflang alternates. */
export default defineEventHandler(async (event) => {
  const baseUrl = useRuntimeConfig(event).public.siteUrl as string
  const both = (path: string) => ({ tr: path, en: path === '/' ? '/en' : `/en${path}` })

  const [projects, postsTr, postsEn] = await Promise.all([
    queryCollection(event, 'projects').select('slug', 'featured').all(),
    queryCollection(event, 'blog_tr').select('path', 'pair', 'date').all(),
    queryCollection(event, 'blog_en').select('path', 'pair', 'date').all(),
  ])

  const entries: Entry[] = [
    ...PAGES.map(([path, priority, changefreq]) => ({ paths: both(path), priority, changefreq })),
    ...SOLUTIONS.map(id => ({ paths: both(`/solutions/${id}`), priority: '0.7', changefreq: 'monthly' })),
    ...projects.filter(p => p.featured).map(p => ({ paths: both(`/projects/${p.slug}`), priority: '0.7', changefreq: 'monthly' })),
  ]

  const pairs = new Map<string, Entry>()
  for (const [locale, posts] of [['tr', postsTr], ['en', postsEn]] as const) {
    for (const post of posts) {
      const entry = pairs.get(post.pair) ?? { paths: {}, priority: '0.7', changefreq: 'monthly', lastmod: post.date }
      entry.paths[locale] = post.path
      pairs.set(post.pair, entry)
    }
  }
  entries.push(...pairs.values())

  const today = new Date().toISOString().slice(0, 10)
  const urls = entries.flatMap(entry => (Object.entries(entry.paths) as [SiteLocale, string][]).map(([, path]) => {
    const alternates = (Object.entries(entry.paths) as [SiteLocale, string][])
      .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${baseUrl}${href}" />`)
    if (entry.paths.tr)
      alternates.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${entry.paths.tr}" />`)

    return `  <url>
    <loc>${baseUrl}${path}</loc>
${alternates.join('\n')}
    <lastmod>${(entry.lastmod ?? today).slice(0, 10)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  }))

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=86400, s-maxage=86400')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`
})
