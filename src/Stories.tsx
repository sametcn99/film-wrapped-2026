import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  Download,
  Film as FilmIcon,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react'
import {
  films,
  weekdays,
  monthlyPeak,
  minutes,
  days,
  genres,
  countries,
  oldest,
  actors,
  directors,
  ratingGroups,
  decades,
  mean,
  five,
  rewatch,
  liked,
  trilogy,
  totalMinutes,
  longest,
  shortest,
  duration,
  monthGroups,
  poster,
  rated,
  type Film,
} from './model'
import { useStory } from './context'
import { Collage, FilmStrip, Poster, Spark, Year } from './art'
import { downloadCard } from './card'

import { December } from './December'
import World from './World'

function Label({ children }: { children: ReactNode }) {
  return <div className="label">{children}</div>
}
function Browse({ items = films, children, label }: { items?: Film[]; children: ReactNode; label?: string }) {
  const { browse } = useStory()
  return (
    <button className="text-action" onClick={() => browse(items, label)}>
      {children}
      <ArrowUpRight size={18} />
    </button>
  )
}
function Cover() {
  const { t, play } = useStory()
  return (
    <div className="stage cover">
      <div className="intro">
        <div className="overline">
          <i className="dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </i>
          @sametc001 <b /> {t('SİNEMA YILIN', 'YOUR YEAR IN FILM')}
        </div>
        <h1 lang="en">
          <span>
            FILM <Year />
          </span>
          <span>WRAPPED</span>
        </h1>
        <p>
          {t('Samet, bu yıl perde senin için ', 'Samet, the curtain rose for you ')}
          <strong>{t('89 kez', '89 times')}</strong>
          {t(' açıldı.', ' this year.')}
        </p>
        <div className="start">
          <button className="primary" onClick={play}>
            <Play size={20} fill="currentColor" />
            {t('Özeti başlat', 'Play Wrapped')}
          </button>
          <span className="run-time">
            {t(
              Math.floor(duration / 60) + ' dk ' + (duration % 60) + ' sn',
              Math.floor(duration / 60) + ' min ' + (duration % 60) + ' sec',
            )}
          </span>
        </div>
      </div>
      <Collage />
    </div>
  )
}

