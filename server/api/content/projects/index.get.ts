import { queryCollection } from '@nuxt/content/server'

/** Every project with both languages, in display order. */
export default defineEventHandler(async (event) => {
  return queryCollection(event, 'projects')
    .order('order', 'ASC')
    .all()
})
