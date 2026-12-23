/**
 * Copies the real content of the previous Squarespace site (www.inconsa.mx) into
 * Sanity: company texts, client list with logos, work photos and project covers.
 *
 * Run it BEFORE the domain moves or the Squarespace plan ends. After that the
 * source is gone.
 *
 * Dry run (default, writes nothing):
 *   npx sanity exec scripts/import-legacy-content.ts
 * Write:
 *   npx sanity exec scripts/import-legacy-content.ts --with-user-token -- --write
 * Also delete the test documents, or the stock gallery photos (no undo):
 *   ... -- --write --delete-tests --delete-stock-gallery
 *
 * It is safe to run again. It fills texts that are still stubs, replaces only
 * the stock covers (`ph-*.jpg`), and skips a document that has an open draft.
 * It imports Spanish only: the client must approve an English translation,
 * above all of the privacy policy.
 */
import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2024-01-01' })
const has = (flag: string) => process.argv.includes(flag)
const WRITE = has('--write')
const SITE = 'https://www.inconsa.mx'
const CDN = 'https://images.squarespace-cdn.com/content/v1/668f1b5a11cfce51fc75c349'

/** A CMS text shorter than this is a stub, not content the client wrote. */
const STUB_LENGTH = 150

// ---------------------------------------------------------------- old pages

type Line = { tag: string; text: string }

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(\w+);/g, (m, n) => ENTITIES[n] ?? m)
    .replace(/\s+/g, ' ')
    .trim()

async function readPage(path: string) {
  const res = await fetch(SITE + path)
  if (!res.ok) throw new Error(`${path} answered ${res.status}`)
  const html = (await res.text()).replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/g, '')
  return html.slice(Math.max(0, html.indexOf('<main')), html.indexOf('<footer') > 0 ? html.indexOf('<footer') : undefined)
}

function linesOf(html: string): Line[] {
  return [...html.matchAll(/<(h[1-4]|li|p)\b[^>]*>([\s\S]*?)<\/\1>/g)]
    .map((m) => ({ tag: m[1], text: plain(m[2]) }))
    .filter((l) => l.text)
}

const toBlocks = (lines: Line[]) =>
  lines.map((l, i) => ({
    _type: 'block',
    _key: `old${i}`,
    style: l.tag.startsWith('h') ? 'h2' : 'normal',
    ...(l.tag === 'li' ? { listItem: 'bullet', level: 1 } : {}),
    markDefs: [],
    children: [{ _type: 'span', _key: `old${i}s`, text: l.text, marks: [] }],
  }))

/** Text after the page title, without Squarespace's own labels. */
async function readText(path: string, until?: RegExp) {
  const all = linesOf(await readPage(path))
  const lines = all
    .slice(all.findIndex((l) => /^h[12]$/.test(l.tag)) + 1)
    .filter((l) => !/^(View fullsize|Written by|[A-Z][a-z]{2} \d{1,2}$)/.test(l.text))
  const end = until ? lines.findIndex((l) => until.test(l.text)) : -1
  return end >= 0 ? lines.slice(0, end + 1) : lines
}

// ------------------------------------------------------------------- lists

/** Logo file on the old site → client name. The caption follows the logo there. */
const CLIENTS: [file: string, name: string][] = [
  ['7e4912c8-8aa7-41e4-968e-262f090d2cec', 'Grupo SADASI'],
  ['504fae86-2b31-428e-b93a-3cc9f7b25c78', 'Aguakan'],
  ['d1755112-c436-4af6-aa62-70ecf9e791fb', 'Altta Homes'],
  ['1ea5ae7e-066f-43fd-b934-bfc3a7fcd536', 'Javer'],
  ['40e8449e-ab2a-4ff2-b1af-436e24eed471', 'Consorcio ARA'],
  ['00ae601a-5172-4089-9cdb-35be9121995c', 'CAPA'],
  ['80174f34-bea7-490d-83b5-59e1ad2601e3', 'Grupo Promotora Residencial'],
  ['490abd87-f566-4a84-ad9f-9d2d1ba30caa', 'Lagos del Sol'],
  ['fb818d13-1787-4f81-b580-a5e9b915697e', 'Hogares Unión'],
  ['c982d40f-2bac-4987-af2f-83fbd48c5f46', 'MITinfra'],
  ['ea31c3c8-0097-4ce7-868d-f269f490aeea', 'CADU'],
]

