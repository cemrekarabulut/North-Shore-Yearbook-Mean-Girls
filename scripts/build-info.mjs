// Generate the Making of figures from the actual tests and production build.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { run } from 'node:test'
import {
  findLighthouse,
  measureBundle,
  summarizeEvents,
} from './screening-lib.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = new Set(process.argv.slice(2))
const publicFile = join(root, 'public/media/build-info.json')
const distFile = join(root, 'dist/media/build-info.json')

function write(file, report) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(report, null, 2) + '\n')
}

if (args.has('--bundle')) {
  // Runs after the build, so the tests are not repeated.
  const report = JSON.parse(readFileSync(distFile, 'utf8'))
  report.bundle = measureBundle(join(root, 'dist'))
  write(distFile, report)
  write(publicFile, report)
  const { initialJs, chunks } = report.bundle
  console.log(
    `build-info: initial JS ${initialJs.gzipKb} kB gzip, ${chunks} chunks`,
  )
} else {
  const testDir = join(root, 'tests')
  const files = readdirSync(testDir)
    .filter((name) => name.endsWith('.test.js'))
    .sort()
    .map((name) => join(testDir, name))
  const events = []
  for await (const event of run({ files })) events.push(event)
  const tests = summarizeEvents(events)
  write(publicFile, {
    version: 1,
    generatedAt: new Date().toISOString(),
    stacks: Object.fromEntries(
      Object.entries(
        JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
          .dependencies,
      ).filter(([name]) =>
        [
          'react',
          'vite',
          'tailwindcss',
          'react-router-dom',
          'framer-motion',
        ].includes(name),
      ),
    ),
    node: process.version,
    tests: {
      total: tests.total,
      passed: tests.passed,
      failed: tests.failed,
      files: tests.files.length,
    },
    bundle: null,
    lighthouse: findLighthouse(root),
  })
  console.log(
    `build-info: ${tests.passed}/${tests.total} tests passed in ${tests.files.length} files`,
  )
  if (tests.failed) {
    console.error(`build-info: ${tests.failed} failing test(s)`)
    if (args.has('--strict')) process.exitCode = 1
  }
}
