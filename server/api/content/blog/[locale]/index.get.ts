import { queryCollection } from '@nuxt/content/server'

/** Post cards for one language, newest first (no bodies). */
export default defineEventHandler(async (event) => {
  const locale = readLocale(event)

  return queryCollection(event, `blog_${locale}`)
    .select('path', 'title', 'description', 'date', 'minRead', 'cover', 'tags', 'project', 'pair')
    .order('date', 'DESC')
    .all()
})
