import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const root = process.env.DOCS_BASE || '/'
const prefix = root.slice(0, -1)
const server = await preview({
  base: root,
  configFile: false,
  build: { outDir: '.vitepress/dist' },
  preview: { host: '127.0.0.1', port: 0 },
})
let browser
try {
  const base = server.resolvedUrls.local[0]
  browser = await chromium.launch({ channel: process.env.BROWSER || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 }, colorScheme: 'light' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  page.setDefaultTimeout(6000)
  const articles = ['/', ...['guide', 'plugins'].flatMap(dir =>
    readdirSync(dir).filter(f => f.endsWith('.md')).map(f => '/' + dir + '/' + f.slice(0, -3))
  )]
  const routes = [...articles, ...articles.map(path => '/en' + path)]
  const targets = new Map()
  const links = new Set()
  const downloads = new Set()
  for (const path of routes) {
    const res = await page.goto(new URL(prefix + path, base).href)
    assert.equal(res.status(), 200, path)
    await page.locator('.vp-doc h1').waitFor()
    const en = path.startsWith('/en/')
    const other = en ? path.slice(3) : '/en' + path
    assert.equal(await page.locator('html').getAttribute('lang'), en ? 'en' : 'zh-CN', path)
    const switchLink = page.locator('.VPNavBarTranslations a').first()
    assert.equal(await switchLink.getAttribute('href'), prefix + other, path)
    const info = await page.evaluate(() => ({
      links: Array.from(document.querySelectorAll('.vp-doc a[href]'))
        .filter(a => a.origin === location.origin).map(a => a.pathname + decodeURIComponent(a.hash)),
      anchors: Array.from(document.querySelectorAll('[id]')).map(tag => tag.id),
      missing: Array.from(document.images).filter(i => !i.naturalWidth).map(i => i.src),
      sections: Array.from(document.querySelectorAll('.vp-doc h2, .vp-doc h3')).map(e => e.id),
      code: Array.from(document.querySelectorAll('pre')).map(p => p.textContent).join('\n')
    }))
    targets.set(path, info.anchors)
    for (const href of info.links) {
      assert.ok(href.startsWith(root), path + ' -> ' + href)
      const link = href.slice(prefix.length)
      if (!link.startsWith('/downloads/')) assert.equal(link.startsWith('/en/'), en, path + ' -> ' + link)
      links.add(link)
    }
    if (en) {
      for (const id of info.sections) assert.ok(targets.get(other).includes(id), path + '#' + id)
    }
    assert.deepEqual(info.missing, [], path)
    if (path.endsWith('/plugins/first')) assert.match(info.code, /Unknown tool/)
    if (path.endsWith('/plugins/python')) assert.match(info.code, /def outer_ring/)
    if (path === '/') {
      await page.locator('.open-photo').click()
      await page.locator('dialog[open]').waitFor()
      await page.keyboard.press('Escape')
      await page.locator('.source-picker button').last().click()
      await page.locator('.source-steps a[href*="marketplace"]').waitFor()
      await page.locator('.VPSwitchAppearance').first().click()
      await page.locator('html.dark').waitFor()
    }
    for (const link of await page.locator('.vp-doc a[download]').all()) {
      const path = (await link.getAttribute('href')).slice(prefix.length)
      if (downloads.has(path)) continue
      const result = page.waitForEvent('download')
      await link.click()
      const file = await result
      assert.deepEqual(readFileSync(await file.path()), readFileSync('public' + path), path)
      downloads.add(path)
    }
    await page.setViewportSize({ width: 375, height: 812 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path)
    await page.setViewportSize({ width: 1440, height: 940 })
  }
  for (const href of links) {
    if (downloads.has(href)) continue
    const [path, anchor] = href.split('#')
    assert.ok(targets.has(path) && (!anchor || targets.get(path).includes(anchor)), href)
  }
  assert.equal(downloads.size, readdirSync('public/downloads').length)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(new URL(root, base).href)
  await page.getByRole('button', { name: '文档目录' }).click()
  await page.locator('.VPSidebar a[href$="/plugins/first"]').click()
  await page.waitForURL('**/plugins/first')
  await page.keyboard.press('Control+k')
  await page.locator('input[type=search]').first().fill('随机抽样')
  await page.locator('a[href*="/guide/processing#"]').first().click()
  await page.waitForURL('**/guide/processing#*')
  await page.goto(new URL(prefix + '/guide/download#external', base).href)
  await page.locator('.VPNavBarHamburger').click()
  await page.locator('.VPNavScreenTranslations button').click()
  await page.locator('.VPNavScreenTranslations a').first().click()
  await page.waitForURL('**/en/guide/download#external')
  await page.keyboard.press('Control+k')
  await page.locator('input[type=search]').first().fill('manifest')
  await page.locator('a[href*="/en/plugins/manifest#"]').first().click()
  await page.waitForURL('**/en/plugins/manifest#*')
  await page.setViewportSize({ width: 1440, height: 940 })
  const section = new URL(page.url()).hash
  await page.locator('.VPNavBarTranslations').hover()
  await page.locator('.VPNavBarTranslations a').first().click()
  await page.waitForURL(url => url.pathname === prefix + '/plugins/manifest' && url.hash === section)
  assert.deepEqual(errors, [])
  console.log(routes.length, 'pages,', links.size, 'local links,', downloads.size, 'downloads OK')
} finally {
  await browser?.close()
  server.httpServer.close()
}
