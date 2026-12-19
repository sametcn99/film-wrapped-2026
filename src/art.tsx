import { films, poster, type Film } from './model'
import { useStory } from './context'

export function Logo() {
  return (
    <span className="logo" lang="en">
      <svg viewBox="0 0 42 32" aria-hidden="true">
        <path d="M1 13.9 18.4 1.4Q22-1 22 3.6v9.5L38.3 1.4Q42-1 42 3.6v24.8q0 4.6-3.7 2.2L22 18.9v9.5q0 4.6-3.6 2.2L1 18.1q-2-2.1 0-4.2" />
      </svg>
      Rewind
    </span>
  )
}

export function Poster({ f, className = '' }: { f: Film; className?: string }) {
  const { detail, t } = useStory()
  return (
    <button
      className={'poster ' + className}
      aria-label={t('Ayrıntılar', 'Details') + ' · ' + f.title}
      onClick={() => detail(f)}
    >
      <img src={poster(f)} alt={f.title} draggable="false" />
    </button>
  )
}

// Dry-brush lettering, drawn as paths so the year stays crisp at poster size.
export function Year() {
  return (
    <svg className="year" viewBox="0 0 330 172" aria-label="2026" role="img">
      <defs>
        <filter id="brush" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="3" result="grain" seed="2" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <path
          id="two"
          d="M9 52C18 30 53 4 74 12Q93 18 87 40C79 64 52 83 35 101Q58 96 84 99L75 104L83 107Q56 109 17 123L6 120L1 109C14 88 59 55 69 32C54 33 34 50 19 61L16 56L6 65Z"
        />
      </defs>
      <g fill="currentColor" filter="url(#brush)">
        <use href="#two" y="5" />
        <path
          fillRule="evenodd"
          d="M140 13C166 0 178 27 167 64C157 99 133 126 111 121C88 116 87 90 98 61Q110 26 140 13M143 30C122 44 101 99 113 101C125 106 157 42 150 30Z"
        />
        <use href="#two" x="157" y="-1" />
        <path
          fillRule="evenodd"
          d="M323 14C300 25 281 46 272 62C290 49 322 43 319 68C316 97 272 131 251 110C227 86 269 20 306 7L320 7L315 12ZM265 94Q275 101 296 72Q272 77 265 94"
        />
        <path d="M9 148Q167 111 325 133L310 134L323 139Q156 131 16 163ZM65 163Q182 138 272 145Q182 144 75 167Z" />
      </g>
      <g stroke="currentColor" strokeWidth="1.5" fill="none">
        <path d="M9 116L58 66M81 102L28 112M117 117L138 105M173 112L204 82M240 105L198 111M259 65L288 30M20 165Q117 136 242 136M92 130Q241 116 328 134" />
      </g>
    </svg>
  )
}

export function FilmStrip({ ids, className }: { ids: number[]; className: 'back-strip' | 'solo-strip' }) {
  const frames = ids.map((id) => (
    <i key={id}>
      <img alt="" draggable="false" src={poster(films[id])} />
    </i>
  ))
  return (
    <div className={'film-strip ' + className} aria-hidden="true">
      <div className="film-track" style={{ animationDuration: `${ids.length * 7}s` }}>
        <div className="strip">{frames}</div>
        <div className="strip">{frames}</div>
      </div>
    </div>
  )
}

export function Spark({ cls = '' }: { cls?: string }) {
  return (
    <svg className={'spark ' + cls} viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      <path d="M45 1h10l3 31 22-23 9 9-22 23 32-1v13l-33 3 24 22-9 10-24-21-1 32H43l-2-32-22 23-10-9 22-25-30 1V44l31-3L9 21l8-10 25 21Z" />
    </svg>
  )
}

export function Ticket() {
  const { t } = useStory()
  return (
    <div className="ticket-shadow" aria-hidden="true">
      <div className="ticket">
        <span className="stub">Nº 026089</span>
        <div className="print">
          <b>{t('TEK KİŞİLİK', 'ADMIT ONE')}</b>
          <div>
            <span>★</span> REWIND <span>★</span> 2026 <span>★</span>
          </div>
        </div>
        <div className="barcode" />
      </div>
    </div>
  )
}

const openingFrames = [5, 13, 21, 17, 57, 11, 1, 2, 84, 64, 49, 80, 8]

export function Collage() {
  return (
    <div className="collage">
      <FilmStrip ids={openingFrames} className="back-strip" />
      <div className="photo photo-a">
        <Poster f={films[82]} />
      </div>
      <div className="photo photo-b">
        <Poster f={films[68]} />
      </div>
      <div className="photo photo-c">
        <Poster f={films[67]} />
        <div className="tape" />
      </div>
      <Ticket />
      <svg className="scribble" viewBox="0 0 110 94" fill="none" aria-hidden="true">
        <path
          d="M9 54Q15 36 27 8M29 66Q48 44 76 25M46 85L102 76"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
      <Spark cls="sp1" />
      <Spark cls="sp2" />
    </div>
  )
}
