import { SERVICE_SLUGS } from '../../../app/utils/services'

/**
 * Dynamic sitemap source: the detail routes (services, projects, machine
 * categories). Static pages are discovered automatically by @nuxtjs/sitemap.
 * `_i18nTransform: true` lets the module expand each URL across locales (ES + EN)
 * and emit the hreflang alternates.
 *
 * Runs on the server, so it reads Sanity over HTTP (no browser client here).
 */
interface Entry {
  slug: string
  updated: string
}

export default defineSitemapEventHandler(async () => {
  const services = Object.values(SERVICE_SLUGS).map((slug) => ({
    loc: `/servicios/${slug}`,
    _i18nTransform: true,
  }))
  const cfg = useRuntimeConfig()
  const sanity = (cfg.public as { sanity?: { projectId?: string; dataset?: string } }).sanity
  const projectId = sanity?.projectId || process.env.NUXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = sanity?.dataset || process.env.NUXT_PUBLIC_SANITY_DATASET || 'production'

  if (!projectId || projectId === 'placeholder') return services

  const query = `{
    "projects": *[_type == "project" && defined(slug.current)]{ "slug": slug.current, "updated": _updatedAt },
    "categories": *[_type == "machineCategory" && defined(slug.current)]{ "slug": slug.current, "updated": _updatedAt }
  }`
  const url = `https://${projectId}.apicdn.sanity.io/v2024-10-01/data/query/${dataset}?query=${encodeURIComponent(query)}`

  try {
    const { result } = await $fetch<{ result: { projects: Entry[]; categories: Entry[] } }>(url)
    const toUrl = (base: string) => (e: Entry) => ({
      loc: `${base}/${e.slug}`,
      lastmod: e.updated,
      _i18nTransform: true,
    })
    return [
      ...services,
      ...(result.projects || []).map(toUrl('/proyectos')),
      ...(result.categories || []).map(toUrl('/arrendamiento')),
    ]
  } catch {
    // Never let a Sanity hiccup break sitemap generation.
    return services
  }
})
