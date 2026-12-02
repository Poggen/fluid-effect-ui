import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Schema } from 'effect'
import { effectIntegrity, effectVersion } from './registry'

const Lock = Schema.Struct({
  packages: Schema.Record(Schema.String, Schema.Array(Schema.Unknown)),
  patchedDependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
})

export async function verifyStockEffect(workspace: string) {
  const lock = Schema.decodeUnknownSync(Lock)(
    Bun.JSONC.parse(await readFile(join(workspace, 'bun.lock'), 'utf8')),
  )
  const releases = Object.values(lock.packages).filter(
    ([name]) => typeof name === 'string' && name.startsWith('effect@'),
  )
  assert.equal(releases.length, 1, 'one Effect runtime')
  assert.equal(releases[0]?.[0], 'effect@' + effectVersion, 'official Effect version')
  assert.equal(releases[0]?.at(-1), effectIntegrity, 'locked Effect archive integrity')
  assert.equal(
    Object.keys(lock.patchedDependencies ?? {}).some((name) => name.startsWith('effect@')),
    false,
    'Effect patch in lock',
  )
  assert.equal('@effect/ui' in lock.packages || '@effect/ui-kit' in lock.packages, false)

  const response = await fetch(
    'https://registry.npmjs.org/effect/-/effect-' + effectVersion + '.tgz',
    {
      signal: AbortSignal.timeout(30_000),
    },
  )
  assert.ok(response.ok, 'download official Effect archive: ' + response.status)
  const archive = await response.arrayBuffer()
  assert.equal(
    'sha512-' + createHash('sha512').update(Buffer.from(archive)).digest('base64'),
    effectIntegrity,
  )
  const files = await new Bun.Archive(archive).files()
  assert.ok(files.has('package/package.json'), 'official Effect archive package root')
  for (const [path, file] of files) {
    assert.ok(path.startsWith('package/'), path)
    const actual = await readFile(
      join(workspace, 'node_modules/effect', path.slice('package/'.length)),
    )
    assert.ok(
      actual.equals(Buffer.from(await file.arrayBuffer())),
      'installed Effect differs at ' + path,
    )
  }
  return {
    package: 'effect',
    version: effectVersion,
    integrity: effectIntegrity,
    verifiedFiles: files.size,
  }
}