type Photo = [path: string, category: string, es: string, en: string]
const wa = (id: string, stamp: string) => `${id}/WhatsApp+Image+${stamp}.jpeg`
const INFRA = 'Infraestructura'
const RENTAL = 'Renta de equipo'

/** The best 22 of the 34 photos on the old gallery, in display order. */
const PHOTOS: Photo[] = [
  [wa('a5ae2365-9cd6-4c87-bd14-626e9e3d8284', '2024-07-12+at+11.29.48+PM'), INFRA, 'Vista aérea de una planta de tratamiento de aguas residuales en construcción', 'Aerial view of a wastewater treatment plant under construction'],
  [wa('5ec5cd5b-914d-4aac-9ed0-41da63208b62', '2024-07-12+at+11.27.56+PM+(1)'), INFRA, 'Grúa coloca un tramo de tubería azul sobre un tanque de concreto', 'Crane setting a blue pipe section on top of a concrete tank'],
  [wa('ce990d30-a353-41c7-ac24-3268dd3a8aa9', '2024-07-12+at+11.29.35+PM'), INFRA, 'Trabajadores en un andamio junto a un muro de concreto', 'Workers on scaffolding next to a concrete wall'],
  [wa('81592a39-b8cd-434e-bfde-d61ad08f5ea4', '2024-07-12+at+11.27.56+PM+(3)'), INFRA, 'Grúa amarilla durante el montaje de tuberías en un tanque', 'Yellow crane during pipe installation on a tank'],
  [wa('0cc72bdd-c950-40b7-bc0a-f32fcf0ac607', '2024-07-12+at+11.31.21+PM'), INFRA, 'Dos supervisores recorren la vialidad interior de una planta', 'Two supervisors walk the service road inside a plant'],
  [wa('9d46166d-21d4-4bf6-9ad0-238044a421e5', '2024-07-12+at+11.30.51+PM+(4)'), INFRA, 'Reactor de aguas residuales en operación, con pasarela y barandales azules', 'Wastewater reactor in operation, with a walkway and blue railings'],
  ['b8cf3908-857f-464f-bc7c-22b508c45b19/inconsa.jpg', INFRA, 'Tanque de almacenamiento de agua terminado, con tubería azul', 'Finished water storage tank with blue piping'],
  [wa('bd403d4c-c980-4ed2-bf71-79ed505bb3e2', '2024-07-12+at+11.26.44+PM+(5)'), INFRA, 'Grúa azul monta una estructura para tubería ante el equipo de obra', 'Blue crane lifts a pipe support frame in front of the site team'],
  [wa('2ad08c14-f463-40a5-a4d7-b5dc1379f637', '2024-07-12+at+11.27.54+PM'), RENTAL, 'Retroexcavadora durante un movimiento de tierras', 'Backhoe loader during earthworks'],
  [wa('02e85f36-0473-4696-9d3d-96aed6b14959', '2024-07-12+at+11.27.56+PM'), RENTAL, 'Zanjadora de cadena corta roca caliza', 'Chain trencher cutting limestone'],
  [wa('0c35acae-09e6-48db-9c4a-a79de2b72392', '2024-04-13+at+11.54.49+AM'), RENTAL, 'Excavadora Komatsu trabaja en una excavación', 'Komatsu excavator working in a pit'],
  [wa('198ac40f-30d8-4f06-989c-23ad3c958057', '2024-04-13+at+11.53.41+AM'), RENTAL, 'Excavadora sobre un remolque de plataforma', 'Excavator on a lowboy trailer'],
  [wa('2390f814-ce75-4dbb-9c1a-d04809761564', '2024-07-12+at+11.26.44+PM'), INFRA, 'Equipo de obra revisa una estación de bombeo', 'Site team inspecting a pumping station'],
  [wa('26ee0177-b462-46ae-8ab4-3b72458b0189', '2024-07-12+at+11.29.35+PM+(2)'), INFRA, 'Tren de bombeo con válvulas y tubería de acero', 'Pump train with valves and steel pipework'],
  [wa('a09ee57e-a2af-4080-ae53-7cc46cceddf5', '2024-07-12+at+11.30.51+PM+(1)'), INFRA, 'Cuarto de máquinas con caldera e intercambiador de calor', 'Plant room with a boiler and a heat exchanger'],
  [wa('eb5d34ce-c774-437b-ab05-b00d721fd3d4', '2024-04-15+at+12.44.23+PM'), INFRA, 'Instalación de una caldera dentro de un cuarto de máquinas', 'Boiler installation inside a plant room'],
  [wa('cbf104b5-c46c-4269-8244-4c01859d69af', '2024-07-12+at+11.26.44+PM+(2)'), INFRA, 'Dos ingenieros observan un tanque de concreto en construcción', 'Two engineers look over a concrete tank under construction'],
  [wa('74d2a1b2-64f7-489d-8c86-32ef0bd69c0f', '2024-07-12+at+11.26.44+PM+(1)'), INFRA, 'Reunión del equipo en la oficina de obra', 'Crew meeting in the site office'],
  [wa('c59bbf4c-02d1-4c2c-b393-9386f398c2ea', '2024-07-12+at+11.30.49+PM'), INFRA, 'Trabajador con arnés supervisa el montaje de tubería azul', 'Worker in a harness watches blue pipe being installed'],
  [wa('a1bf6d64-3291-478f-8409-562086f13e5e', '2024-07-12+at+11.27.56+PM+(2)'), INFRA, 'Tuberías paralelas tendidas en una zanja junto a un muro', 'Parallel pipes laid in a trench next to a wall'],
  [wa('33d11df5-0078-4670-be00-5a06f85b73fa', '2024-07-12+at+11.30.51+PM+(3)'), INFRA, 'Equipo de deshidratación de lodos con su tubería', 'Sludge dewatering unit with its pipework'],
  [wa('75b169b3-cf52-4d34-a0b5-1bfc50b7d498', '2024-07-12+at+11.30.51+PM+(2)'), INFRA, 'Torre metálica y tubería negra en una planta de tratamiento', 'Steel tower and black piping at a treatment plant'],
]

