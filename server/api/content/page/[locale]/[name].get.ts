import { queryCollection } from '@nuxt/content/server'

const PAGES = ['home', 'discover', 'work', 'about'] as const

/** The copy of one page in one language (content/<locale>/<name>.yml). */
export default defineEventHandler(async (event) => {
  const locale = readLocale(event)
  const name = getRouterParam(event, 'name') as typeof PAGES[number]

  if (!PAGES.includes(name))
    notFound('Page')

  const page = await queryCollection(event, `${name}_${locale}`).first()

  return page ?? notFound('Page')
})
