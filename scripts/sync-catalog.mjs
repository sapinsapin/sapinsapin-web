// Pulls the live state of the sapinsapin org from the Hugging Face Hub API and
// writes it to src/data/hubSnapshot.js.
//
// This runs at BUILD time on purpose. The Hub API replies with
// `access-control-allow-origin: https://huggingface.co`, so a browser on
// sapinsapin.ai cannot call it directly — a client-side fetch would be blocked
// by CORS. Syncing on build keeps the page honest on every deploy without a
// proxy, and the generated file is the single source of numbers so the editorial
// copy in catalog.js never has to be hand-updated.
//
// Note on `downloads`: the Hub reports downloads over the last 30 days, which is
// what the org's own dashboard Space labels "Downloads (30d)". Keep that wording
// wherever the number is shown.

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { externalEntries } from '../src/data/externalCatalog.js'

const org = 'sapinsapin'
const outputPath = resolve('src/data/hubSnapshot.js')
const sitemapPath = resolve('public/sitemap.xml')

// lastModified and pipeline_tag are only returned when explicitly expanded —
// without this the list endpoint omits them and every date comes back null.
// The field sets differ per kind: pipeline_tag is models-only and asking for it
// on datasets returns HTTP 400.
const expandFields = {
  // cardData carries the model card's own YAML front matter — base_model and
  // datasets — so lineage reaches the page by sync instead of waiting for
  // someone to hand-edit catalog.js. Without it, every model published after
  // the last edit rendered "Not stated on the Hub" even though its card says.
  models: ['downloads', 'likes', 'lastModified', 'createdAt', 'private', 'gated', 'pipeline_tag', 'cardData'],
  datasets: ['downloads', 'likes', 'lastModified', 'createdAt', 'private', 'gated', 'tags', 'cardData'],
}

async function listRepos(kind) {
  const expand = expandFields[kind].map((field) => `expand[]=${field}`).join('&')
  const url = `https://huggingface.co/api/${kind}?author=${org}&limit=1000&${expand}`
  const response = await fetch(url, { headers: { accept: 'application/json' } })
  if (!response.ok) throw new Error(`${kind}: HTTP ${response.status}`)
  return response.json()
}

const shortName = (id) => id.split('/').pop()

// The Hub carries the license as a `license:<id>` tag. Only some repos set one,
// and `other` means "not one of the SPDX choices" — which is less informative
// than the name the dataset card actually uses, so it is reported as null and
// the editorial value stands.
const licenseOf = (tags = []) => {
  const tag = tags.find((t) => t.startsWith('license:'))
  const value = tag ? tag.slice('license:'.length) : null
  return value && value !== 'other' ? value : null
}

