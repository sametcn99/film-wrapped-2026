import { useEffect, useState, useRef, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Globe2,
  LayoutGrid,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
  RotateCcw,
  Film as Reel,
} from 'lucide-react'
import {
  browserLanguage,
  chapters,
  films,
  last,
  pad,
  programTitle,
  translator,
  type Film,
  type Preference,
} from './model'
import { StoryContext, type Selection } from './context'
import { Chapters, Diary, FilmDetail, Modal, Quiz } from './Panels'
import { CreateOwn } from './CreateOwn'
import { NightTicket } from './December'
import { Logo } from './art'
import { Scene } from './Stories'
import { Soundtrack } from './sound'
import '@fontsource/anton'
import '@fontsource-variable/dm-sans'
import './style.css'
import './scenes.css'
import './panels.css'

const storageKey = 'rewind26.language'
function getPreference(): Preference {
  try {
    const value = localStorage.getItem(storageKey)
    if (value === 'en' || value === 'tr') return value
  } catch {
    /* Storage is optional. */
  }
  return 'auto'
}
const automatic = () =>
  browserLanguage(navigator.languages?.length ? navigator.languages : [navigator.language])
type Panel = 'chapters' | 'library' | 'quiz' | 'program' | 'create' | null

function App() {
  const [preference, setPreference] = useState<Preference>(getPreference)
  const [detected, setDetected] = useState(automatic)
  const lang = preference === 'auto' ? detected : preference
  const locale = translator(lang)
  const { t } = locale
  const [menu, setMenu] = useState(false)
  const [index, setIndex] = useState(() =>
    ['#december', '#last-ten'].includes(location.hash) ? last - 1 : 0,
  )
  const [night, setNight] = useState(0)
  // Browsing a chapter keeps its filmstrip moving until the viewer explicitly pauses.
  const [playback, setPlayback] = useState<'manual' | 'playing' | 'paused'>('manual')
  const playing = playback === 'playing'
  const [muted, setMuted] = useState(false)
  const [audible, setAudible] = useState(false)
  const [full, setFull] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)
  const [selection, setSelection] = useState<Selection>({ items: films, label: '' })
  const [film, setFilm] = useState<Film | null>(null)
  const [hidden, setHidden] = useState(document.hidden)
  const [soundError, setSoundError] = useState(false)
  const fillBar = useRef<HTMLElement>(null)
  const audio = useRef<Soundtrack | null>(null)
  const langBox = useRef<HTMLDivElement>(null)
  const start = useRef<[number, number] | null>(null)
  const active = chapters[index]
  const elapsed = useRef(0)
  const runner = useRef<HTMLDivElement>(null)
  const kind = film ? 'detail' : panel
  const obscured = hidden || !!kind || menu
  const running = playing && !obscured
  const navigate = (n: number, auto = playing) => {
    if (n < 0 || n > last) return
    elapsed.current = 0
    fillBar.current?.style.removeProperty('--progress')
    setIndex(n)
    setPlayback(auto && n !== 0 && n !== last ? 'playing' : 'manual')
    setPanel(null)
    setMenu(false)
    setFilm(null)
    runner.current?.scrollTo(0, 0)
  }
  function toggle() {
    if (!index || index === last) navigate(1, true)
    else setPlayback((state) => (state === 'playing' ? 'paused' : 'playing'))
  }
  function browse(items = films, label = '') {
    setPanel('library')
    setFilm(null)
    setSelection({ items, label })
  }
  function close() {
    setPanel(null)
    setFilm(null)
  }
  function setLanguage(p: Preference) {
    setPreference(p)
    setMenu(false)
    try {
      if (p === 'auto') localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, p)
    } catch {
      /* Private browsing. */
    }
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setFull(!!document.fullscreenElement)
    }
  }
  function attemptMusic(gesture = false) {
    if (document.hidden || audio.current?.playing) return
    try {
      const track = (audio.current ??= new Soundtrack(setAudible))
      void track
        .enable()
        .then(() => {
          if (track.playing) {
            setAudible(true)
            setSoundError(false)
          }
        })
        .catch(() => {
          if (gesture) setSoundError(true)
        })
    } catch {
      if (gesture) setSoundError(true)
    }
  }
  function toggleMusic() {
    if (!muted && audio.current?.playing) {
      setMuted(true)
      setAudible(false)
      audio.current.mute()
    } else {
      setMuted(false)
      attemptMusic(true)
    }
  }
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t('Rewind — 2026 Sinema Yılın', 'Rewind — Your 2026 in Film')
  }, [lang])
  useEffect(() => {
    const updateLang = () => setDetected(automatic())
    const handleFull = () => setFull(!!document.fullscreenElement)
    const visible = () => setHidden(document.hidden)
    const outside = (e: PointerEvent) => {
      if (!langBox.current?.contains(e.target as Node)) setMenu(false)
    }
    window.addEventListener('languagechange', updateLang)
    document.addEventListener('fullscreenchange', handleFull)
    document.addEventListener('visibilitychange', visible)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('languagechange', updateLang)
      document.removeEventListener('fullscreenchange', handleFull)
      document.removeEventListener('visibilitychange', visible)
      document.removeEventListener('pointerdown', outside)
      audio.current?.destroy()
      audio.current = null
    }
  }, [])
  useEffect(() => {
    if (muted || hidden) {
      audio.current?.mute()
      return
    }
    attemptMusic()
    const resume = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('.sound')) return
      if (e instanceof KeyboardEvent && e.key.toLowerCase() === 'm') return
      if (!audio.current?.playing) attemptMusic(true)
    }
    // Chrome can defer an initial AudioContext.resume(). Retry synchronously
    // inside the first user activation, including touch gestures on mobile.
    const events = ['click', 'keydown', 'touchend', 'pointerup']
    events.forEach((event) => document.addEventListener(event, resume, true))
    return () => events.forEach((event) => document.removeEventListener(event, resume, true))
  }, [hidden, muted])
  useEffect(() => {
    if (!running || active[2] === 0) return
    const ms = active[2] * 1000
    let then = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      elapsed.current += now - then
      then = now
      if (elapsed.current >= ms) navigate(index + 1, true)
      else fillBar.current?.style.setProperty('--progress', (elapsed.current / ms) * 100 + '%')
    }, 50)
    return () => window.clearInterval(timer)
  }, [running, index])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (kind || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') setMenu(false)
      if (menu) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        navigate(index + 1)
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        navigate(index - 1)
      }
      if (
        e.key === ' ' &&
        (!(e.target instanceof HTMLButtonElement) || e.target.matches('.play, .start button, .prev, .next'))
      ) {
        e.preventDefault()
        toggle()
      }
      if (e.key.toLowerCase() === 'm') toggleMusic()
      if (e.key.toLowerCase() === 'f' && document.fullscreenEnabled) void fullscreen()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [index, playing, kind, menu, muted])
  const panelTitles = {
    chapters: t('Bölümler', 'Chapters'),
    library: t('Film günlüğü', 'Film diary'),
    quiz: t('Mini test', 'Film quiz'),
    program: t(...programTitle),
    create: t('Kendi özetini yap', 'Create your own'),
    detail: t('Film ayrıntıları', 'Film details'),
  }
  const chapterName = t(active[0], active[1])
  const sound = audible ? t('Müziği kapat', 'Mute music') : t('Müziği aç', 'Play music')
  const screen = full ? t('Tam ekrandan çık', 'Exit fullscreen') : t('Tam ekran', 'Fullscreen')
  const toggleLabel =
    index === last ? t('Tekrar oynat', 'Replay') : playing ? t('Duraklat', 'Pause') : t('Oynat', 'Play')
  return (
    <StoryContext.Provider
      value={{
        ...locale,
        browse,
        detail: setFilm,
        play: () => navigate(1, true),
        pause: () => setPlayback('paused'),
        replay: () => navigate(1, true),
        program: (n) => {
          setNight(n)
          setPanel('program')
        },
        quiz: () => setPanel('quiz'),
      }}
    >
      <div
        className={'app ' + (index === 0 ? 'opening' : 'showing')}
        data-running={running}
        data-film-paused={obscured || playback === 'paused'}
        style={{ '--accent': active[3] } as CSSProperties}
      >
        <div className="lights" key={index + 'light'} />
        <div className="dust" aria-hidden="true" />
        <header>
          <button aria-label={t('Başa dön', 'Go to start')} onClick={() => navigate(0)}>
            <Logo />
          </button>
          <nav aria-label={t('Ayarlar', 'Controls')}>
            <div className="language" ref={langBox}>
              <button
                className="lang-choose"
                aria-label={t('Dil', 'Language')}
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                <Globe2 size={17} />
                {lang.toUpperCase()}
                <ChevronDown size={14} />
              </button>
              {menu && (
                <div className="lang-panel">
                  {(['auto', 'tr', 'en'] as const).map((p) => (
                    <button key={p} onClick={() => setLanguage(p)} aria-pressed={p === preference}>
                      {p === 'auto'
                        ? t('Otomatik', 'Automatic') + ' · ' + detected.toUpperCase()
                        : p === 'en'
                          ? 'English'
                          : 'Türkçe'}
                      {p === preference && <Check size={17} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              className="icon-button sound"
              title={sound + ' (M)'}
              aria-label={sound}
              aria-pressed={audible}
              onClick={toggleMusic}
            >
              {audible ? <Volume2 /> : <VolumeX />}
            </button>
            {document.fullscreenEnabled && (
              <button
                className="icon-button fs"
                title={screen + ' (F)'}
                aria-label={screen}
                onClick={fullscreen}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
            <span className="divide" />
            <button
              className="chapter-btn"
              onClick={() => setPanel('chapters')}
              aria-label={t('Bölümler', 'Chapters')}
            >
              <LayoutGrid size={17} />
              <span>{t('Bölümler', 'Chapters')}</span>
            </button>
          </nav>
        </header>
        {soundError && (
          <button className="toast" onClick={() => setSoundError(false)}>
            {t('Ses açılamadı', 'Audio unavailable')} ×
          </button>
        )}
        <main
          ref={runner}
          onTouchStart={(e) => {
            const f = e.touches[0]
            start.current = e.touches.length === 1 ? [f.clientX, f.clientY] : null
          }}
          onTouchEnd={(e) => {
            if (!start.current) return
            const [x, y] = start.current
            start.current = null
            const f = e.changedTouches[0],
              dx = x - f.clientX
            if (Math.abs(dx) > 55 && Math.abs(dx) > 1.8 * Math.abs(y - f.clientY))
              navigate(index + Math.sign(dx))
          }}
        >
          <Scene index={index} />
        </main>
        <footer>
          <div className="counter" aria-live="polite" aria-atomic="true">
            <span>{pad(index + 1)}</span>
            <i>/</i>
            {pad(chapters.length)} <span className="sr">{chapterName}</span>
          </div>
          <div className="timeline">
            {chapters.map(([tr, en], i) => (
              <button
                aria-label={pad(i + 1) + ' · ' + t(tr, en)}
                title={t(tr, en)}
                key={i}
                aria-current={i === index ? 'step' : undefined}
                className={i < index ? 'done' : i === index ? 'active' : ''}
                onClick={() => navigate(i)}
              >
                <i>
                  <b
                    ref={i === index ? fillBar : undefined}
                    style={{
                      width: i === index && active[2] ? 'var(--progress,0%)' : i <= index ? '100%' : '0%',
                    }}
                  />
                </i>
              </button>
            ))}
          </div>
          <div className="player">
            <button
              className="prev"
              aria-label={t('Önceki', 'Previous')}
              disabled={!index}
              onClick={() => navigate(index - 1)}
            >
              <ArrowLeft />
            </button>
            {index > 0 && (
              <button className="play" title={toggleLabel} aria-label={toggleLabel} onClick={toggle}>
                {index === last ? (
                  <RotateCcw />
                ) : playing ? (
                  <Pause fill="currentColor" />
                ) : (
                  <Play fill="currentColor" />
                )}
              </button>
            )}
            <button
              className="next"
              aria-label={index === last ? t('Film günlüğü', 'Film diary') : t('Sonraki', 'Next')}
              onClick={() => (index === last ? browse() : navigate(index + 1))}
            >
              {index === last ? <Reel /> : <ArrowRight />}
            </button>
          </div>
          <div className="footer-links">
            <a href="https://letterboxd.com/sametc001/" target="_blank" rel="noopener noreferrer">
              Letterboxd
            </a>
            <a href="https://sametcc.me/" target="_blank" rel="noopener noreferrer">
              sametcc.me
            </a>
            <a
              href="https://github.com/sametcn99/film-wrapped-2026"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('GitHub deposu', 'GitHub repository')}
            >
              GitHub
            </a>
            <button type="button" aria-haspopup="dialog" onClick={() => setPanel('create')}>
              {panelTitles.create}
            </button>
          </div>
        </footer>
        {kind && (
          <Modal
            kind={kind}
            title={panelTitles[kind]}
            close={close}
            back={film && panel === 'library' ? () => setFilm(null) : undefined}
          >
            {panel === 'chapters' && <Chapters choose={(n) => navigate(n, false)} active={index} />}
            {panel === 'library' && (
              <Diary key={selection.label} hidden={!!film} selection={selection} reset={() => browse()} />
            )}
            {film && <FilmDetail f={film} />}
            {panel === 'program' && <NightTicket night={night} select={setNight} />}
            {panel === 'quiz' && <Quiz />}
            {panel === 'create' && <CreateOwn />}
          </Modal>
        )}
      </div>
    </StoryContext.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
