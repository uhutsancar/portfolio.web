import { queryCollection } from '@nuxt/content/server'

/**
 * One post, its neighbours by date, and the path of the same post in the
 * other language (matched on `pair`) for the language switch and hreflang.
 */
export default defineEventHandler(async (event) => {
  const locale = readLocale(event)
  const slug = getRouterParam(event, 'slug') ?? ''
  const other: SiteLocale = locale === 'tr' ? 'en' : 'tr'

  const post = await queryCollection(event, `blog_${locale}`)
    .path(`${localePrefix(locale)}/blog/${slug}`)
    .first()

  if (!post)
    notFound('Post')

  const [list, counterpart] = await Promise.all([
    queryCollection(event, `blog_${locale}`)
      .select('path', 'title', 'date')
      .order('date', 'DESC')
      .all(),
    queryCollection(event, `blog_${other}`)
      .where('pair', '=', post.pair)
      .select('path')
      .first(),
  ])

  const index = list.findIndex(item => item.path === post.path)

  return {
    post,
    newer: index > 0 ? list[index - 1] : null,
    older: index >= 0 && index < list.length - 1 ? list[index + 1] : null,
    alternate: counterpart?.path ?? null,
  }
})