/** Covers the old projects page used. Prado Norte had a stock photo there. */
const COVERS: { id: string; path: string; es: string; en: string }[] = [
  {
    id: 'project-ptar-norponiente-ii',
    path: '1720847403345-FD2FNO371WHV2V0IP4VK/WhatsApp+Image+2024-07-12+at+11.29.48+PM.jpeg',
    es: 'Vista general de la obra de la PTAR Norponiente II en Cancún',
    en: 'Overview of the PTAR Norponiente II site in Cancún',
  },
  {
    id: 'project-ptar-paraiso',
    path: '1720848584862-M640701MO4L1SV8BEME2/WhatsApp+Image+2024-07-13+at+12.22.47+AM.jpeg',
    es: 'Zanjadora en la obra de la PTAR Paraíso en Cancún',
    en: 'Trencher on the PTAR Paraíso site in Cancún',
  },
]

const CATEGORIES: Record<string, string> = {
  'project-ptar-norponiente-ii': 'infrastructure',
  'project-ptar-paraiso': 'infrastructure',
  'project-prado-norte': 'urbanization',
  'project-desarrollo-sanam-tulum': 'urbanization',
}

/** "Test prject", "Maquina prueba", "Cliente prueba". Order matters: referrers first. */
const TEST_DOCS = [
  'afd595b9-37a5-41e7-babc-e148c4f49b47',
  '507e28a3-de4e-4ff4-b0b3-9566d7113ef7',
  '1598446f-6235-47fa-a50f-f92fef97091d',
]

