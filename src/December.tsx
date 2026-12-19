import { ArrowLeft, ArrowRight, ArrowUpRight, Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStory } from './context'
import { picks, poster, tonightIndex } from './model'
import './december.css'

export function December() {
  const { t, date, program } = useStory()
  const [today, setToday] = useState(() => tonightIndex(new Date()))
  useEffect(() => {
    let timer: number
    const refresh = () => {
      window.clearTimeout(timer)
      const now = new Date()
      setToday(tonightIndex(now))
      const midnight = new Date(now).setHours(24, 0, 0, 0)
      timer = window.setTimeout(refresh, midnight - now.getTime())
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const range = picks[0].date.slice(-2) + '–' + picks[picks.length - 1].date.slice(-2)
  return (
    <div className="stage split december">
      <div>
        <div className="label">{t(range + ' ARALIK 2026', 'DECEMBER ' + range + ', 2026')}</div>
        <h2>
          {picks.length} {t('GECE.', 'NIGHTS.')}
          <br />
          <em>
            {picks.length} {t('FİLM.', 'FILMS.')}
          </em>
        </h2>
        <p>
          {t(
            'Samet, puanlarına bakıp yılbaşına kadar her akşam için izleme listenden bir film seçtim.',
            'Samet, I used your ratings to pick a film from your watchlist for every night through New Year’s Eve.',
          )}
        </p>
        <button className="text-action" onClick={() => program(Math.max(today, 0))}>
          <Ticket size={19} />
          {today >= 0
            ? t('Bu akşamın filmini aç', 'Open tonight’s pick')
            : t('İlk bileti aç', 'Open the first ticket')}
          <ArrowUpRight size={18} />
        </button>
      </div>
      <div className="night-grid">
        {picks.map((p, i) => (
          <button
            className="night"
            key={p.id}
            aria-current={i === today ? 'date' : undefined}
            style={{ animationDelay: i * 65 + 'ms' }}
            onClick={() => program(i)}
            aria-label={date(p.date) + ' · ' + p.title}
          >
            <span className="night-art">
              <img alt="" src={poster(p)} />
              <time dateTime={p.date}>
                {p.date.slice(-2)} <small>{t('ARA', 'DEC')}</small>
              </time>
            </span>
            <span className="night-title">{p.title}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function NightTicket({ night, select }: { night: number; select: (n: number) => void }) {
  const { t, lang, date, time } = useStory()
  const pick = picks[night]
  useEffect(() => {
    function onArrow(e: KeyboardEvent) {
      if (e.metaKey || e.altKey || e.ctrlKey) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        select((night + picks.length + (e.key === 'ArrowLeft' ? -1 : 1)) % picks.length)
      }
    }
    window.addEventListener('keydown', onArrow)
    return () => window.removeEventListener('keydown', onArrow)
  }, [night, select])
  return (
    <>
      <div className="night-nav" role="group" aria-label={t('Aralık programı', 'December schedule')}>
        {picks.map((f, i) => (
          <button
            key={f.id}
            aria-pressed={night === i}
            onClick={() => select(i)}
            aria-label={date(f.date) + ' · ' + f.title}
          >
            {f.date.slice(-2)}
          </button>
        ))}
      </div>
      <article className="night-ticket" aria-live="polite">
        <img key={pick.id} src={poster(pick)} alt="" />
        <div>
          <div className="label">
            <time dateTime={pick.date}>{date(pick.date, true)}</time>
          </div>
          <h3>{pick.title}</h3>
          <div className="meta">
            {pick.director} · {pick.year} · {time(pick.minutes)}
          </div>
          <p>{pick.summary[lang]}</p>
          <div className="why">
            <strong>{t('Neden bu film?', 'Why this one?')}</strong>
            {pick.why[lang]}
          </div>
          <div className="end-links">
            <a href={pick.link} target="_blank" rel="noreferrer">
              Letterboxd <ArrowUpRight size={16} />
            </a>
            <a href={'https://www.imdb.com/title/' + pick.id + '/'} target="_blank" rel="noreferrer">
              IMDb <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </article>
      <div className="night-steps">
        <button onClick={() => select(night - 1)} disabled={night === 0}>
          <ArrowLeft size={17} />
          {t('Önceki', 'Previous')}
        </button>
        <span>
          {night + 1} / {picks.length}
        </span>
        <button onClick={() => select(night + 1)} disabled={night === picks.length - 1}>
          {t('Sonraki', 'Next')}
          <ArrowRight size={17} />
        </button>
      </div>
    </>
  )
}
