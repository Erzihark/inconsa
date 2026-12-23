import { defineType, defineField, defineArrayMember } from 'sanity'
import { headingRules, requiredLocaleRule } from '../seoRules'
import { SERVICE_GROUPS } from '../serviceGroups'

/** A service the company offers, grouped into one of four categories. */
export const service = defineType({
  name: 'service',
  title: 'Servicio',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'localeString',
      validation: headingRules,
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'localeText',
      description:
        'Una o dos frases sobre el servicio. Es prácticamente todo el texto de la página "Servicios", así que sin ella la página queda vacía para Google.',
      validation: requiredLocaleRule(
        'Escribe la descripción en español. Es el contenido de la página "Servicios".',
      ),
    }),
    defineField({
      name: 'scope',
      title: 'Qué incluye',
      type: 'array',
      description:
        'Lista corta de trabajos, por ejemplo "Plantas de tratamiento". Si la dejas vacía, el sitio usa una lista estándar.',
      of: [defineArrayMember({ type: 'localeString' })],
    }),
    defineField({
      name: 'body',
      title: 'Texto de la página del servicio',
      type: 'localeBlock',
      description:
        'Texto largo de la página propia del servicio (/servicios/...). Explica qué haces, dónde y para quién. Renta de equipo no lo usa: su página es Arrendamiento.',
    }),
    defineField({ name: 'image', title: 'Imagen', type: 'figure' }),
    defineField({
      name: 'group',
      title: 'Grupo',
      type: 'string',
      options: {
        list: SERVICE_GROUPS,
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Orden manual',
      type: 'number',
      description: 'Los números más bajos aparecen primero.',
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo' }),
  ],
  orderings: [
    { title: 'Orden manual', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
  ],
  preview: {
    select: { title: 'title.es', subtitle: 'group', media: 'image' },
  },
})
