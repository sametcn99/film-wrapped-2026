import { describe, expect, test } from 'bun:test'
import diary from '../src/diary.json'
import {
  browserLanguage,
  films,
  mean,
  days,
  minutes,
  rated,
  five,
  liked,
  trilogy,
  totalMinutes,
  ratingGroups,
  genresTR,
  countriesTR,
  actors,
  directors,
  monthlyPeak,
  chapters,
  picks,
  tonightIndex,
  genres,
  countries,
  searchTerm,
  translator,
} from '../src/model'

describe('2026 diary', () => {
  test('Counts viewings by diary date and excludes missing scores from averages', () => {
    expect(films).toHaveLength(89)
    expect(new Set(films.map((f) => f.id)).size).toBe(films.length)
    expect(days).toHaveLength(72)
    expect(minutes).toBe(10258)
    expect(five).toHaveLength(10)
    expect(liked).toHaveLength(11)
    expect(rated).toHaveLength(87)
    expect(ratingGroups.flat()).toHaveLength(87)
    expect(mean).toBeCloseTo(2.94827586)
    expect(films.filter((f) => f.rewatch)).toHaveLength(1)
    expect(totalMinutes(trilogy)).toBe(410)
    expect(trilogy.map((f) => f.rating)).toEqual([3.5, 4, 4.5])
    expect(monthlyPeak).toBe(0)
    expect(genres.length).toBe(13)
    expect(countries.length).toBe(27)
    expect(actors[0][0]).toBe('Tom Holland')
    expect(directors[0][0]).toBe('Woody Allen')
    expect(chapters).toHaveLength(16)
  })
  test('Thriller and Horror form one genre with each qualifying film counted once', () => {
    const source = diary.filter((film) => film.genres.includes('Thriller') || film.genres.includes('Horror'))
    const [name, members] = genres[1]
    expect(genres[0][0]).toBe('Drama')
    expect(translator('en').genre(name)).toBe('Thriller & Horror')
    expect(translator('tr').genre(name)).toBe('Gerilim ve Korku')
    expect(members).toHaveLength(34)
    expect(members.map((f) => f.id)).toEqual(source.map((f) => f.id))
    expect(members.filter((f) => f.rating === 5).map((f) => f.title)).toEqual(['Bring Her Back', 'Unsane'])
    for (const film of films) {
      expect(film.genres).not.toContain('Thriller')
      expect(film.genres).not.toContain('Horror')
      expect(new Set(film.genres).size).toBe(film.genres.length)
    }
  })
  test('Each evening from December 19 to 31 has a different watchlist pick outside the diary', async () => {
    expect(picks).toHaveLength(13)
    expect(new Set(picks.map((p) => p.id)).size).toBe(13)
    expect(picks[0].title).toBe('The Conversation')
    expect(tonightIndex(new Date(2026, 11, 18, 23, 59))).toBe(-1)
    expect(tonightIndex(new Date(2027, 0, 1))).toBe(-1)
    for (const [i, pick] of picks.entries()) {
      expect(pick.date).toBe('2026-12-' + (19 + i))
      expect(tonightIndex(new Date(2026, 11, 19 + i, 0, 1))).toBe(i)
      expect(tonightIndex(new Date(2026, 11, 19 + i, 23, 59))).toBe(i)
      expect(films.some((f) => f.id === pick.id || f.link === pick.link)).toBe(false)
      expect(await Bun.file('src/posters/' + pick.poster).exists()).toBeTrue()
      for (const lang of ['tr', 'en'] as const) {
        expect(pick.why[lang].length).toBeGreaterThan(50)
        expect(pick.summary[lang].length).toBeGreaterThan(25)
      }
    }
  })
  test('Every title has a local poster, two summaries, credits and a valid date', async () => {
    for (const f of films) {
      expect(f.date).toMatch(/^2026-/)
      expect(f.date <= '2026-12-18').toBeTrue()
      expect(f.summary.en.length).toBeGreaterThan(25)
      expect(f.summary.tr.length).toBeGreaterThan(25)
      expect(f.directors.length).toBeGreaterThan(0)
      for (const genre of f.genres) expect(genresTR[genre]).toBeDefined()
      for (const country of f.countries) expect(countriesTR[country]).toBeDefined()
      expect(await Bun.file('src/posters/' + f.poster).exists()).toBeTrue()
    }
  })
})
describe('Language selection', () => {
  test('Uses the first supported preference and falls back to English', () => {
    expect(browserLanguage(['de-DE', 'tr-TR', 'en'])).toBe('tr')
    expect(browserLanguage(['en-GB', 'tr'])).toBe('en')
    expect(browserLanguage(['TR'])).toBe('tr')
    expect(browserLanguage(['it'])).toBe('en')
    expect(browserLanguage([])).toBe('en')
  })
  test('Localizes dates, ratings and search terms', () => {
    expect(translator('tr').date('2026-01-11')).toBe('11 Ocak')
    expect(translator('en').date('2026-01-11')).toBe('January 11')
    expect(translator('tr').num(mean)).toBe('2,95')
    expect(searchTerm('İlker Çatak')).toBe('ilker catak')
  })
})
