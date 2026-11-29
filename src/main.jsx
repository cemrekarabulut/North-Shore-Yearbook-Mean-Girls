import { preload } from 'react-dom'
import { coverSizes, coverSrc, coverSet } from './utils/coverImage'
import {
  spreadLink,
  resolvePage,
  retiredAtlasLink,
  spreads,
} from './components/book/chapters'
import { createRoot } from 'react-dom/client'
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom'
import { Layout } from './components/Layout'
import { MissingPage } from './components/ui'
import { Home, preloadReader } from './pages/Home'
import { lazy, Suspense } from 'react'
import { lazyNamed } from './utils/lazyNamed'
import { legacyFeatureLink } from './data/navigation'

const PerfHud = import.meta.env.DEV ? lazy(() => import('./dev/PerfHud')) : null

const Reel = lazy(() => import('./pages/Reel'))
const Glossary = lazy(() => import('./pages/Glossary'))
const CastDetail = lazy(() => import('./pages/CastDetail'))
const ArchivePage = lazy(() => import('./pages/ArchivePage'))
const Quiz = lazyNamed(() => import('./pages/Quiz'), 'Quiz')
const BurnBook = lazyNamed(() => import('./pages/BurnBook'), 'BurnBook')
const Characters = lazyNamed(() => import('./pages/Characters'), 'Characters')
const CharacterDetail = lazyNamed(
  () => import('./pages/Characters'),
  'CharacterDetail',
)
const Credits = lazyNamed(() => import('./pages/Collections'), 'Credits')
const Soundtrack = lazyNamed(() => import('./pages/Collections'), 'Soundtrack')
const Search = lazyNamed(() => import('./pages/Search'), 'Search')
import './styles.css'

function LegacyCharacters() {
  const { id } = useParams()
  const { search } = useLocation()
  return (
    <Navigate
      to={'/characters' + (id ? '/' + encodeURIComponent(id) : '') + search}
      replace
    />
  )
}

function BookEntry() {
  const { search } = useLocation()
  const redirect = retiredAtlasLink(new URLSearchParams(search))
  return redirect ? <Navigate to={redirect} replace /> : <Home />
}

function LegacyFeatures() {
  const { pathname } = useLocation()
  return <Navigate replace to={legacyFeatureLink(pathname)} />
}

function NotesEntry() {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  if (!params.has('stickers')) return <BurnBook />
  params.delete('stickers')
  return (
    <Navigate
      replace
      to={{ pathname: '/burn-book', search: params.toString() }}
    />
  )
}

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<BookEntry />} />
          {Object.entries({
            'queen-bee': 'plastics',
            'october-3': 'aaron',
            cafeteria: 'lunch-table',
            locations: 'film-reel',
          }).map(([old, chapter]) => (
            <Route
              key={old}
              path={old}
              element={<Navigate replace to={spreadLink(chapter)} />}
            />
          ))}
          <Route
            path="characters"
            element={<ArchivePage key="cast" source="cast" Page={Characters} />}
          />
          <Route
            path="characters/:id"
            element={
              <ArchivePage key="cast" source="cast" Page={CharacterDetail} />
            }
          />
          <Route path="karakterler/:id?" element={<LegacyCharacters />} />
          <Route
            path="credits"
            element={<ArchivePage key="cast" source="cast" Page={Credits} />}
          />
          <Route
            path="soundtrack"
            element={
              <ArchivePage
                key="soundtrack"
                source="soundtrack"
                Page={Soundtrack}
              />
            }
          />
          <Route
            path="search"
            element={<ArchivePage key="cast" source="cast" Page={Search} />}
          />
          <Route path="cast/:id" element={<CastDetail />} />
          <Route path="reel" element={<Reel />} />
          <Route path="glossary/:id?" element={<Glossary />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="burn-book" element={<NotesEntry />} />
          <Route path="features/*" element={<LegacyFeatures />} />
          <Route
            path="stickers"
            element={<Navigate replace to="/burn-book" />}
          />
          <Route path="*" element={<MissingPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

const root = createRoot(document.getElementById('root'))
const params = new URLSearchParams(
  location.hash.split('?')[1] || location.search,
)
if (import.meta.env.DEV && params.get('calibrate') === '1') {
  import('./components/book/PhotoCalibrator').then(({ PhotoCalibrator }) =>
    root.render(<PhotoCalibrator />),
  )
} else {
  const path = location.hash.slice(1).split('?')[0] || '/'
  const page = path === '/' ? resolvePage(params) : 0
  // Do not fetch chapter modules for the cover or an unrelated directory route.
  if (path === '/' && !page)
    preload(coverSrc, {
      as: 'image',
      imageSrcSet: coverSet,
      imageSizes: coverSizes,
      fetchPriority: 'high',
    })
  if (page) preloadReader(page).catch(() => {})
  if (page)
    import('./utils/earlyPrints')
      .then(({ preloadChapterPrints }) =>
        preloadChapterPrints(
          spreads[page - 1],
          params.get('side') === 'right' ? 1 : 0,
          matchMedia('(max-width:690px)').matches,
        ),
      )
      .catch(() => {})
  const showPerf =
    PerfHud && (params.get('perf') ?? new URLSearchParams(location.search).get('perf')) === '1'
  root.render(
    <>
      <App />
      {showPerf && (
        <Suspense fallback={null}>
          <PerfHud />
        </Suspense>
      )}
    </>,
  )
}
import './book-extras.css'
import './creative.css'
