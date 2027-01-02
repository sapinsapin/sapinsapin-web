import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Discord, Github, HuggingFace, Mark } from './components/Icons'
import ThemeToggle from './components/ThemeToggle'
import { useTheme } from './lib/theme'
import {
  benchmarkSets, catalogSnapshot, coverage, coverageColumns, entries, formatDay, isNew, languageName, org, philippineLanguages,
} from './data/directory'

const hub = 'https://huggingface.co/sapinsapin'
const github = 'https://github.com/sapinsapin'
const discord = 'https://discord.gg/DwgEMN5jx5'
const suggest = `https://github.com/sapinsapin/sapinsapin-web/issues/new?title=${encodeURIComponent('Directory: add ')}&body=${encodeURIComponent('Link to the model or dataset:\n\nLanguages it covers:\n\nAnything worth knowing about its licence or test results:\n')}`

const PAGE = 20

function Nav({ theme, onToggleTheme }) {
  // The same condensed state the homepage bar uses: index.css draws the glass
  // behind it from this attribute. On past 24px, off under 4px, no flicker.
  useEffect(() => {
    const root = document.documentElement
    let scrolled = null
    const onScroll = () => {
      const next = scrolled ? window.scrollY > 4 : window.scrollY > 24
      if (next !== scrolled) { scrolled = next; root.dataset.scrolled = String(next) }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return <header className="site-header sticky top-0 z-50 mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-9">
    <nav className="nav-shell flex items-center justify-between gap-2" aria-label="Main navigation">
      <span className="nav-glass" aria-hidden="true" />
      <span className="nav-glow" aria-hidden="true" />
      <a href="/" className="nav-start brand-lockup rounded-lg py-1.5 text-ink" aria-label="SapinSapin AI home">
        <Mark className="h-[1.85rem] w-[2rem]" />
        <span className="text-[.9rem] font-semibold tracking-[-.045em] whitespace-nowrap">SapinSapin <span className="font-normal text-ink/63">AI</span></span>
      </a>
      <div className="nav-end flex items-center gap-1.5 sm:gap-2">
        <a href={github} target="_blank" rel="noreferrer" className="nav-icon-link hidden sm:grid" aria-label="SapinSapin AI on GitHub"><Github className="h-[1.1rem] w-[1.1rem]" /></a>
        <a href={discord} target="_blank" rel="noreferrer" className="nav-icon-link hidden sm:grid" aria-label="SapinSapin AI on Discord"><Discord className="h-[1.1rem] w-[1.1rem]" /></a>
        <a href={hub} target="_blank" rel="noreferrer" className="nav-icon-link hidden sm:grid" aria-label="SapinSapin AI on Hugging Face"><HuggingFace className="h-[1.1rem] w-[1.1rem]" /></a>
        <span className="nav-divider hidden sm:block" aria-hidden="true" />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <a href="/" className="btn btn-primary !px-3.5 !py-2 !text-[.74rem]"><ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Back to the site</span><span className="sm:hidden">Home</span></a>
      </div>
    </nav>
  </header>
}

/* What exists per language, and where the gaps are. A zero is the useful part
   of this table, so it is printed rather than left blank. */
function Coverage({ language, onPick }) {
  return <section className="section-shell dir-section" aria-labelledby="coverage-title">
    <h2 id="coverage-title" className="dir-title">Coverage by language</h2>
    <p className="dir-copy">How many tracked models and datasets name each language on their card. Pick a language to see them.</p>
    <div className="models-panel dir-coverage">
      <table>
        <thead><tr><th scope="col">Language</th>{coverageColumns.map(([key, label]) => <th scope="col" key={key}>{label}</th>)}</tr></thead>
        <tbody>
          {coverage.map((row) => <tr key={row.code} className={language === row.code ? 'is-active' : ''}>
            <th scope="row"><button type="button" aria-pressed={language === row.code} onClick={() => onPick(row.code)}>{row.name}</button></th>
            {coverageColumns.map(([key]) => <td key={key} className={row.counts[key] ? '' : 'is-zero'}>{row.counts[key]}</td>)}
          </tr>)}
        </tbody>
      </table>
    </div>
  </section>
}

function Entry({ entry, language }) {
  const names = entry.languages.map((code) => languageName[code] ?? code)
  const result = language === 'all' ? null : entry.results.find((row) => row.lang === language)
  const facts = [
    ['Languages', names.length > 4 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.join(', ') || 'Not stated'],
    ['Licence', entry.license ?? 'Not stated'],
    ...(entry.base ? [['Base model', entry.base]] : []),
    ...(entry.data ? [['Training data', entry.data]] : []),
    ...(result ? [['Reported word error rate', `${result.wer.toFixed(2)}%`]] : []),
  ]
  return <li className="dir-entry">
    <div className="dir-entry-main">
      <p className="dir-entry-tags">
        <span>{entry.task ?? (entry.kind === 'dataset' ? 'Dataset' : 'Task not listed')}</span>
        {entry.external && <span className="is-community">Community</span>}
        {isNew(entry) && <span className="is-new">New</span>}
        {entry.gated && <span>Access on request</span>}
      </p>
      <h3><a href={entry.href} target="_blank" rel="noreferrer">{entry.title} <ArrowUpRight className="h-4 w-4" /></a></h3>
      <p className="dir-entry-by">{entry.external ? `Published by ${entry.publisher}` : 'Published by SapinSapin AI'}</p>
      {entry.note && <p className="dir-entry-note">{entry.note}</p>}
    </div>
    <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <p className="dir-entry-stats"><b>{entry.downloads.toLocaleString('en-GB')}</b> downloads (30d)<br />Updated {formatDay(entry.updated)}</p>
  </li>
}

function List({ language, setLanguage }) {
  const [kind, setKind] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('updated')
  const [limit, setLimit] = useState(PAGE)

  const kinds = [
    ['all', 'Everything', () => true],
    ['model', 'Models', (entry) => entry.kind === 'model'],
    ['dataset', 'Datasets', (entry) => entry.kind === 'dataset'],
    ['community', 'Community', (entry) => entry.external],
  ]

  const inLanguage = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return entries.filter((entry) => (language === 'all' || entry.languages.includes(language))
      && words.every((word) => entry.search.includes(word)))
  }, [language, query])

  const test = kinds.find(([key]) => key === kind)[2]
  const visible = inLanguage.filter(test).sort((a, b) => (sort === 'downloads'
    ? b.downloads - a.downloads
    : sort === 'name' ? a.title.localeCompare(b.title)
      : (b.updated ?? '').localeCompare(a.updated ?? '') || b.downloads - a.downloads))
  const reset = (apply) => (value) => { apply(value); setLimit(PAGE) }

  return <section id="list" className="section-shell dir-section scroll-mt-24" aria-labelledby="list-title">
    <h2 id="list-title" className="dir-title">{language === 'all' ? 'Models and datasets' : `Models and datasets for ${languageName[language]}`}</h2>
    <div className="models-panel mt-6">
      <div className="dir-controls">
        <label className="dir-search"><span>Search</span>
          <input type="text" value={query} onChange={(event) => reset(setQuery)(event.target.value)} placeholder="Name, task, base model…" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck="false" enterKeyHint="search" />
        </label>
        <label><span>Language</span>
          <select value={language} onChange={(event) => reset(setLanguage)(event.target.value)}>
            <option value="all">All languages</option>
            {philippineLanguages.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            <option value="eng">English</option>
            <option value="jpn">Japanese</option>
          </select>
        </label>
        <label><span>Sort by</span>
          <select value={sort} onChange={(event) => reset(setSort)(event.target.value)}>
            <option value="updated">Recently updated</option>
            <option value="downloads">Downloads (30d)</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <div className="model-filters" role="group" aria-label="Filter by type">
        {kinds.map(([key, label, matches]) => <button key={key} type="button" aria-pressed={kind === key} className={kind === key ? 'is-active' : ''} onClick={() => reset(setKind)(key)}>
          {label} <span>{inLanguage.filter(matches).length}</span>
        </button>)}
      </div>
      <p className="sr-only" role="status">{visible.length} results</p>
      {visible.length
        ? <ul className="dir-list">{visible.slice(0, limit).map((entry) => <Entry key={`${entry.kind}:${entry.id}`} entry={entry} language={language} />)}</ul>
        : <p className="dir-empty">Nothing tracked matches that yet. <a className="text-link" href={suggest} target="_blank" rel="noreferrer">Suggest an entry <ArrowUpRight className="h-4 w-4" /></a></p>}
      {visible.length > limit && <div className="model-more">
        <button type="button" onClick={() => setLimit(visible.length)}>Show all {visible.length}</button>
        <p>Showing {limit} of {visible.length}</p>
      </div>}
    </div>
  </section>
}

/* Error rates side by side, with the reason they are not a ranking stated
   before the numbers rather than under them. */
function Results() {
  const codes = [...philippineLanguages.map(([code]) => code), 'eng']
    .filter((code) => benchmarkSets.some((set) => set.results.some((row) => row.lang === code)))
  return <section id="results" className="section-shell dir-section scroll-mt-24" aria-labelledby="results-title">
    <h2 id="results-title" className="dir-title">Reported speech recognition results</h2>
    <p className="dir-copy">Word error rate from each model’s own card; lower is better. These models were tested on different recordings and scored by different rules, so a gap between columns is not proof that one is better.</p>
    <div className="models-panel dir-coverage">
      <table>
        <thead><tr><th scope="col">Language</th>{benchmarkSets.map((set) => <th scope="col" key={set.id}>{set.label}</th>)}</tr></thead>
        <tbody>{codes.map((code) => <tr key={code}>
          <th scope="row">{languageName[code]}</th>
          {benchmarkSets.map((set) => {
            const row = set.results.find((item) => item.lang === code)
            return <td key={set.id} className={row ? '' : 'is-zero'}>{row
              ? <a href={`https://huggingface.co/${row.model}`} target="_blank" rel="noreferrer">{row.wer.toFixed(2)}%</a>
              : 'None'}</td>
          })}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="dir-methods">{benchmarkSets.map((set) => <dl key={set.id}>
      <dt>{set.label}</dt>
      <dd>{set.detail}. Tested on {set.test} Scoring: {set.scoring} Copied from the cards on {formatDay(set.checked)}.</dd>
    </dl>)}</div>
  </section>
}

function Footer() {
  return <footer className="site-footer mt-24 sm:mt-32">
    <div className="section-shell py-12">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <a href="/" className="flex items-center gap-2.5" aria-label="SapinSapin AI home">
          <Mark className="h-[2.1rem] w-[2.3rem]" />
          <span className="font-semibold tracking-[-.04em]">SapinSapin AI</span>
        </a>
        <div className="footer-links !mt-0 sm:!grid-flow-col sm:!gap-7">
          <a href="/">Homepage</a>
          <a href={hub} target="_blank" rel="noreferrer">Hugging Face <ArrowUpRight className="h-3.5 w-3.5" /></a>
          <a href={suggest} target="_blank" rel="noreferrer">Suggest an entry <ArrowUpRight className="h-3.5 w-3.5" /></a>
        </div>
      </div>
      <div className="footer-rule mt-10 flex flex-col justify-between gap-3 pt-5 text-[11px] sm:flex-row">
        <p>© {catalogSnapshot.slice(-4)} SapinSapin AI</p>
        <p>Catalog data synced {catalogSnapshot}</p>
      </div>
    </div>
  </footer>
}

export default function Directory() {
  const [theme, toggleTheme] = useTheme()
  const [language, setLanguage] = useState(() => {
    const wanted = new URLSearchParams(window.location.search).get('language')
    return languageName[wanted] ? wanted : 'all'
  })
  // Kept in the address so a filtered view can be shared.
  const choose = (code) => {
    setLanguage(code)
    window.history.replaceState(null, '', code === 'all' ? window.location.pathname : `?language=${code}`)
  }
  const pick = (code) => {
    choose(code === language ? 'all' : code)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('list')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  }
  const modelCount = entries.filter((entry) => entry.kind === 'model').length
  const outside = entries.filter((entry) => entry.publisher !== org).length

  return <>
    <a href="#list" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">Skip to the list</a>
    <Nav theme={theme} onToggleTheme={toggleTheme} />
    <main>
      <section className="section-shell dir-hero">
        <h1>Philippine-language AI, <em className="text-ube">in one list.</em></h1>
        <p className="dir-copy">{modelCount} models and {entries.length - modelCount} datasets, sorted by the languages they cover. {outside === 1 ? 'One comes' : `${outside} come`} from outside SapinSapin AI, marked “Community”. Figures come from Hugging Face, last synced {catalogSnapshot}.</p>
        <a className="btn btn-ghost mt-7" href={suggest} target="_blank" rel="noreferrer">Suggest a model or dataset <ArrowUpRight className="h-4 w-4" /></a>
      </section>
      <Coverage language={language} onPick={pick} />
      <List language={language} setLanguage={choose} />
      <Results />
    </main>
    <Footer />
    <div className="page-edge" aria-hidden="true" />
  </>
}
