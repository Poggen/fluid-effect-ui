#!/usr/bin/env node
// Rebuild the reviewed adapter without executing the fork's lifecycle scripts.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'

const revision = 'b4697b060caab0128e9aeaffafec7a74d6b2bc02'
const sourceSha256 = 'fc4000fe3e251dc7e4742b4147c0b7f4bdaed4f4621a5a2467e364dca6768618'
const sourceUrl = `https://codeload.github.com/Saissaken/ui/tar.gz/${revision}`
const coreVersion = '0.1.0-beta.24'
const coreSha256 = 'a29716f714bfed4f38e6ecb1aeab4429fa41335b7dab43e0f4d09c0ad1a08b67'
const effectVersion = '4.2.0'
const version = `${coreVersion}-local.b4697b0.effect.${effectVersion}`
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const { values } = parseArgs({
  options: {
    'source-archive': { type: 'string' },
    'core-archive': { type: 'string' },
    output: { type: 'string' },
  },
})
const proof = path.join(root, '.audit/adapter-package')
mkdirSync(proof, { recursive: true })
const output = path.resolve(
  values.output ??
    path.join(root, `effect-ui/sdk/ui-sdk-effect-b4697b0-effect-${effectVersion}.tgz`),
)
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function archive(provided, filename, url, expected) {
  const target = provided ? path.resolve(provided) : path.join(proof, filename)
  if (!provided && !existsSync(target)) {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`)
    const bytes = Buffer.from(await response.arrayBuffer())
    if (sha256(bytes) !== expected) throw new Error(`Unexpected SHA256 for ${url}`)
    writeFileSync(target, bytes)
  }
  if (sha256(readFileSync(target)) !== expected) throw new Error(`Unexpected SHA256: ${target}`)
  return target
}

// npm accepts a USTAR archive. Fixed metadata, sorted files and a fixed gzip
// header keep the payload independent of checkout path, file mtimes and uid.
function npmArchive(files) {
  const entries = []
  const field = (header, offset, width, value) => header.write(value, offset, width, 'ascii')
  const octal = (header, offset, width, value) =>
    field(header, offset, width, `${value.toString(8).padStart(width - 1, '0')}\0`)
  for (const [filename, bytes] of [...files].sort(([a], [b]) => a.localeCompare(b, 'en'))) {
    const name = `package/${filename}`
    if (Buffer.byteLength(name) > 100) throw new Error(`USTAR path too long: ${name}`)
    const header = Buffer.alloc(512)
    field(header, 0, 100, name)
    octal(header, 100, 8, 0o644)
    octal(header, 108, 8, 0)
    octal(header, 116, 8, 0)
    octal(header, 124, 12, bytes.length)
    octal(header, 136, 12, 0)
    header.fill(32, 148, 156)
    field(header, 156, 1, '0')
    field(header, 257, 6, 'ustar\0')
    field(header, 263, 2, '00')
    const checksum = header.reduce((sum, byte) => sum + byte, 0)
    field(header, 148, 8, `${checksum.toString(8).padStart(6, '0')}\0 `)
    entries.push(header, bytes, Buffer.alloc((512 - (bytes.length % 512)) % 512))
  }
  entries.push(Buffer.alloc(1024))
  return gzipSync(Buffer.concat(entries), { level: 9 })
}

const sourceArchive = await archive(
  values['source-archive'],
  'upstream-b4697b0.tar.gz',
  sourceUrl,
  sourceSha256,
)
const coreArchive = await archive(
  values['core-archive'],
  'core-0.1.0-beta.24.tgz',
  `https://registry.npmjs.org/@ui-sdk/core/-/core-${coreVersion}.tgz`,
  coreSha256,
)
const stage = mkdtempSync(path.join(tmpdir(), 'ui-sdk-effect-pack-'))
try {
  execFileSync('tar', [
    '-xzf',
    sourceArchive,
    '-C',
    stage,
    '--strip-components=1',
    `ui-${revision}/packages/effect`,
    `ui-${revision}/LICENSE`,
  ])
  const packageDir = path.join(stage, 'packages/effect')
  const modules = path.join(packageDir, 'node_modules')
  mkdirSync(path.join(modules, '@ui-sdk/core'), { recursive: true })
  execFileSync('tar', [
    '-xzf',
    coreArchive,
    '-C',
    path.join(modules, '@ui-sdk/core'),
    '--strip-components=1',
  ])
  const effect = realpathSync(path.join(root, 'node_modules/effect'))
  if (
    JSON.parse(readFileSync(path.join(effect, 'package.json'), 'utf8')).version !== effectVersion
  ) {
    throw new Error(`The adapter requires effect@${effectVersion}`)
  }
  symlinkSync(effect, path.join(modules, 'effect'), 'dir')
  const source = path.join(packageDir, 'src')
  for (const filename of readdirSync(source, { recursive: true })) {
    if (!filename.endsWith('.ts')) continue
    const file = path.join(source, filename)
    writeFileSync(
      file,
      readFileSync(file, 'utf8').replace(/(['"])@effect\/ui(?=\/|\1)/gu, '$1effect/ui'),
    )
  }
  const tsrsVersion = JSON.parse(
    readFileSync(path.join(root, 'node_modules/tsrs/package.json'), 'utf8'),
  ).version
  if (tsrsVersion !== '0.20.1-ts7.1.0-beta')
    throw new Error(`Unexpected TSRS version: ${tsrsVersion}`)
  writeFileSync(
    path.join(packageDir, 'tsconfig.build.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          strict: true,
          skipLibCheck: true,
          isolatedModules: true,
          verbatimModuleSyntax: true,
          noUnusedLocals: true,
          declaration: true,
          noEmitOnError: true,
          rootDir: 'src',
          outDir: 'dist',
          types: [],
        },
        include: ['src'],
      },
      null,
      2,
    ),
  )
  execFileSync(path.join(root, 'node_modules/.bin/tsrs'), ['-p', 'tsconfig.build.json'], {
    cwd: packageDir,
    stdio: 'inherit',
  })
  const dist = path.join(packageDir, 'dist')
  const builtFiles = readdirSync(dist, { recursive: true })
    .filter((name) => /\.(?:js|d\.ts)$/.test(name))
    .sort()
  // Match upstream's published-build rule so Node ESM and node16 type
  // resolution work as well as bundler resolution.
  const relativeImport = /(\bfrom\s*|\bimport\s*\(\s*)(["'])(\.{1,2}(?:\/[^"']*)?)\2/g
  const files = new Map()
  for (const filename of builtFiles) {
    const fullPath = path.join(dist, filename)
    const source = readFileSync(fullPath, 'utf8').replace(
      relativeImport,
      (_, keyword, quote, specifier) => {
        const target = path.resolve(path.dirname(fullPath), specifier)
        const resolved = existsSync(`${target}.js`)
          ? `${specifier}.js`
          : existsSync(path.join(target, 'index.js'))
            ? `${specifier.replace(/\/$/, '')}/index.js`
            : undefined
        if (!resolved) throw new Error(`Unresolved relative import ${specifier} in ${filename}`)
        return `${keyword}${quote}${resolved}${quote}`
      },
    )
    files.set(`dist/${filename}`, Buffer.from(source))
  }
  const original = JSON.parse(readFileSync(path.join(packageDir, 'package.json'), 'utf8'))
  const manifest = {
    ...original,
    version,
    ...original.publishConfig,
    peerDependencies: { '@ui-sdk/core': coreVersion, effect: effectVersion },
  }
  delete manifest.publishConfig
  delete manifest.devDependencies
  delete manifest.scripts
  manifest.files = ['dist', 'LICENSE', 'README.md', 'provenance.json']
  for (const entry of Object.values(manifest.exports)) {
    for (const target of typeof entry === 'string' ? [entry] : Object.values(entry)) {
      if (target !== './package.json' && !files.has(target.replace(/^\.\//, '')))
        throw new Error(`Missing export: ${target}`)
    }
  }
  const provenance = {
    sourceUrl,
    revision,
    sourceSha256,
    coreVersion,
    coreSha256,
    compiler: `tsrs@${tsrsVersion}`,
    qualifiedCohort: { effect: effectVersion },
    modifications: [
      'Local prerelease version and exact core and Effect peers',
      'Use Effect 4.2 public UI imports',
      'TSRS emit; Node ESM relative extensions',
      'Published manifest, license and provenance; no upstream lifecycle scripts',
    ],
  }
  files.set('package.json', Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`))
  files.set('provenance.json', Buffer.from(`${JSON.stringify(provenance, null, 2)}\n`))
  files.set(
    'README.md',
    Buffer.from(
      readFileSync(path.join(packageDir, 'README.md'), 'utf8')
        .replace(
          '@ui-sdk/core @effect/ui effect',
          `@ui-sdk/core@${coreVersion} effect@${effectVersion}`,
        )
        .replace(
          'It needs Effect 4 (`effect` 4.1.4 or later) and Effect UI (`@effect/ui`).',
          `It needs Effect ${effectVersion}, which includes Effect UI.`,
        ),
    ),
  )
  files.set('LICENSE', readFileSync(path.join(stage, 'LICENSE')))
  const payload = npmArchive(files)
  mkdirSync(path.dirname(output), { recursive: true })
  writeFileSync(output, payload)
  console.log(
    JSON.stringify(
      {
        output,
        name: manifest.name,
        version,
        sha256: sha256(payload),
        integrity: `sha512-${createHash('sha512').update(payload).digest('base64')}`,
        files: files.size,
        bytes: payload.length,
        ...provenance,
      },
      null,
      2,
    ),
  )
} finally {
  rmSync(stage, { recursive: true, force: true })
}
