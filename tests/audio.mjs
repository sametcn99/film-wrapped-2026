import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

// Only the isolated test browser uses these simulated policies.
const chrome =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/google-chrome'].find((x) =>
    fs.existsSync(x),
  )
for (const policy of ['no-user-gesture-required', 'document-user-activation-required']) {
  const browser = await chromium.launch({
    executablePath: chrome,
    args: [
      '--disable-gpu',
      '--disable-background-networking',
      '--renderer-process-limit=1',
      '--autoplay-policy=' + policy,
    ],
  })
  try {
    const page = await browser.newPage({ offline: true })
    page.setDefaultTimeout(3000)
    await page.addInitScript(() => {
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function (destination, ...rest) {
        if (destination instanceof AudioDestinationNode) {
          const analyzer = this.context.createAnalyser()
          window.samples = analyzer
          connect.call(this, analyzer)
        }
        return connect.call(this, destination, ...rest)
      }
    })
    await page.goto(pathToFileURL(path.resolve('portable/index.html')).href)
    await page.waitForFunction(() => !!window.samples)
    await page.waitForTimeout(320)
    const initial = await page.evaluate(() => window.samples.context.state)
    if (policy === 'no-user-gesture-required') assert.equal(initial, 'running')
    else {
      assert.equal(initial, 'suspended')
      await page.click('.start button')
    }
    await page.waitForFunction(() => {
      const a = new Float32Array(window.samples.fftSize)
      window.samples.getFloatTimeDomainData(a)
      return a.some((x) => Math.abs(x) > 0.002)
    })
    await page.waitForSelector('.sound[aria-pressed=true]')
    await page.click('.sound')
    await page.waitForFunction(() => window.samples.context.state === 'suspended')
    await page.click('.next')
    await page.waitForTimeout(150)
    assert.equal(await page.evaluate(() => window.samples.context.state), 'suspended')
    console.log(policy, initial, '→ verified non-silent audio → mute held')
  } finally {
    await browser.close()
  }
}
