import { queryCollection } from '@nuxt/content/server'

/** One project, the next featured one, and the blog posts that cite it. */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''

  const projects = await queryCollection(event, 'projects')
    .order('order', 'ASC')
    .all()

  const index = projects.findIndex(project => project.slug === slug)
  const project = projects[index]

  if (!project)
    notFound('Project')

  const featured = projects.filter(item => item.featured)
  const position = featured.findIndex(item => item.slug === slug)
  const next = featured[(position + 1) % featured.length]

  const [postsTr, postsEn] = await Promise.all([
    queryCollection(event, 'blog_tr').where('project', '=', slug).select('path', 'title', 'date').order('date', 'DESC').all(),
    queryCollection(event, 'blog_en').where('project', '=', slug).select('path', 'title', 'date').order('date', 'DESC').all(),
  ])

  return {
    project,
    next: next && next.slug !== slug ? { slug: next.slug, name: next.name, summary: next.summary } : null,
    posts: { tr: postsTr, en: postsEn },
  }
})
