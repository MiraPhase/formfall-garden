// Optional integration test. Set PLAYWRIGHT_PATH to use an existing installation.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { daily, solve } = require('../docs/garden.js')
const out = process.argv[2]
const live = process.env.FORMFALL_LIVE === '1'
const url = live
  ? 'https://miraphase.github.io/formfall-garden/'
  : pathToFileURL(path.resolve(__dirname, '../docs/index.html')).href

async function run() {
  const browser = await chromium.launch({
    downloadsPath: out ? path.resolve(out) : undefined,
    executablePath: process.env.CHROMIUM_PATH,
    headless: true,
    args: ['--mute-audio'],
  })
  try {
    for (const [width, height] of [
      [1366, 768],
      [390, 844],
      [320, 568],
      [768, 1024],
    ]) {
      const mobile = width < 900
      const context = await browser.newContext({
        acceptDownloads: true,
        viewport: { width, height },
        hasTouch: mobile,
        isMobile: mobile,
        locale: width === 320 ? 'en-US' : 'zh-CN',
      })
      const p = await context.newPage()
      const errors = []
      p.setDefaultTimeout(live ? 19000 : 6000)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('request', (r) => {
        if (/^https?:/.test(r.url()) && (!live || !r.url().startsWith(url))) errors.push(r.url())
      })
      await p.goto(url)
      const day = await p.locator('time').getAttribute('datetime')
      const game = daily(day)
      const act = (selector) => (mobile ? p.tap(selector) : p.click(selector))
      const shoot = async (name) => {
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        if (out)
          await p.screenshot({
            path: path.join(out, width + '-' + name + '.png'),
            animations: 'disabled',
            fullPage: true,
          })
      }
      await shoot('start')
      const source = p.locator('main a.garden-source')
      assert(await source.isVisible())
      assert.equal(await source.getAttribute('href'), 'https://github.com/MiraPhase/formfall-garden')
      await act('#help')
      await shoot('guide')
      assert(await p.locator('#guide').evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
      assert.equal(await p.locator('#guide footer a').count(), 2)
      await act('#guide button')
      await act('#language')
      await act('#language')
      const pick = (id) => act('#picks button:nth-child(' + (id + 1) + ')')
      const plant = (at) => act('#bed button:nth-child(' + (at + 1) + ')')
      const first = game.options
        .flatMap((list, id) => list.map(({ at }) => ({ id, at })))
        .find((move) => !solve(game, [move]))
      if (first) {
        await pick(first.id)
        await plant(first.at)
        await act('#hint')
        assert.match(await p.locator('#notice').textContent(), /悔步 1|Undo 1/)
        await act('#undo')
      }
      const route = solve(game, [])
      await pick(route[0].id)
      await plant(route[0].at)
      await p.reload()
      assert.equal(await p.locator('.planted').count(), game.shapes[route[0].id].length)
      for (let i = 1; i < 5; i++) {
        await act('#hint')
        if (i === 3) await shoot('mid')
        await act('.target')
      }
      assert.equal(await p.locator('.planted').count(), 22)
      await shoot('full')
      await act('#harvest')
      await shoot('card')
      const download = p.waitForEvent('download')
      await act('#save[href]')
      const file = await download
      assert.equal(file.suggestedFilename(), 'formfall-' + day + '.png')
      const image = fs.readFileSync(
        await Promise.race([
          file.path(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Download timeout')), 5000)),
        ]),
      )
      assert.equal(image.readUInt32BE(16), 1080)
      assert.equal(image.readUInt32BE(20), 1350)
      if (out) fs.writeFileSync(path.join(out, width + '-download.png'), image)
      await act('#back')
      await p.reload()
      assert.match(await p.locator('#harvest').textContent(), /纪念卡|Card/)
      await act('#harvest')
      await act('#back')
      await act('#undo')
      assert(await p.isDisabled('#harvest'))
      assert.deepEqual(errors, [])
      console.log('PASS', width, height, day, 'dead end:', !!first, 'PNG bytes:', image.length)
      await context.close()
    }
  } finally {
    await Promise.race([browser.close(), new Promise((resolve) => setTimeout(resolve, 5000))])
  }
}
run()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