function Counter({ value }: { value: number }) {
  const span = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    let frame = 0
    const update = (now: number) => {
      const progress = Math.max(0, Math.min((now - start) / 1350, 1))
      if (span.current) span.current.textContent = String(Math.floor(value * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return (
    <span aria-label={String(value)}>
      <span ref={span} aria-hidden="true">
        {value}
      </span>
    </span>
  )
}

function Count() {
  const { t } = useStory()
  return (
    <div className="stage split count">
      <div>
        <Label>{t('GÜNLÜĞÜNDE', 'IN YOUR DIARY')}</Label>
        <h2>
          <span className="huge">
            <Counter value={films.length} />
          </span>{' '}
          {t('YAPIM', 'TITLES')}
        </h2>
        <p>
          {t(
            'Yılın ' +
              days.length +
              ' farklı gününde film izledin. İlk günün 11 Ocak’tı. Luis Buñuel’le açılışı iki filmle yaptın.',
            'You watched on ' +
              days.length +
              ' different days. You opened on January 11 with a Luis Buñuel double feature.',
          )}
        </p>
        <Browse>{t('Tüm günlüğü aç', 'Open the full diary')}</Browse>
      </div>
      <div className="wall">
        {[11, 82, 63, 75, 37, 31, 20, 1, 28, 44, 48, 23, 68, 52, 70, 64, 29, 45, 40, 60].map((i) => (
          <Poster key={i} f={films[i]} />
        ))}
      </div>
    </div>
  )
}

function ScreenTime() {
  const { t, num, detail } = useStory()
  return (
    <div className="stage split screen-time">
      <div>
        <Label>{t('TOPLAM SÜRE', 'TOTAL RUNTIME')}</Label>
        <h2>
          <Counter value={Math.floor(minutes / 60)} /> <em>{t('SAAT', 'HOURS')}</em>
          <br />
          <Counter value={minutes % 60} /> <em>{t('DAKİKA', 'MINUTES')}</em>
        </h2>
        <p>
          {t(
            'Kısalar ve mini dizilerle birlikte ' +
              num(minutes) +
              ' dakika. Ara vermeden izleseydin, bir haftayı aşardın.',
            'With shorts and miniseries, that’s ' +
              num(minutes) +
              ' minutes. Played back to back, they’d last over a week.',
          )}
        </p>
      </div>
      <div className="time-reel">
        <div className="ring" aria-hidden="true">
          <div>
            7<small>{t('GÜN', 'DAYS')}</small>
          </div>
        </div>
        {[shortest, longest].map((f, i) => (
          <button onClick={() => detail(f)} key={f.id} className="record">
            <img alt="" src={poster(f)} />
            <span>
              <small>
                {i ? t('EN UZUN', 'LONGEST') : t('EN KISA', 'SHORTEST')} · {f.minutes} {t('DK', 'MIN')}
              </small>
              {f.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Chart({
  values,
  labels,
  highlight,
  caption,
  title,
}: {
  values: Film[][]
  labels: string[]
  highlight: number
  caption: string
  title?: (i: number) => string
}) {
  const { browse } = useStory()
  const max = Math.max(...values.map((a) => a.length))
  return (
    <div className="chart-wrap">
      <div className="chart">
        {values.map((group, i) => (
          <button
            key={labels[i]}
            className={i === highlight ? 'peak' : ''}
            disabled={!group.length}
            aria-label={(title?.(i) || labels[i]) + ' · ' + group.length}
            onClick={() => browse(group, title?.(i) || labels[i])}
          >
            <div
              className="column"
              style={{ height: (group.length / max) * 82 + '%', animationDelay: 40 * i + 'ms' }}
            >
              <span>{group.length}</span>
            </div>
            <span>{labels[i]}</span>
          </button>
        ))}
      </div>
      <small>{caption}</small>
    </div>
  )
}

function Calendar() {
  const { t, month, lang, pause } = useStory()
  const [weekly, setWeekly] = useState(false)
  const weekday = (i: number, short = false) =>
    new Date(2026, 0, i + 5).toLocaleString(lang, { weekday: short ? 'short' : 'long' })
  const swap = () => {
    pause()
    setWeekly(!weekly)
  }
  return (
    <div className="stage split">
      {weekly ? (
        <div>
          <Label>{t('EN YOĞUN GÜNÜN', 'YOUR BUSIEST WEEKDAY')}</Label>
          <h2>
            <em>{t('PAZAR', 'SUNDAY')}</em>
            <br />
            {t('17 YAPIM', '17 TITLES')}
          </h2>
          <p>
            {t(
              'Pazar günleri 17 yapım izledin. Salı sadece bir film farkla ikinci. Hafta sonlarına toplam 27 yapım sığdırdın.',
              'Sunday took first place with 17 titles. Tuesday was just one behind. Your weekends added up to 27 titles.',
            )}
          </p>
          <button className="text-action" onClick={swap}>
            {t('Aylara dön', 'Back to months')} <RotateCcw size={16} />
          </button>
        </div>
      ) : (
        <div>
          <Label>{t('EN YOĞUN AYIN', 'YOUR BUSIEST MONTH')}</Label>
          <h2>
            <em>{t('OCAK', 'JANUARY')}</em>
            <br />
            {t('16 YAPIM', '16 TITLES')}
          </h2>
          <p>
            {t(
              '20–23 Ocak arasında dört günde sekiz yapım izledin. O haftanın iki beş yıldızı Adolescence ve Bring Her Back oldu.',
              'Eight titles in four days, January 20–23. Two got a perfect five that week, Adolescence and Bring Her Back.',
            )}
          </p>
          <button className="text-action" onClick={swap}>
            {t('Haftanın günlerine bak', 'See your week')} <ArrowUpRight size={18} />
          </button>
        </div>
      )}
      {weekly ? (
        <Chart
          values={weekdays}
          labels={weekdays.map((_, i) => weekday(i, true))}
          highlight={6}
          title={weekday}
          caption={t('Günlüğü görmek için bir gün seç.', 'Select a weekday to see your films.')}
        />
      ) : (
        <Chart
          values={monthGroups}
          labels={monthGroups.map((_, i) => month(i, true))}
          highlight={monthlyPeak}
          title={month}
          caption={t('Günlüğü görmek için bir ay seç.', 'Select a month to explore your diary.')}
        />
      )}
    </div>
  )
}

function Marathon() {
  const { t, num, time } = useStory()
  return (
    <div className="stage split marathon">
      <div>
        <Label>{t('24 NİSAN 2026', 'APRIL 24, 2026')}</Label>
        <h2>
          {t('TEK GÜN.', 'ONE DAY.')}
          <br />
          <em>{t('ÜÇ FİLM.', 'THREE FILMS.')}</em>
        </h2>
        <p>
          {t(
            'Spider-Man üçlemesiyle ' +
              time(totalMinutes(trilogy)) +
              ' süren bir maraton. Her devam filmine yarım yıldız daha verdin.',
            'A ' +
              time(totalMinutes(trilogy)) +
              ' Spider-Man marathon. You gave each sequel another half star.',
          )}
        </p>
        <Browse items={trilogy} label="Spider-Man">
          {t('Üçlemeyi gör', 'See the trilogy')}
        </Browse>
      </div>
      <div className="trio">
        {trilogy.map((f, i) => (
          <div
            key={f.id}
            style={{ transform: 'translateY(' + (1 - i) * 12 + '%) rotate(' + (i - 1) * 7 + 'deg)' }}
          >
            <Poster f={f} />
            <b>
              <Star size={20} fill="currentColor" />
              {num(f.rating!)}
            </b>
          </div>
        ))}
      </div>
    </div>
  )
}

function Genre() {
  const { t, lang, browse, genre, pause } = useStory()
  const [[lead], [second, entries]] = genres
  const favorites = new Intl.ListFormat(lang).format(
    entries.filter((film) => film.rating === 5).map((film) => film.title),
  )
  const [more, setMore] = useState(false)
  return (
    <div className="stage split genre">
      <div>
        <Label>{t('TÜR DAĞILIMI', 'GENRE MIX')}</Label>
        <h2>
          {t('BAŞROLDE', 'STARRING')}
          <br />
          <em>{genre(lead).toLocaleUpperCase(lang)}</em>
        </h2>
        <p>
          {t(
            `${genre(second)} ${entries.length} yapımla ikinci sırada. Bu kategoride ${favorites} senden tam puan aldı.`,
            `${genre(second)} came second with ${entries.length} titles. Your five-star picks in this category were ${favorites}.`,
          )}
        </p>
        <button
          className="text-action"
          onClick={() => {
            pause()
            setMore(!more)
          }}
        >
          {more
            ? t('İlk beş', 'Top five')
            : t(`${genres.length} türü de gör`, `See all ${genres.length} genres`)}
          <ArrowUpRight size={18} />
        </button>
      </div>
      <div className={more ? 'pills' : 'genre-bars'}>
        {genres.slice(0, more ? undefined : 5).map(([g, items]) => (
          <button key={g} onClick={() => browse(items, genre(g))}>
            <span>{genre(g)}</span> <b>{items.length}</b>
            {!more && <i style={{ width: (items.length / genres[0][1].length) * 100 + '%' }} />}
          </button>
        ))}
      </div>
    </div>
  )
}
function Geography() {
  const { t, country, browse } = useStory()
  return (
    <div className="stage split geo">
      <div>
        <Label>{t('YAPIM ÜLKELERİ', 'PRODUCTION COUNTRIES')}</Label>
        <h2>
          <em>
            <Counter value={countries.length} />
          </em>{' '}
          {t('ÜLKE', 'COUNTRIES')}
        </h2>
        <p>
          {t(
            'Türkiye’nin yapımında yer aldığı 12 film izledin. Ortak yapımlar, katkısı olan her ülkeye birer kez sayıldı.',
            'Turkey was behind 12 of your films. Each co-production counts once for every country involved.',
          )}
        </p>
        <div className="pills">
          {countries.slice(0, 5).map(([c, items]) => (
            <button key={c} onClick={() => browse(items, country(c))}>
              {country(c)} <b>{items.length}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="atlas">
        <World />
        <Browse>{t('Ülkeye göre keşfet', 'Explore by country')}</Browse>
      </div>
    </div>
  )
}

function Years() {
  const { t, browse } = useStory()
  const latest = films.filter((f) => f.year === 2026)
  return (
    <div className="stage split years">
      <div>
        <Label>{t('ZAMAN YOLCULUĞU', 'TIME TRAVEL')}</Label>
        <h2>
          {oldest.year} <em>— {2026}</em>
        </h2>
        <p>
          {t(
            'Yıla 1929 tarihli bir kısa filmle başladın. İzlediğin dokuz yapım ise 2026’da çıktı. Aralarında tam 97 yıl var.',
            'Your opening double bill included a short from 1929. Nine titles came out in 2026. That’s a 97-year span.',
          )}
        </p>
        <div className="pills decades">
          {decades.map(([y, items]) => (
            <button key={y} onClick={() => browse(items, y + '–' + (Number(y) + 9))}>
              {y}–{Number(y) + 9} <b>{items.length}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="pair">
        <Poster f={oldest} />
        <Poster f={latest.find((f) => f.title === 'Yellow Letters')!} />
        <Spark />
      </div>
    </div>
  )
}

function People({ cast = false }: { cast?: boolean }) {
  const { t, browse } = useStory()
  const ranking = (cast ? actors : directors).filter(([, group]) => group.length >= 2)
  const [name, items] = ranking[0]
  return (
    <div className="stage split people">
      <div>
        <Label>
          {cast
            ? t('EN ÇOK İZLEDİĞİN OYUNCU', 'MOST SEEN ON SCREEN')
            : t('EN ÇOK İZLEDİĞİN YÖNETMEN', 'MOST WATCHED DIRECTOR')}
        </Label>
        <h2>
          {name.split(' ')[0]}
          <br />
          <em>{name.split(' ')[1]}</em>
        </h2>
        <p>
          {cast
            ? t(
                'İlk üç oyuncu arasında Tom Holland’a beş kez rastladın. Dördünde Peter Parker’dı, beşincisinde The Odyssey’nin kadrosundaydı.',
                'Tom Holland appeared five times among the first three billed performers. Four as Peter Parker and once in The Odyssey.',
              )
            : t(
                'Altı filmle Woody Allen listenin başında. Üçünü 13 ve 14 Haziran’da, tek bir hafta sonuna sığdırdın.',
                'Six films put Woody Allen in first place. You watched three of them over one weekend, June 13 and 14.',
              )}
        </p>
        <Browse items={items} label={name}>
          {t(items.length + ' filmi gör', 'See all ' + items.length + ' films')}
        </Browse>
      </div>
      <div className="credits">
        <div className="lineup">
          {items.map((f) => (
            <Poster key={f.id} f={f} />
          ))}
        </div>
        <div className="pills">
          {ranking.map(([a, group]) => (
            <button key={a} onClick={() => browse(group, a)}>
              {a} <b>{group.length}</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Ratings() {
  const { t, num } = useStory()
  return (
    <div className="stage split">
      <div>
        <Label>{t('ORTALAMA PUANIN', 'YOUR AVERAGE RATING')}</Label>
        <h2>
          <em>{num(mean)}</em> / 5
        </h2>
        <p>
          {t(
            rated.length +
              ' puan verdin. En sık 3 yıldız kullandın. Puanlamadığın iki kısa film, Geometry ve Un Chien Andalou, ortalamaya dahil değil.',
            'You gave ' +
              rated.length +
              ' ratings. Your most common score was 3 stars. Two unrated shorts, Geometry and Un Chien Andalou, sit outside the average.',
          )}
        </p>
        <Browse items={liked} label={t('Beğendiklerin', 'Your likes')}>
          <Heart size={17} fill="currentColor" />
          {t('Beğendiğin ' + liked.length + ' yapım', liked.length + ' titles you liked')}
        </Browse>
      </div>
      <Chart
        values={ratingGroups}
        labels={ratingGroups.map((_, i) => num((i + 1) / 2))}
        title={(i) => num((i + 1) / 2) + ' ★'}
        highlight={5}
        caption={t(
          'Aynı puanı verdiğin filmleri görmek için bir sütun seç.',
          'Select a bar to see every film with that score.',
        )}
      />
    </div>
  )
}

function Stars() {
  const { t } = useStory()
  return (
    <div className="stage split stars">
      <div>
        <Label>{t('TAM PUAN', 'PERFECT SCORES')}</Label>
        <div className="star-row">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star fill="currentColor" key={n} />
          ))}
        </div>
        <h2>
          {t('10 KEZ', 'TEN TIMES')}
          <br />
          <em>{t('BEŞ YILDIZ', 'FIVE STARS')}</em>
        </h2>
        <p>
          {t(
            'Ocak’ta Adolescence ile başladı, aralıkta Léon Morin, Priest ile kapandı. İşte tam puan verdiğin on yapım.',
            'From Adolescence in January to Léon Morin, Priest in December. Meet the ten titles that earned every star.',
          )}
        </p>
        <Browse items={five} label="★★★★★">
          {t('Seçkiyi incele', 'Explore the selection')}
        </Browse>
      </div>
      <div className="star-grid">
        {five.map((f) => (
          <Poster key={f.id} f={f} />
        ))}
      </div>
    </div>
  )
}

function Spotlight({ favorite = false }: { favorite?: boolean }) {
  const { t, date, num, detail } = useStory()
  const f = favorite ? films[68] : rewatch
  return (
    <div className="stage split spotlight">
      <div key={f.id}>
        <Label>
          {favorite ? t('PROFİL FAVORİN', 'A PROFILE FAVORITE') : t('YILIN TEK TEKRARI', 'YOUR ONLY REWATCH')}
        </Label>
        <h2>
          {favorite ? (
            <>
              AMERICAN
              <br />
              <em>SPLENDOR</em>
            </>
          ) : (
            <>
              ME AND YOU
              <br />& EVERYONE
              <br />
              <em>WE KNOW</em>
            </>
          )}
        </h2>
        <div className="tag">
          {date(f.date)} <span>/</span> {f.directors.join(' & ')} <span>/</span> {num(f.rating!)} ★
        </div>
        <p>
          {favorite
            ? t(
                '2026 günlüğünden profilindeki dört favorinin arasına giren tek film. Harvey Pekar’ın hikâyesine dört yıldız ve bir kalp verdin.',
                'The only film in your 2026 diary among your four profile favorites. Four stars and a heart for Harvey Pekar’s story.',
              )
            : t(
                'Tekrar izlediğini işaretlediğin tek filme hem bir kalp hem beş yıldız verdin.',
                'The one film you marked as a rewatch earned a heart and five stars.',
              )}
        </p>
        <button className="text-action" onClick={() => detail(f)}>
          {t('Filmi aç', 'View film')}
          <ArrowUpRight size={18} />
        </button>
      </div>
      <div className="single">
        <FilmStrip ids={[63, 82, 57, 1, 2, 84, 64]} className="solo-strip" />
        <Poster key={f.id} f={f} />
        <div className="tape" />
        <Heart fill="currentColor" className="heart" />
      </div>
    </div>
  )
}

function Finale() {
  const { t, lang, num, replay, quiz } = useStory()
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  async function save() {
    setFailed(false)
    setSaving(true)
    try {
      await downloadCard(lang)
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="stage split finale">
      <div>
        <Label>{t('SON JENERİK', 'END CREDITS')}</Label>
        <h2>
          {t('PERDE', 'THAT’S')}
          <br />
          <em>{t('KAPANDI.', 'A WRAP.')}</em>
        </h2>
        <p>
          {t(
            '89 yapımın tek karede. Yılın özetini sakla ya da üç soruluk bir hafıza testine geç.',
            '89 titles in one frame. Keep your year on a poster or take a three-question memory test.',
          )}
        </p>
        <button className="primary" onClick={save} disabled={saving}>
          <Download size={19} />
          {saving ? t('Hazırlanıyor…', 'Preparing…') : t('Afişi indir', 'Download poster')}
        </button>
        {failed && (
          <div role="alert">{t('Afiş kaydedilemedi. Tekrar dene.', 'Could not save poster. Try again.')}</div>
        )}
        <div className="end-links">
          <button onClick={quiz}>
            <Sparkles size={16} />
            {t('Mini test', 'Film quiz')}
          </button>
          <button onClick={replay}>
            <RotateCcw size={16} />
            {t('Tekrar oynat', 'Replay')}
          </button>
        </div>
      </div>
      <div className="recap">
        <div className="label">REWIND · @SAMETC001</div>
        <h3>
          FILM WRAPPED <em>2026</em>
        </h3>
        <div className="recap-posters">
          {five.map((f) => (
            <Poster f={f} key={f.id} />
          ))}
        </div>
        <div className="recap-stats">
          {[
            [films.length, t('Yapım', 'Titles')],
            [days.length, t('Gün', 'Days')],
            [countries.length, t('Ülke', 'Countries')],
            [num(mean), t('Ortalama', 'Average')],
          ].map(([n, s]) => (
            <span key={s}>
              <b>{n}</b>
              {s}
            </span>
          ))}
        </div>
        <Browse>
          <FilmIcon size={17} />
          {t('Film günlüğü', 'Film diary')}
        </Browse>
      </div>
    </div>
  )
}

// Adjacent Spotlight scenes keep one filmstrip mounted while the keyed foreground changes.
const scenes = [
  <Cover />,
  <Count />,
  <ScreenTime />,
  <Calendar />,
  <Marathon />,
  <Genre />,
  <Geography />,
  <Years />,
  <People />,
  <People key="cast" cast />,
  <Ratings />,
  <Stars />,
  <Spotlight />,
  <Spotlight favorite />,
  <December />,
  <Finale />,
]
export function Scene({ index }: { index: number }) {
  return scenes[index]
}
