import type { LocaleString, Service } from '~/types/content'

/**
 * The four service lines are fixed by the `group` field in the Studio, so their
 * URLs are too. Equipment rental has a section of its own.
 *
 * SERVICE_SCOPE is the floor for services the client has not itemised yet: the
 * wording comes from the company's previous site. `service.scope` in the Studio
 * replaces it.
 */
export type ServiceGroup = Service['group']

export const SERVICE_SLUGS: Record<Exclude<ServiceGroup, 'equipment'>, string> = {
  infrastructure: 'infraestructura',
  urbanization: 'urbanizacion',
  projects: 'proyectos-de-ingenieria',
}

export const SERVICE_ORDER: ServiceGroup[] = ['infrastructure', 'urbanization', 'projects', 'equipment']

export const servicePath = (group: ServiceGroup) =>
  group === 'equipment' ? '/arrendamiento' : `/servicios/${SERVICE_SLUGS[group]}`

export const groupFromSlug = (slug: string) =>
  (Object.keys(SERVICE_SLUGS) as (keyof typeof SERVICE_SLUGS)[]).find((g) => SERVICE_SLUGS[g] === slug)

export const SERVICE_SCOPE: Record<ServiceGroup, LocaleString[]> = {
  infrastructure: [
    { es: 'Alcantarillado sanitario y saneamiento', en: 'Sanitary sewer and sanitation systems' },
    { es: 'Sistemas de agua potable', en: 'Drinking water systems' },
    { es: 'Plantas de tratamiento de aguas residuales', en: 'Wastewater treatment plants' },
    { es: 'Tanques de agua y cárcamos', en: 'Water tanks and pumping stations' },
    { es: 'Sistemas eléctricos', en: 'Electrical systems' },
    { es: 'Vías de comunicación', en: 'Roads and access routes' },
  ],
  urbanization: [
    { es: 'Fraccionamientos de valor social', en: 'Affordable housing developments' },
    { es: 'Fraccionamientos de alta plusvalía', en: 'High-value residential developments' },
    { es: 'Vivienda tipo residencial', en: 'Residential housing' },
    { es: 'Hoteles', en: 'Hotels' },
    { es: 'Edificios comerciales', en: 'Commercial buildings' },
    { es: 'Bodegas y naves industriales', en: 'Warehouses and industrial buildings' },
  ],
  projects: [
    { es: 'Anteproyecto y proyecto ejecutivo', en: 'Preliminary and detailed design' },
    { es: 'Estudios topográficos', en: 'Topographic surveys' },
    { es: 'Estudios geohidrológicos', en: 'Hydrogeological studies' },
    { es: 'Análisis y diseño estructural', en: 'Structural analysis and design' },
    { es: 'Peritaje', en: 'Expert appraisal' },
  ],
  equipment: [
    { es: 'Retroexcavadoras', en: 'Backhoes' },
    { es: 'Excavadoras', en: 'Excavators' },
    { es: 'Zanjadoras de disco', en: 'Disk trenchers' },
    { es: 'Zanjadoras de cuchilla', en: 'Blade trenchers' },
    { es: 'Equipo mediano de construcción', en: 'Medium construction equipment' },
  ],
}
