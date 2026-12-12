import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const json = file => JSON.parse(readFileSync(file, 'utf8'))
const digest = file => createHash('sha256').update(readFileSync(file)).digest('hex')

test('plugin files match the manifest and the downloadable package matches its checksum', () => {
  const dir = 'examples/hello-tool/plugin/'
  const plugin = json(dir + 'plugin.json')
  assert.ok(plugin.files[plugin.runtime.entry])
  for (const [path, hash] of Object.entries(plugin.files)) {
    assert.equal(digest(dir + path), hash, path)
  }
  const name = plugin.id + '-' + plugin.version + '-any.panoplugin'
  const pkg = 'public/downloads/' + name
  assert.equal(readFileSync(pkg + '.sha256', 'utf8').trim(), digest(pkg) + '  ' + name)
})

test('both source downloads are ZIP files', () => {
  for (const file of ['hello-tool', 'vertices']) {
    const bytes = readFileSync('public/downloads/' + file + '.zip')
    assert.equal(bytes.readUInt32LE(), 0x04034b50)
  }
})

test('the map in the quickstart and the manual GeoJSON describe the same block', () => {
  const block = json('public/downloads/manhattan.json')
  const article = readFileSync('guide/collection.md', 'utf8')
  const sample = article.split('```json')[1].split('```')[0]
  assert.deepEqual(block, JSON.parse(sample))
  assert.deepEqual(block.coordinates[0][0], block.coordinates[0].at(-1))
})
