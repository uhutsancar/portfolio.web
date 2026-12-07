import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/server'

const CHANNEL: Record<SiteLocale, { description: string }> = {
  tr: { description: 'Gerçek zamanlı sistemler, mikroservisler, veri modelleme ve frontend performansı üzerine geliştirme notları.' },
  en: { description: 'Engineering notes on real-time systems, microservices, data modelling and frontend performance.' },
}

function escape(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** The RSS feed of one language's posts, newest first. */
export async function sendRss(event: H3Event, locale: SiteLocale) {
  const baseUrl = useRuntimeConfig(event).public.siteUrl as string
  const prefix = localePrefix(locale)

  const posts = await queryCollection(event, `blog_${locale}`)
    .select('path', 'title', 'description', 'date')
    .order('date', 'DESC')
    .all()

  const items = posts.map(post => `  <item>
    <title>${escape(post.title)}</title>
    <link>${baseUrl}${post.path}</link>
    <guid isPermaLink="true">${baseUrl}${post.path}</guid>
    <description>${escape(post.description)}</description>
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
  </item>`)

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Uhut Sancar Blog</title>
  <link>${baseUrl}${prefix}/blog</link>
  <description>${escape(CHANNEL[locale].description)}</description>
  <language>${locale}</language>
  <lastBuildDate>${new Date(posts[0]?.date ?? Date.now()).toUTCString()}</lastBuildDate>
  <atom:link href="${baseUrl}${prefix}/rss.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
</channel>
</rss>`
}
