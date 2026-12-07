export interface Crumb {
  label: string
  to?: string
}

interface CrumbState {
  path: string
  items: Crumb[]
}

/**
 * Pages deeper than the top level (a project, a blog post) name their trail
 * here; the footer shows it next to the logo and as BreadcrumbList data.
 */
export function useBreadcrumbs(items?: MaybeRefOrGetter<Crumb[]>) {
  const route = useRoute()
  const state = useState<CrumbState | null>('breadcrumbs', () => null)

  if (items) {
    watchEffect(() => {
      state.value = { path: route.path, items: toValue(items) }
    })
  }

  return computed(() => state.value?.path === route.path ? state.value.items : null)
}