// ------------------------------------------------------------------ helpers

const log = (action: string, what: string) => console.log(`${WRITE ? '' : '[dry run] '}${action.padEnd(8)} ${what}`)

async function hasDraft(id: string) {
  const draft = await client.fetch<string | null>(`*[_id == $id][0]._id`, { id: `drafts.${id}` })
  if (draft) log('SKIP', `${id}: it has an open draft. Publish or discard it, then run again`)
  return Boolean(draft)
}

/** Uploads an old image once; the Squarespace id in the file name identifies it. */
async function uploadImage(path: string) {
  const [id, file] = path.split('/')
  const filename = `old-${id}.${file.split('.').pop()}`
  const existing = await client.fetch<string | null>(
    `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]._id`,
    { filename },
  )
  if (existing) return existing
  const res = await fetch(`${CDN}/${path}?format=2500w`)
  const type = res.headers.get('content-type') ?? ''
  if (!res.ok || !type.startsWith('image/')) throw new Error(`${path} answered ${res.status} ${type}`)
  if (!WRITE) return 'dry-run'
  const asset = await client.assets.upload('image', Buffer.from(await res.arrayBuffer()), { filename })
  return asset._id
}

const figure = (assetId: string, es: string, en: string) => ({
  _type: 'figure',
  asset: { _type: 'reference', _ref: assetId },
  alt: { _type: 'localeString', es, en },
})

// -------------------------------------------------------------------- steps

async function importTexts() {
  const id = 'siteSettings'
  if (await hasDraft(id)) return
  const current = await client.fetch<Record<string, string>>(
    `*[_id == $id][0]{
      "about": pt::text(about.es), "founderMessage": pt::text(founderMessage.es),
      "qualityPolicy": pt::text(qualityPolicy.es), "privacyPolicy": pt::text(privacyPolicy.es)
    }`,
    { id },
  )
  const founder = '/mensaje-de-nuestro-fundador/Blog%20Post%20Title%20One-mnawg'
  const sources: [field: string, path: string, until?: RegExp][] = [
    ['about', '/acerca', /proyectos de inversión\.$/],
    ['founderMessage', founder, /^Ing\. /],
    ['qualityPolicy', '/poltica-de-calidad'],
    ['privacyPolicy', '/poltica-de-privacidad'],
  ]
  for (const [field, path, until] of sources) {
    const length = current?.[field]?.length ?? 0
    // The current "about" is a real sentence or two, but the old one says more.
    if (length > (field === 'about' ? 400 : STUB_LENGTH)) {
      log('KEEP', `${field}: it already has ${length} characters`)
      continue
    }
    const lines = await readText(path, until)
    const total = lines.reduce((n, l) => n + l.text.length, 0)
    if (total < 400) throw new Error(`${path}: found only ${total} characters. The old page changed`)
    log('SET', `${field}: ${lines.length} blocks, ${total} characters (now ${length})`)
    if (WRITE) {
      await client
        .patch(id)
        .setIfMissing({ [field]: { _type: 'localeBlock' } })
        .set({ [`${field}.es`]: toBlocks(lines) })
        // An English stub next to a real Spanish text would mislead visitors.
        .unset([`${field}.en`])
        .commit()
    }
  }
}

