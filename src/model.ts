import diary from './diary.json'
import picks from './picks.json'
export { picks }

export const programTitle = [`Son ${picks.length} gece`, `Last ${picks.length} nights`] as const

export function tonightIndex(today: Date) {
  const day = [today.getFullYear(), pad(today.getMonth() + 1), pad(today.getDate())].join('-')
  return picks.findIndex((pick) => pick.date === day)
}

export type Film = (typeof diary)[number]
export type Language = 'en' | 'tr'
export type Preference = Language | 'auto'
export type Translate = (tr: string, en: string) => string
// Keep the original catalog tags in diary.json. All views use the same genre groups.
const suspense = 'Thriller & Horror'
const groupGenre = (tag: string) => (tag === 'Thriller' || tag === 'Horror' ? suspense : tag)
export const films: Film[] = diary.map((film) => ({
  ...film,
  genres: [...new Set(film.genres.map(groupGenre))],
}))
export const poster = (f: Pick<Film, 'poster'>) => new URL(`./posters/${f.poster}`, import.meta.url).href

export function browserLanguage(languages: readonly string[]): Language {
  for (const tag of languages) {
    const base = tag.toLowerCase().split(/[-_]/)[0]
    if (base === 'en' || base === 'tr') return base
  }
  return 'en'
}

export const genresTR: Record<string, string> = {
  Crime: 'Suç',
  War: 'Savaş',
  History: 'Tarih',
  [suspense]: 'Gerilim ve Korku',
  Comedy: 'Komedi',
  Action: 'Aksiyon',
  Romance: 'Romantik',
  Animation: 'Animasyon',
  Mystery: 'Gizem',
  'Science Fiction': 'Bilimkurgu',
  Adventure: 'Macera',
  Drama: 'Dram',
  Fantasy: 'Fantastik',
}

export const countriesTR: Record<string, string> = {
  Japan: 'Japonya',
  Colombia: 'Kolombiya',
  Australia: 'Avustralya',
  Norway: 'Norveç',
  'United Arab Emirates': 'Birleşik Arap Emirlikleri',
  Canada: 'Kanada',
  Italy: 'İtalya',
  'State of Palestine': 'Filistin',
  Singapore: 'Singapur',
  Belgium: 'Belçika',
  Turkey: 'Türkiye',
  Denmark: 'Danimarka',
  Mexico: 'Meksika',
  Sweden: 'İsveç',
  Poland: 'Polonya',
  France: 'Fransa',
  Finland: 'Finlandiya',
  Bulgaria: 'Bulgaristan',
  Netherlands: 'Hollanda',
  Qatar: 'Katar',
  Germany: 'Almanya',
  Spain: 'İspanya',
  China: 'Çin',
  USA: 'ABD',
  Romania: 'Romanya',
  UK: 'Birleşik Krallık',
  Ireland: 'İrlanda',
}
export function translator(lang: Language) {
  const t: Translate = (tr, en) => (lang === 'tr' ? tr : en)
  const genre = (name: string) => t(genresTR[name] ?? name, name)
  const country = (name: string) => t(countriesTR[name] ?? name, name)
  const date = (iso: string, year = false) =>
    new Date(iso + 'T00:00:00Z').toLocaleDateString(lang, {
      day: 'numeric',
      month: 'long',
      year: year ? 'numeric' : undefined,
      timeZone: 'UTC',
    })
  const month = (i: number, short = false) =>
    new Date(2026, i, 1).toLocaleString(lang, { month: short ? 'short' : 'long' })
  const num = (n: number, digits = 2) => n.toLocaleString(lang, { maximumFractionDigits: digits })
  const time = (m: number) =>
    [m >= 60 ? Math.floor(m / 60) + t(' sa', 'h') : '', m % 60 ? (m % 60) + t(' dk', 'm') : '']
      .filter(Boolean)
      .join(' ')
  return { lang, t, genre, country, date, month, num, time }
}

export const totalMinutes = (items: Film[]) => items.reduce((s, f) => s + f.minutes, 0)
export function sortedGroups(by: (f: Film) => string[]) {
  const groups = new Map<string, Film[]>()
  for (const film of films) {
    for (const tag of new Set(by(film))) {
      if (!groups.has(tag)) groups.set(tag, [])
      groups.get(tag)!.push(film)
    }
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
}
export const minutes = totalMinutes(films)
export const genres = sortedGroups((f) => f.genres)
export const countries = sortedGroups((f) => f.countries)
export const directors = sortedGroups((f) => f.directors)
export const actors = sortedGroups((f) => f.cast)
export const days = sortedGroups((f) => [f.date])
export const rated = films.filter((f) => f.rating !== null)
export const five = films.filter((f) => f.rating === 5)
export const liked = films.filter((f) => f.liked)
export const mean = rated.reduce((s, f) => s + f.rating!, 0) / rated.length
export const rewatch = films.find((f) => f.rewatch)!
export const oldest = films.reduce((a, b) => (a.year < b.year ? a : b))
export const longest = films.reduce((a, b) => (a.minutes > b.minutes ? a : b))
export const shortest = films.reduce((a, b) => (a.minutes < b.minutes ? a : b))
export const trilogy = films.filter((f) => f.date === '2026-04-24')
export const monthGroups = Array.from({ length: 12 }, (_, i) =>
  films.filter((f) => +f.date.slice(5, 7) === i + 1),
)
export const ratingGroups = Array.from({ length: 10 }, (_, i) =>
  films.filter((f) => f.rating === (i + 1) / 2),
)
export const decades = sortedGroups((f) => [String(Math.floor(f.year / 10) * 10)]).sort(([a], [b]) => +a - +b)
export const pad = (n: number) => String(n).padStart(2, '0')

// Cover and end card wait for the viewer. The timed portion only includes story scenes.
export const chapters = [
  ['Açılış', 'Opening credits', 0, '#ff632b', 67],
  ['Yılın filmleri', 'The year in films', 10, '#ff6734', 48],
  ['Perde süresi', 'Screen time', 10, '#ffbb42', 14],
  ['İzleme takvimi', 'Viewing calendar', 12, '#c1e477', 75],
  ['Film maratonu', 'Movie marathon', 12, '#ff624c', 34],
  ['Türler', 'Genres', 11, '#ff93c7', 48],
  ['Dünya turu', 'World tour', 11, '#69d8d8', 45],
  ['Zaman yolculuğu', 'Time travel', 11, '#efba6f', 1],
  ['Yönetmenler', 'Directors', 11, '#ff8d61', 51],
  ['Oyuncular', 'Cast', 11, '#93b9ff', 32],
  ['Puanların', 'Your ratings', 12, '#d0b5ff', 37],
  ['Beş yıldız', 'Five stars', 13, '#ffbc40', 11],
  ['Yeniden gösterim', 'Encore', 10, '#ff8fb5', 17],
  ['Favori kare', 'Favorite frame', 10, '#98c0ff', 68],
  [...programTitle, 16, '#ffce67', picks[0]],
  ['Kapanış', 'End credits', 0, '#ff632b', 69],
] as const
export const duration = chapters.reduce((s, c) => s + c[2], 0)
export const last = chapters.length - 1

export function searchTerm(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ı/g, 'i')
    .trim()
}
export const monthlyPeak = monthGroups.reduce(
  (best, group, i) => (group.length > monthGroups[best].length ? i : best),
  0,
)

export const weekdays = Array.from({ length: 7 }, (_, i) =>
  films.filter((f) => (new Date(f.date).getUTCDay() + 6) % 7 === i),
)
