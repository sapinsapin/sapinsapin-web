// One list of every model and dataset the directory tracks: this org's repos
// from the snapshot, plus the outside ones in externalCatalog.js.
import { models, datasets, catalogSnapshot } from './catalog.js'
import * as snapshot from './hubSnapshot.js'
import { externalEntries } from './externalCatalog.js'
import { benchmarkSets } from './benchmarks.js'
import { modelLanguageSeed, datasetLanguageSeed } from './languageSeed.js'

const VERIFY = '{{VERIFY}}'
export const org = 'sapinsapin'
export const syncedAt = snapshot.syncedAt
export { catalogSnapshot, benchmarkSets }

// The languages the coverage table has a row for. Filipino and Tagalog share
// one: the cards use `tl`, `tgl` and `fil` interchangeably for the same data.
export const philippineLanguages = [
  ['fil', 'Filipino / Tagalog'], ['ceb', 'Cebuano'], ['ilo', 'Ilocano'], ['hil', 'Hiligaynon'],
  ['bcl', 'Bikol'], ['war', 'Waray'], ['pam', 'Kapampangan'], ['pag', 'Pangasinan'], ['tsg', 'Tausug'],
  ['cbk', 'Chavacano'], ['krj', 'Kinaray-a'],
]
const otherLanguages = [['eng', 'English'], ['jpn', 'Japanese'], ['spa', 'Spanish'], ['ind', 'Indonesian'], ['msa', 'Malay']]
export const languageName = Object.fromEntries([...philippineLanguages, ...otherLanguages])

const alias = { tl: 'fil', tgl: 'fil', bik: 'bcl', en: 'eng', ja: 'jpn', es: 'spa', id: 'ind', ms: 'msa' }
// `multilingual` says nothing about which languages, so it adds none.
export const normaliseLanguages = (codes) => [...new Set((codes ?? [])
  .map((code) => alias[code] ?? code)
  .filter((code) => code !== 'multilingual'))]

// Two dataset cards state no language; catalog.js already carries the
// hand-checked answer for both, so the directory uses the same one.
const checkedLanguages = { halohalo: ['tl', 'hil', 'bcl'], 'halo-bcl': ['bcl'] }

const known = (value) => (value && value !== VERIFY ? value : null)
const liveModels = new Map(snapshot.hubModels.map((row) => [row.name, row]))
const liveDatasets = new Map(snapshot.hubDatasets.map((row) => [row.id, row]))
const liveExternal = new Map((snapshot.hubExternal ?? []).map((row) => [row.id, row]))

// Which coverage column a task belongs to. Anything unlisted stays in the
// directory and is simply not counted in a column.
const columnOf = (kind, task) => {
  if (kind === 'dataset') return 'data'
  if (task === 'Speech recognition') return 'asr'
  if (task === 'Text to speech') return 'tts'
  if (task === 'Text generation') return 'text'
  return null
}

const werByModel = new Map()
benchmarkSets.forEach((set) => set.results.forEach((row) => {
  werByModel.set(row.model, [...(werByModel.get(row.model) ?? []), row])
}))

const finish = (entry) => ({
  ...entry,
  column: columnOf(entry.kind, entry.task),
  languages: normaliseLanguages(entry.languages),
  results: werByModel.get(entry.id) ?? [],
  search: [entry.title, entry.id, entry.task, entry.base, entry.data, entry.license,
    ...normaliseLanguages(entry.languages).map((code) => languageName[code] ?? code)].filter(Boolean).join(' ').toLowerCase(),
})

const ownModels = models.map((model) => {
  const live = liveModels.get(model.name)
  return finish({
    kind: 'model', id: `${org}/${model.name}`, title: model.name, publisher: org, external: false,
    href: model.href, task: known(model.task), base: known(model.architecture), data: known(model.trainingData),
    license: known(model.license), downloads: live.downloads ?? 0, updated: live.updated, created: live.created, gated: false,
    languages: live.languages ?? modelLanguageSeed[model.name],
  })
})

const ownDatasets = datasets.map((dataset) => {
  const live = liveDatasets.get(dataset.id)
  return finish({
    kind: 'dataset', id: `${org}/${dataset.id}`, title: dataset.id, publisher: org, external: false,
    href: dataset.href, task: known(dataset.kind === 'Data' ? null : `${dataset.kind} data`), base: null, data: null,
    license: known(dataset.license), downloads: live.downloads ?? 0, updated: live.updated, created: live.created, gated: dataset.gated,
    languages: live.languages ?? checkedLanguages[dataset.id] ?? datasetLanguageSeed[dataset.id],
  })
})

const outside = externalEntries.map((entry) => {
  const live = liveExternal.get(entry.id) ?? entry.seen
  return finish({
    kind: entry.kind, id: entry.id, title: entry.title, publisher: entry.id.split('/')[0], external: true, note: entry.note,
    href: `https://huggingface.co/${entry.kind === 'dataset' ? 'datasets/' : ''}${entry.id}`,
    task: live.task, base: live.base, data: live.data, license: live.license, downloads: live.downloads ?? 0,
    updated: live.updated, created: live.created, gated: Boolean(live.gated), languages: live.languages,
  })
})

export const entries = [...outside, ...ownModels, ...ownDatasets]

export const coverageColumns = [['data', 'Datasets'], ['asr', 'Speech to text'], ['tts', 'Text to speech'], ['text', 'Text models']]
export const coverage = philippineLanguages.map(([code, name]) => {
  const mine = entries.filter((entry) => entry.languages.includes(code))
  return {
    code, name,
    counts: Object.fromEntries(coverageColumns.map(([key]) => [key, mine.filter((entry) => entry.column === key).length])),
  }
})

// "New" is relative to the snapshot, not to the visitor's clock, so a page
// built from an old snapshot cannot call something new that no longer is.
const DAY = 86400000
export const isNew = (entry) => Boolean(entry.created) && (Date.parse(syncedAt) - Date.parse(entry.created)) / DAY <= 30
export const formatDay = (value) => (value ? new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
}) : 'Date not stated')