async function importClients() {
  const items = (await readPage('/clientes')).match(/<li\b[\s\S]*?<\/li>/g) ?? []
  for (const [i, [file, name]] of CLIENTS.entries()) {
    const id = `client-old-${file.slice(0, 8)}`
    if (await client.fetch(`count(*[_id == $id || lower(name) == lower($name)])`, { id, name })) {
      log('KEEP', `client ${name}`)
      continue
    }
    // Each client is a list item: the logo first, then an optional caption.
    const item = items.find((li) => li.includes(`${CDN}/${file}/`))
    if (!item) throw new Error(`Logo of ${name} is not on the old page`)
    const path = item.split(`${CDN}/`)[1].match(/^[^"?&\s]+/)![0]
    const caption = plain(item)
    const logo = await uploadImage(path)
    log('CREATE', `client ${name}: ${caption ? `caption of ${caption.length} characters` : 'no caption'}`)
    if (WRITE) {
      await client.createIfNotExists({
        _id: id,
        _type: 'client',
        name,
        order: (i + 1) * 10,
        logo: figure(logo, `Logotipo de ${name}`, `${name} logo`),
        ...(caption ? { description: { _type: 'localeText', es: caption } } : {}),
      })
    }
  }
}

async function importPhotos() {
  for (const [i, [path, category, es, en]] of PHOTOS.entries()) {
    const _id = `galleryimg-old-${path.slice(0, 8)}`
    if (await client.fetch(`count(*[_id == $_id])`, { _id })) {
      log('KEEP', `photo ${_id}`)
      continue
    }
    const asset = await uploadImage(path)
    log('CREATE', `photo ${i + 1}: ${es}`)
    if (WRITE) {
      await client.createIfNotExists({ _id, _type: 'galleryImage', category, order: i + 1, image: figure(asset, es, en) })
    }
  }
}

async function updateProjects() {
  for (const [id, category] of Object.entries(CATEGORIES)) {
    const doc = await client.fetch<{ category?: string; cover?: string } | null>(
      `*[_id == $id][0]{ category, "cover": coverImage.asset->originalFilename }`,
      { id },
    )
    if (!doc || (await hasDraft(id))) continue
    if (!doc.category) {
      log('SET', `${id}: category ${category}`)
      if (WRITE) await client.patch(id).set({ category }).commit()
    }
    const cover = COVERS.find((c) => c.id === id)
    if (cover && doc.cover?.startsWith('ph-')) {
      const asset = await uploadImage(cover.path)
      log('SET', `${id}: real cover in place of ${doc.cover}`)
      if (WRITE) await client.patch(id).set({ coverImage: figure(asset, cover.es, cover.en) }).commit()
    }
  }
}

/** "Proyectos" is also the menu name of the finished works. Only untouched titles change. */
async function renameServices() {
  const names: [id: string, from: string, es: string, en: string][] = [
    ['service-projects', 'Proyectos', 'Proyectos de ingeniería', 'Engineering design'],
    ['service-equipment', 'Renta de equipo', 'Renta de maquinaria', 'Equipment rental'],
  ]
  for (const [id, from, es, en] of names) {
    if ((await client.fetch<string | null>(`*[_id == $id][0].title.es`, { id })) !== from || (await hasDraft(id))) continue
    log('SET', `${id}: title "${es}" in place of "${from}"`)
    if (WRITE) await client.patch(id).set({ 'title.es': es, 'title.en': en }).commit()
  }
}

async function deleteDocs(ids: string[]) {
  for (const id of ids) {
    const doc = await client.fetch<{ label?: string; _type: string } | null>(
      `*[_id == $id][0]{ _type, "label": coalesce(title.es, name.es, name, image.alt.es) }`,
      { id },
    )
    if (!doc) continue
    log('DELETE', `${doc._type} "${doc.label}" (${id})`)
    if (WRITE) await client.transaction().delete(id).delete(`drafts.${id}`).commit()
  }
}

async function run() {
  await importTexts()
  await importClients()
  await importPhotos()
  await updateProjects()
  await renameServices()
  if (has('--delete-tests')) await deleteDocs(TEST_DOCS)
  if (has('--delete-stock-gallery')) {
    await deleteDocs(await client.fetch<string[]>(`*[_type == "galleryImage" && _id match "galleryimg-ph-*"]._id`))
  }
  console.log(WRITE ? 'Done.' : 'Dry run: nothing was written.')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
