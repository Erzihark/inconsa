/** GROQ queries. Images keep their raw asset refs so the URL builder can transform them. */

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  companyName, logo, heroImage, about, founderMessage, qualityPolicy, privacyPolicy,
  contact, social,
  "cv": { "es": cv.es.asset->url, "en": cv.en.asset->url },
  defaultSeo
}`

export const PROJECTS_QUERY = `*[_type == "project"] | order(coalesce(order, 999) asc, date desc){
  _id, title, slug, status, location, coverImage
}`

// Home: featured first, then most recent. A single full row of three: a partial
// second row would leave a hole in the grid; the "ver proyectos" link carries the rest.
export const HOME_PROJECTS_QUERY = `*[_type == "project"] | order(featured desc, coalesce(order, 999) asc, date desc)[0...3]{
  _id, title, slug, status, location, coverImage
}`

// Closing block of a project page: same service line first, then the usual order.
export const RELATED_PROJECTS_QUERY = `*[_type == "project" && slug.current != $slug]
  | order(select(defined(category) && category == $category => 0, 1) asc, coalesce(order, 999) asc, date desc)[0...3]{
  _id, title, slug, status, location, coverImage
}`

export const PROJECTS_BY_CATEGORY_QUERY = `*[_type == "project" && category == $category]
  | order(coalesce(order, 999) asc, date desc)[0...3]{
  _id, title, slug, status, location, coverImage
}`

// Photo for the home "who we are" block: the first one in the gallery.
export const HOME_PHOTOS_QUERY = `*[_type == "galleryImage" && defined(image.asset)] | order(coalesce(order, 999) asc)[0...6].image`

// `excerpt` flattens the portable-text description to plain text so the meta
// description can fall back to the project's own prose instead of "title, location".
export const PROJECT_BY_SLUG_QUERY = `*[_type == "project" && slug.current == $slug][0]{
  _id, title, slug, status, location, date, category, description, coverImage, images,
  "client": client->{name}, seo,
  "excerpt": { "es": pt::text(description.es), "en": pt::text(description.en) }
}`

export const SERVICES_QUERY = `*[_type == "service"] | order(coalesce(order, 999) asc){
  _id, title, description, group, image, scope
}`

export const SERVICE_BY_GROUP_QUERY = `*[_type == "service" && group == $group] | order(coalesce(order, 999) asc)[0]{
  _id, title, description, group, image, scope, body, seo
}`

export const CLIENTS_QUERY = `*[_type == "client"] | order(coalesce(order, 999) asc){
  _id, name, description, logo, website
}`

export const GALLERY_QUERY = `*[_type == "galleryImage"] | order(coalesce(order, 999) asc){
  _id, image, category
}`

export const MACHINE_CATEGORIES_QUERY = `*[_type == "machineCategory"] | order(coalesce(order, 999) asc){
  _id, name, slug, description, image
}`

export const MACHINE_CATEGORY_BY_SLUG_QUERY = `*[_type == "machineCategory" && slug.current == $slug][0]{
  _id, name, slug, description, image, seo
}`

export const MACHINES_BY_CATEGORY_QUERY = `*[_type == "machine" && available == true && category->slug.current == $slug] | order(coalesce(order, 999) asc){
  _id, name, slug, description, images, specs, rental
}`
