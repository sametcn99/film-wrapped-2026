import {
  films,
  days,
  mean,
  minutes,
  genres,
  countries,
  five,
  poster,
  translator,
  type Language,
} from './model'

export async function downloadCard(language: Language) {
  const { t, num, time, genre } = translator(language)
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1620
  const ctx = canvas.getContext('2d')!
  const images = await Promise.all(
    five.map(async (f) => {
      const img = new Image()
      img.src = poster(f)
      await img.decode()
      return img
    }),
  )
  await Promise.all([document.fonts.load('140px Anton'), document.fonts.load('600 30px "DM Sans Variable"')])
  const cream = '#fbf6e8',
    orange = '#ff6529'
  ctx.fillStyle = '#131211'
  ctx.fillRect(0, 0, 1080, 1620)
  function write(
    label: string,
    x: number,
    y: number,
    size: number,
    color = cream,
    display = false,
    width = 970,
  ) {
    ctx.fillStyle = color
    ctx.font = display ? size + 'px Anton' : 'bold ' + size + 'px "DM Sans Variable"'
    ctx.fillText(label, x, y, width)
  }
  ctx.fillStyle = orange
  ctx.fillRect(55, 58, 54, 9)
  write('REWIND   /   @SAMETC001', 130, 75, 29)
  write('FILM WRAPPED', 55, 270, 168, cream, true, 710)
  write('2026', 791, 270, 142, orange, true, 230)
  write(t('BEŞ YILDIZ VERDİKLERİM', 'MY FIVE-STAR PICKS'), 55, 355, 30, orange)
  images.forEach((img, i) => ctx.drawImage(img, 55 + (i % 5) * 196, 392 + Math.floor(i / 5) * 290, 185, 278))
  const facts = [
    [String(films.length), t('Yapım', 'Titles')],
    [String(days.length), t('İzleme günü', 'Days watching')],
    [time(minutes), t('Toplam süre', 'Runtime')],
    [num(mean) + ' / 5', t('Ortalama', 'Mean rating')],
    [genre(genres[0][0]), t('En çok izlenen tür', 'Top genre')],
    [String(countries.length), t('Ülke', 'Countries')],
  ]
  facts.forEach(([value, caption], i) => {
    const x = 55 + (i % 3) * 332,
      y = 1110 + Math.floor(i / 3) * 195
    write(value, x, y, 77, cream, true, 302)
    write(caption, x, y + 48, 29, orange, false, 310)
  })
  ctx.fillStyle = orange
  ctx.fillRect(0, 1435, 1080, 185)
  write(t('11 OCAK — 18 ARALIK 2026', 'JANUARY 11 — DECEMBER 18, 2026'), 55, 1539, 37, '#111', true, 670)
  for (let x = 765; x < 1022; x += 9) {
    ctx.fillStyle = '#111'
    ctx.fillRect(x, 1485, (x % 5) + 2, 82)
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw Error('PNG export failed')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'Rewind-2026-' + language + '.png'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
