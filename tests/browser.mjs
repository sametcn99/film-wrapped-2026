import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const chrome =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/google-chrome'].find((x) =>
    fs.existsSync(x),
  )
const browser = await chromium.launch({
  executablePath: chrome,
  args: ['--disable-gpu', '--disable-background-networking', '--renderer-process-limit=1'],
})
const errors = []
const base = process.env.REWIND_URL || pathToFileURL(path.resolve('portable/index.html')).href
try {
  const context = await browser.newContext({
    viewport: { width: 1360, height: 820 },
    locale: 'tr-TR',
    timezoneId: 'Europe/Istanbul',
    reducedMotion: 'reduce',
    offline: base.startsWith('file:'),
    hasTouch: true,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(4000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 170))
  })
  page.on('requestfailed', (req) => errors.push(req.url().slice(0, 100)))
  const sel = (s) => page.locator(s)
  const click = (s) => sel(s).first().click()
  const go = async (i) => {
    await sel('.timeline button').nth(i).click()
    await page.waitForSelector('.timeline button[aria-current]:nth-child(' + (i + 1) + ')')
  }
  const esc = () => page.keyboard.press('Escape')
  const checkFooter = async () => {
    const links = await sel('.footer-links a').evaluateAll((nodes) =>
      nodes.map((a) => ({
        href: a.href,
        safe: a.target === '_blank' && a.relList.contains('noopener'),
        bottom: innerHeight - a.getBoundingClientRect().bottom,
      })),
    )
    assert.deepEqual(
      links.map((a) => a.href),
      [
        'https://letterboxd.com/sametc001/',
        'https://sametcc.me/',
        'https://github.com/sametcn99/film-wrapped-2026',
      ],
    )
    assert.ok(links.every((a) => a.safe && a.bottom >= 0 && a.bottom < 24))
  }
  const checkPrompt = async (lang) => {
    const tr = lang === 'tr'
    const target = 'https://github.com/sametcn99/film-wrapped-2026/tree/main/skills/film-wrapped'
    const trigger = sel('.footer-links button')
    assert.equal(await trigger.innerText(), tr ? 'Kendi özetini yap' : 'Create your own')
    assert.ok(await trigger.evaluate((b) => b.getBoundingClientRect().right <= innerWidth))
    await trigger.click()
    const field = sel('#skill-prompt')
    const prompt = await field.inputValue()
    assert.ok(prompt.includes('SKILL.md') && prompt.includes('Letterboxd') && prompt.endsWith(target))
    assert.ok(prompt.includes(tr ? 'izleme geçmişimi' : 'my viewing history'))
    assert.equal(await sel('.create-actions a').getAttribute('href'), target)
    // Exercise both copy paths without replacing the user's system clipboard.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text) => {
            window.copiedPrompt = text
          },
        },
      })
      document.execCommand = () => false
    })
    await click('.copy-prompt')
    assert.equal(await page.evaluate(() => window.copiedPrompt), prompt)
    assert.equal(await sel('.copy-prompt').innerText(), tr ? 'Kopyalandı' : 'Copied')
    await esc()
    assert.equal(await sel('dialog').count(), 0)
    await trigger.click()
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw new Error('Permission denied')
      }
    })
    await click('.copy-prompt')
    assert.ok(await sel('.create-own [role=status]').isVisible())
    assert.equal(await field.evaluate((e) => e.value.slice(e.selectionStart, e.selectionEnd)), prompt)
    await click('.create .panel-header button')
  }
  await page.goto(base)
  await page.waitForSelector('h1')
  await page.evaluate(() => document.fonts.ready)
  await checkFooter()
  const strip = sel('.film-track')
  assert.equal(await strip.evaluate((track) => track.getAnimations().length), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForFunction(() => document.querySelector('.film-track').getAnimations()[0]?.currentTime > 0)
  const checkFilmMotion = async () => {
    const before = await strip.evaluate((track) => track.querySelector('img').getBoundingClientRect().x)
    await page.waitForFunction(
      (x) => document.querySelector('.film-track img').getBoundingClientRect().x > x + 1,
      before,
    )
  }
  const filmState = () => strip.evaluate((track) => getComputedStyle(track).animationPlayState)
  await checkFilmMotion()
  await click('.footer-links button')
  assert.equal(await filmState(), 'paused')
  await esc()
  assert.equal(await filmState(), 'running')
  const checkLoop = async () => {
    // The second copy takes the first copy's place when the loop restarts.
    const seam = await strip.evaluate((track) => {
      const animation = track.getAnimations()[0]
      animation.pause()
      const duration = animation.effect.getTiming().duration
      const frames = (i) =>
        Array.from(track.children[i].querySelectorAll('img'), (img) => {
          const { x, y } = img.getBoundingClientRect()
          return { x, y, url: img.src }
        })
      animation.currentTime = duration - 1
      const end = frames(0)
      animation.currentTime = duration
      const start = frames(1)
      return end.every(
        ({ x, y, url }, i) => url === start[i].url && Math.hypot(x - start[i].x, y - start[i].y) < 0.1,
      )
    })
    assert.ok(seam)
  }
  await checkLoop()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await go(12)
  assert.equal(await strip.evaluate((track) => track.getAnimations().length), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await checkFilmMotion()
  const animation = await strip.evaluateHandle((track) => track.getAnimations()[0])
  const filmTitle = () => sel('.single .poster img').getAttribute('alt')
  assert.equal(await filmTitle(), 'Me and You and Everyone We Know')
  await click('.player .play')
  await click('.player .play')
  assert.equal(await filmState(), 'paused')
  await click('.player .play')
  await checkFilmMotion()
  await go(13)
  assert.equal(await filmTitle(), 'American Splendor')
  assert.ok(await strip.evaluate((track, previous) => track.getAnimations()[0] === previous, animation))
  await animation.dispose()
  await checkFilmMotion()
  // The foreground poster zooms during playback, so tap its moving center.
  const cover = await sel('.single .poster').boundingBox()
  await page.mouse.click(cover.x + cover.width / 2, cover.y + cover.height / 2)
  await page.waitForSelector('.film-detail')
  assert.equal(await filmState(), 'paused')
  await esc()
  assert.equal(await filmState(), 'running')
  await checkLoop()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await strip.evaluate((track) => track.getAnimations().length), 0)
  await go(0)
  await checkPrompt('tr')
  assert.equal(await sel('.photo-a img').getAttribute('alt'), 'Léon Morin, Priest')
  assert.equal(await sel('.collage img[alt="Anora"]').count(), 0)
  await click('.photo-a button')
  assert.match(await sel('.score').textContent(), /5 \/ 5/)
  await esc()
  assert.equal(await sel('html').getAttribute('lang'), 'tr')
  await click('.lang-choose')
  await sel('.lang-panel button').nth(2).click()
  assert.equal(await sel('html').getAttribute('lang'), 'en')
  await page.reload()
  await page.waitForSelector('h1')
  assert.equal(await sel('html').getAttribute('lang'), 'en')
  await click('.lang-choose')
  await click('.lang-panel button')
  assert.equal(await sel('html').getAttribute('lang'), 'tr')
  await click('.start button')
  await page.waitForTimeout(390)
  await click('.player .play')
  assert.equal(await sel('.play').getAttribute('aria-label'), 'Oynat')
  await page.keyboard.press('ArrowRight')
  await page.waitForSelector('.screen-time')
  await click('.record')
  assert.equal(await sel('.film-detail h3').textContent(), 'Geometry')
  await esc()
  await page.waitForSelector('.sound[aria-pressed=true]')
  await click('.sound')
  await page.waitForSelector('.sound[aria-pressed=false]')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(200)
  assert.equal(await sel('.sound').getAttribute('aria-pressed'), 'false')
  await click('.sound')
  await page.waitForSelector('.sound[aria-pressed=true]')
  await click('.sound')
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await click('.fs')
    await page.waitForFunction(() => !!document.fullscreenElement)
    await click('.fs')
    await page.waitForFunction(() => !document.fullscreenElement)
  }
  await click('.chapter-btn')
  assert.equal(await sel('.chapter-grid button').count(), 16)
  await click('.shortcuts button')
  assert.equal(await sel('.library-grid button').count(), 89)
  await page.evaluate(async () =>
    Promise.all(
      Array.from(document.querySelectorAll('.library-grid img'), (i) => {
        i.loading = 'eager'
        return i.decode()
      }),
    ),
  )
  await sel('.searchbox input').fill('ilker catak')
  assert.equal(await sel('.library-grid button').count(), 2)
  await click('.library-grid button')
  assert.equal(await sel('.film-detail h3').textContent(), 'Yellow Letters')
  assert.equal(await sel('.film-detail a').count(), 2)
  await esc()
  assert.equal(await sel('.library-grid button').count(), 2)
  await click('.results button')
  await sel('.filters select').first().selectOption('Drama')
  assert.equal(await sel('.library-grid button').count(), 53)
  await sel('.filters select').first().selectOption('Thriller & Horror')
  assert.equal(await sel('.library-grid button').count(), 34)
  await sel('.library-grid button').filter({ hasText: 'Unsane' }).click()
  assert.match(await sel('.film-detail .meta').innerText(), / · Gerilim ve Korku$/)
  await esc()
  await esc()
  await go(3)
  await click('.chart button')
  assert.equal(await sel('.library-grid button').count(), 16)
  await esc()
  await click('.split .text-action')
  await sel('.chart button').last().click()
  assert.equal(await sel('.library-grid button').count(), 17)
  await esc()
  await go(5)
  const combined = sel('.genre-bars button').nth(1)
  assert.equal(await combined.locator('span').innerText(), 'Gerilim ve Korku')
  assert.equal(await combined.locator('b').innerText(), '34')
  await combined.click()
  assert.equal(await sel('.library-grid button').count(), 34)
  await esc()
  await click('.genre .text-action')
  assert.equal(await sel('.genre .pills button').count(), 13)
  await sel('.genre .pills button').filter({ hasText: 'Gerilim ve Korku' }).click()
  assert.equal(await sel('.library-grid button').count(), 34)
  await esc()
  await go(6)
  assert.ok((await sel('.world path').count()) > 150)
  assert.equal(await sel('.world [role=button]').count(), 27)
  await go(10)
  await sel('.chart button').last().click()
  assert.equal(await sel('.library-grid button').count(), 10)
  await esc()
  await go(14)
  assert.equal(await sel('.night').count(), 13)
  await page.evaluate(() =>
    Promise.all(Array.from(document.querySelectorAll('.night img'), (img) => img.decode())),
  )
  await click('.night')
  assert.equal(await sel('.night-ticket h3').textContent(), 'The Conversation')
  assert.equal(await sel('.night-nav button').count(), 13)
  await sel('.night-nav button').nth(3).click()
  assert.equal(await sel('.night-ticket h3').textContent(), 'Le Samouraï')
  assert.equal(await sel('.why strong').textContent(), 'Neden bu film?')
  await page.keyboard.press('ArrowRight')
  assert.equal(await sel('.night-ticket h3').textContent(), 'Side Effects')
  await sel('.night-nav button').last().click()
  assert.equal(await sel('.night-ticket h3').textContent(), 'Yi Yi')
  await esc()
  await go(15)
  for (const lang of ['tr', 'en']) {
    if (lang === 'en') {
      await click('.lang-choose')
      await sel('.lang-panel button').nth(2).click()
    }
    const [download] = await Promise.all([page.waitForEvent('download'), click('.finale .primary')])
    const data = fs.readFileSync(await download.path())
    assert.equal(data.readUInt32BE(16), 1080)
    assert.equal(data.readUInt32BE(20), 1620)
    if (process.env.REWIND_PROOF)
      await download.saveAs(path.join(process.env.REWIND_PROOF, 'card-' + lang + '.png'))
  }
  await click('.end-links button')
  for (const ix of [1, 0, 2]) {
    await sel('.answers button').nth(ix).click()
    if (ix !== 2) await click('.quiz-bottom button')
  }
  assert.match(await sel('.quiz-bottom strong').textContent(), /3 \/ 3/)
  await esc()
  await page.setViewportSize({ width: 320, height: 568 })
  await checkPrompt('en')
  await go(5)
  assert.equal(await combined.locator('span').innerText(), 'Thriller & Horror')
  await click('.genre .text-action')
  assert.equal(await sel('.genre .pills button').count(), 13)
  await page.setViewportSize({ width: 390, height: 844 })
  await click('.logo')
  await page.dispatchEvent('main', 'touchstart', { touches: [{ identifier: 0, clientX: 310, clientY: 410 }] })
  await page.dispatchEvent('main', 'touchend', {
    changedTouches: [{ identifier: 0, clientX: 110, clientY: 409 }],
  })
  await page.waitForSelector('.count')
  await click('.text-action')
  await sel('.filters select').nth(2).selectOption('five')
  assert.equal(await sel('.library-grid button').count(), 10)
  await click('.library-grid button')
  assert.equal(await sel('.film-detail h3').textContent(), 'Léon Morin, Priest')
  await esc()
  await esc()
  await go(14)
  await sel('.night').nth(5).click()
  assert.equal(await sel('.night-ticket h3').textContent(), 'The Holdovers')
  assert.equal(await sel('.why strong').textContent(), 'Why this one?')
  assert.equal(await sel('.night-ticket a').count(), 2)
  await esc()
  await page.clock.install()
  await click('.logo')
  await click('.start button')
  await page.clock.runFor(10400)
  await page.waitForSelector('.screen-time')
  await click('.record')
  await page.clock.runFor(13000)
  await esc()
  await page.waitForSelector('.screen-time')
  for (let i = 0; i < 16; i++) await page.clock.runFor(10000)
  await page.waitForSelector('.finale')
  await checkFooter()
  const schedule = await context.newPage()
  schedule.setDefaultTimeout(4000)
  schedule.on('pageerror', (e) => errors.push(e.message))
  await schedule.clock.install({ time: new Date('2026-12-19T20:59:45Z') })
  await schedule.goto(base + '#december')
  await schedule.waitForSelector('.night[aria-current=date]')
  const currentPick = schedule.locator('.night[aria-current=date] .night-title')
  assert.equal(await currentPick.textContent(), 'The Conversation')
  await schedule.clock.runFor(16000)
  assert.equal(await currentPick.textContent(), 'The Handmaiden')
  await schedule.locator('.december .text-action').click()
  assert.equal(await schedule.locator('.night-ticket h3').textContent(), 'The Handmaiden')
  await schedule.close()
  assert.deepEqual(errors, [])
  console.log(
    'Passed language detection and persistence, continuous filmstrips, playback, sound switch, fullscreen, 89 posters, filtering, links, quiz, both PNG cards, touch controls, both prompt languages, clipboard fallback and local midnight rollover.',
  )
} finally {
  await browser.close()
}
