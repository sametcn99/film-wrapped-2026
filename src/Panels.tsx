import { useRef, useEffect, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Heart,
  RotateCcw,
  Search,
  Star,
  X,
} from 'lucide-react'
import { films, chapters, poster, searchTerm, genres, countries, pad, type Film } from './model'
import { useStory, type Selection } from './context'

export function Modal({
  children,
  close,
  title,
  back,
  kind,
}: {
  children: ReactNode
  close: () => void
  title: string
  back?: () => void
  kind: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { t } = useStory()
  useEffect(() => {
    const popup = dialog.current!
    popup.showModal()
    return () => popup.close()
  }, [])
  useEffect(() => {
    const body = dialog.current!.querySelector('.modal-body')!
    body.scrollTop = 0
    if (kind !== 'library') dialog.current?.focus()
  }, [kind])
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={'panel ' + kind}
      onCancel={(e) => {
        e.preventDefault()
        ;(back ?? close)()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="panel-inner">
        <div className="panel-header">
          {back && (
            <button aria-label={t('Geri', 'Back')} onClick={back}>
              <ArrowLeft />
            </button>
          )}
          <h2>{title}</h2>
          <button autoFocus aria-label={t('Kapat', 'Close')} onClick={close}>
            <X />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  )
}

export function Chapters({ active, choose }: { active: number; choose: (i: number) => void }) {
  const { t, browse, quiz } = useStory()
  return (
    <>
      <div className="shortcuts">
        <button onClick={() => browse()}>
          <BookOpen size={17} />
          {t('Film günlüğü', 'Film diary')} · {films.length}
        </button>
        <button onClick={quiz}>
          {t('Mini test', 'Film quiz')}
          <ArrowUpRight size={17} />
        </button>
      </div>
      <div className="chapter-grid">
        {chapters.map(([tr, en, , color, img], i) => (
          <button aria-current={active === i ? 'step' : undefined} onClick={() => choose(i)} key={tr}>
            <img className="thumb" src={poster(typeof img === 'number' ? films[img] : img)} alt="" />
            <div>
              <span style={{ color }}>{pad(i + 1)}</span>
              {t(tr, en)}
            </div>
          </button>
        ))}
      </div>
    </>
  )
}

export function Diary({
  selection,
  reset,
  hidden,
}: {
  selection: Selection
  reset: () => void
  hidden: boolean
}) {
  const { t, lang, date, genre, country, num, detail } = useStory()
  const [q, setQ] = useState('')
  const [gen, setGen] = useState('')
  const [co, setCo] = useState('')
  const [sort, setSort] = useState('recent')
  const [filter, setFilter] = useState('')
  const clear = () => {
    setQ('')
    setCo('')
    setGen('')
    setFilter('')
    setSort('recent')
    reset()
  }
  const found = selection.items
    .filter(
      (f) =>
        (!gen || f.genres.includes(gen)) &&
        (!co || f.countries.includes(co)) &&
        (!filter ||
          (filter === 'heart' ? f.liked : filter === 'five' ? f.rating === 5 : f.rating === null)) &&
        searchTerm([f.title, f.year, ...f.directors, ...f.cast].join(' ')).includes(searchTerm(q)),
    )
    .sort((a, b) =>
      sort === 'az'
        ? a.title.localeCompare(b.title, lang)
        : sort === 'score'
          ? (b.rating || 0) - (a.rating || 0)
          : sort === 'old'
            ? a.date.localeCompare(b.date)
            : b.date.localeCompare(a.date),
    )
  const changed = !!(q || gen || co || filter || selection.label || sort !== 'recent')
  return (
    <div hidden={hidden}>
      <div className="searchbox">
        <Search size={19} />
        <input
          type="search"
          value={q}
          aria-label={t('Günlükte ara', 'Search diary')}
          placeholder={t('Film, yıl, yönetmen veya oyuncu ara', 'Find a title, year, director or actor')}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="filters">
        <select aria-label={t('Tür', 'Genre')} value={gen} onChange={(e) => setGen(e.target.value)}>
          <option value="">{t('Tüm türler', 'All genres')}</option>
          {genres.map(([g]) => (
            <option key={g} value={g}>
              {genre(g)}
            </option>
          ))}
        </select>
        <select aria-label={t('Ülke', 'Country')} value={co} onChange={(e) => setCo(e.target.value)}>
          <option value="">{t('Tüm ülkeler', 'All countries')}</option>
          {countries.map(([c]) => (
            <option key={c} value={c}>
              {country(c)}
            </option>
          ))}
        </select>
        <select
          aria-label={t('Seçki', 'Selection')}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">{t('Tüm puanlar', 'All ratings')}</option>
          <option value="heart">{t('Beğenilenler', 'Liked')}</option>
          <option value="five">{t('Beş yıldız', 'Five stars')}</option>
          <option value="none">{t('Puansız', 'Unrated')}</option>
        </select>
        <select aria-label={t('Sıralama', 'Sort')} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="recent">{t('Son izlenen', 'Last watched')}</option>
          <option value="old">{t('İlk izlenen', 'First watched')}</option>
          <option value="az">A → Z</option>
          <option value="score">{t('Yüksek puan', 'Top rated')}</option>
        </select>
      </div>
      <div className="results">
        <span aria-live="polite">
          {selection.label && selection.label + ' · '}
          {found.length} {t('yapım', found.length === 1 ? 'title' : 'titles')}
        </span>
        {changed && (
          <button onClick={clear}>
            {t('Tümünü göster', 'Show all')} <X size={15} />
          </button>
        )}
      </div>
      {!found.length && <p>{t('Bu filtrelerle eşleşen yapım yok.', 'No titles match these filters.')}</p>}
      <div className="library-grid">
        {found.map((f) => (
          <button key={f.id} onClick={() => detail(f)}>
            <img loading="lazy" src={poster(f)} alt="" />
            <strong>{f.title}</strong>
            <small>
              {date(f.date)} <span>{f.rating ? num(f.rating) + ' ★' : '—'}</span>
            </small>
          </button>
        ))}
      </div>
      <details>
        <summary>{t('Veriler hakkında', 'About this diary')}</summary>
        <p>
          {t(
            '18 Aralık 2026 tarihli Letterboxd dışa aktarımındaki izleme günleri ve o gün verilen puanlar kullanıldı. Süreler 89 eşleşen kaydın katalog sürelerinin toplamı. Kısalar, mini diziler ve stand-up gösterileri dahil. Beğeniler ve favoriler aktarım tarihine ait.',
            'Based on viewing dates and diary ratings from the December 18, 2026 Letterboxd export. Runtime totals include the listed lengths of 89 matched entries, including shorts, miniseries and stand-up. Likes and favorites reflect the export date.',
          )}
        </p>
        <p>
          {t(
            '21 Ocak tarihli Saving İlker Canikligil (2025) kaydının film kimliği eksik olduğu için bu kayıt istatistiklerin dışında kaldı.',
            'One separate entry for Saving İlker Canikligil (2025) on January 21 lacks a film identifier and is excluded from the statistics.',
          )}
        </p>
        <p>
          {t('Afişler ve film bilgileri', 'Posters and film data')} ·{' '}
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
            TMDB
          </a>{' '}
          ·{' '}
          <a href="https://www.imdb.com/" target="_blank" rel="noreferrer">
            IMDb
          </a>{' '}
          · MetaHub · Letterboxd
        </p>
      </details>
    </div>
  )
}

export function FilmDetail({ f }: { f: Film }) {
  const { t, lang, num, genre, country, date, time, browse } = useStory()
  return (
    <div className="film-detail">
      <img src={poster(f)} alt="" />
      <div>
        <div className="meta">
          {f.year} · {time(f.minutes)} · {f.genres.map(genre).join(', ')}
        </div>
        <h3>{f.title}</h3>
        <div className="score">
          <Star size={19} fill="currentColor" />
          {f.rating ? num(f.rating) + ' / 5' : t('Puansız', 'Unrated')}{' '}
          {f.liked && <Heart size={16} fill="currentColor" />}
          <span>
            {date(f.date, true)}
            {f.rewatch ? ' · ' + t('Tekrar', 'Rewatch') : ''}
          </span>
        </div>
        <p>{f.summary[lang]}</p>
        <dl>
          {(['directors', 'cast', 'countries'] as const).map((key, i) => (
            <div key={key}>
              <dt>{[t('Yönetmen', 'Director'), t('Oyuncular', 'Cast'), t('Yapım', 'Countries')][i]}</dt>
              <dd>
                {f[key].map((s) => (
                  <button
                    key={s}
                    onClick={() =>
                      browse(
                        films.filter((a) => a[key].includes(s)),
                        key === 'countries' ? country(s) : s,
                      )
                    }
                  >
                    {key === 'countries' ? country(s) : s}
                  </button>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <div className="end-links">
          <a href={f.link} target="_blank" rel="noreferrer">
            Letterboxd <ArrowUpRight size={16} />
          </a>
          <a href={'https://www.imdb.com/title/' + f.id + '/'} target="_blank" rel="noreferrer">
            IMDb <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </div>
  )
}

export function Quiz() {
  const { t } = useStory()
  const [answers, setAnswers] = useState<number[]>([])
  const [step, setStep] = useState(0)
  const questions = [
    { q: t('Hangisine beş yıldız verdin?', 'Which one got five stars?'), ids: [25, 48, 80], answer: 48 },
    { q: t('Hangisini ilk önce izledin?', 'Which did you watch first?'), ids: [7, 28, 63], answer: 7 },
    { q: t('Hangisini tekrar izledin?', 'Which one did you rewatch?'), ids: [75, 84, 17], answer: 17 },
  ]
  const current = questions[step]
  const ready = answers[step] !== undefined
  return (
    <div className="quiz-view">
      <small>
        {step + 1} / {questions.length}
      </small>
      <h3>{current.q}</h3>
      <div className="answers">
        {current.ids.map((i) => (
          <button
            key={i}
            disabled={ready}
            onClick={() => setAnswers([...answers, i])}
            className={ready ? (current.answer === i ? 'correct' : answers[step] === i ? 'wrong' : '') : ''}
          >
            <img src={poster(films[i])} alt="" />
            {films[i].title}
            {ready && current.answer === i && <Check />}
          </button>
        ))}
      </div>
      <div className="quiz-bottom" aria-live="polite">
        {ready && (
          <>
            {step === 2 ? (
              <>
                <strong>
                  {t('Sonuç', 'Score')} · {questions.filter((q, i) => answers[i] === q.answer).length} / 3
                </strong>
                <button
                  onClick={() => {
                    setStep(0)
                    setAnswers([])
                  }}
                >
                  {t('Yeniden dene', 'Try again')} <RotateCcw size={16} />
                </button>
              </>
            ) : (
              <>
                <strong>
                  {answers[step] === current.answer
                    ? t('Doğru!', 'Correct!')
                    : t('Doğru yanıt', 'Answer') + ' · ' + films[current.answer].title}
                </strong>
                <button onClick={() => setStep(step + 1)}>
                  {t('Sonraki', 'Next')} <ArrowRight size={17} />
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