// Hub pipeline tags are slugs; a couple are too long to read well as a chip.
const taskLabels = {
  'automatic-speech-recognition': 'Speech recognition',
  'text-to-speech': 'Text to speech',
  'text-generation': 'Text generation',
  'audio-to-audio': 'Audio to audio',
  'image-text-to-text': 'Image-text to text',
}
const labelTask = (tag) => {
  if (!tag) return null
  if (taskLabels[tag]) return taskLabels[tag]
  const words = tag.replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
const day = (value) => (value ? value.slice(0, 10) : null)

// Card front matter is free-form YAML: base_model and datasets may be a string,
// a list, or absent. Only the first entry is kept — that is what the table has
// room for — and nothing is inferred when the card is silent.
const firstOf = (value) => {
  const item = Array.isArray(value) ? value[0] : value
  return typeof item === 'string' && item.trim() ? item.trim() : null
}

// Every language the card states, as written. The directory page normalises the
// codes; a silent card stays null so the page can say "not stated".
const listOf = (value) => {
  const items = (Array.isArray(value) ? value : [value])
    .filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
  return items.length ? items : null
}

const [models, datasets] = await Promise.all([listRepos('models'), listRepos('datasets')])

const modelRows = models
  .map((model) => ({
    name: shortName(model.id),
    task: labelTask(model.pipeline_tag),
    downloads: model.downloads ?? 0,
    likes: model.likes ?? 0,
    updated: day(model.lastModified),
    created: day(model.createdAt),
    base: firstOf(model.cardData?.base_model),
    data: firstOf(model.cardData?.datasets),
    license: firstOf(model.cardData?.license),
    languages: listOf(model.cardData?.language),
  }))
  .sort((a, b) => b.downloads - a.downloads)

const datasetRows = datasets
  .map((dataset) => ({
    id: shortName(dataset.id),
    downloads: dataset.downloads ?? 0,
    likes: dataset.likes ?? 0,
    updated: day(dataset.lastModified),
    created: day(dataset.createdAt),
    gated: Boolean(dataset.gated),
    license: licenseOf(dataset.tags),
    languages: listOf(dataset.cardData?.language),
  }))
  .sort((a, b) => b.downloads - a.downloads)

// Repos outside the org that the directory tracks. Someone else can delete or
// hide theirs at any time, and that must not stop our own catalog refreshing:
// a failed lookup is reported and left out, and the page falls back to the
// figures recorded when the entry was added.
const externalRows = []
for (const { kind, id } of externalEntries) {
  const expand = expandFields[`${kind}s`].map((field) => `expand[]=${field}`).join('&')
  try {
    const response = await fetch(`https://huggingface.co/api/${kind}s/${id}?${expand}`, { headers: { accept: 'application/json' } })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const repo = await response.json()
    externalRows.push({
      id,
      task: labelTask(repo.pipeline_tag),
      downloads: repo.downloads ?? 0,
      likes: repo.likes ?? 0,
      updated: day(repo.lastModified),
      created: day(repo.createdAt),
      gated: Boolean(repo.gated),
      base: firstOf(repo.cardData?.base_model),
      data: firstOf(repo.cardData?.datasets),
      license: firstOf(repo.cardData?.license),
      languages: listOf(repo.cardData?.language),
    })
  } catch (error) {
    console.warn(`::warning::tracked ${kind} ${id} could not be read (${error.message})`)
  }
}

// Guard rail: an empty list from a healthy-looking 200 would otherwise publish
// a page that says "0 models". The org has never had zero of either.
if (!modelRows.length || !datasetRows.length) {
  throw new Error(`refusing to write an empty catalog (${modelRows.length} models, ${datasetRows.length} datasets)`)
}

const totals = {
  models: modelRows.length,
  datasets: datasetRows.length,
  modelDownloads: modelRows.reduce((sum, row) => sum + row.downloads, 0),
  datasetDownloads: datasetRows.reduce((sum, row) => sum + row.downloads, 0),
}

const file = `// Generated by scripts/sync-catalog.mjs — do not edit by hand.
// Live state of https://huggingface.co/${org}, read from the public Hub API.
// \`downloads\` is the Hub's 30-day count, matching the org dashboard Space.
export const syncedAt = ${JSON.stringify(new Date().toISOString().slice(0, 10))}
export const hubTotals = ${JSON.stringify(totals)}
export const hubModels = ${JSON.stringify(modelRows, null, 2)}
export const hubDatasets = ${JSON.stringify(datasetRows, null, 2)}
// Outside repos tracked by the directory; the list is src/data/externalCatalog.js.
export const hubExternal = ${JSON.stringify(externalRows, null, 2)}
`

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, file)

// The sitemap's lastmod was a hand-typed date, so it went stale the moment the
// figures moved. The page's content changes when this snapshot changes, so the
// sync is the thing that knows the real date. CI discards both files together
// when only the date moved, so this does not turn into a daily deploy.
const today = new Date().toISOString().slice(0, 10)
const sitemap = await readFile(sitemapPath, 'utf8')
const restamped = sitemap.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`)
if (restamped !== sitemap) await writeFile(sitemapPath, restamped)
console.log(
  `synced ${totals.models} models (${totals.modelDownloads.toLocaleString()} dl/30d) · ` +
  `${totals.datasets} datasets (${totals.datasetDownloads.toLocaleString()} dl/30d)`,
)
