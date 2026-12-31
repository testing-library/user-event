import {readFileSync, writeFileSync} from 'fs'

// ts-build2 emits a CommonJS declaration for both entry points. An ESM
// default import would otherwise resolve to the entire module namespace.
writeFileSync(
  'dist/types/index.d.mts',
  `export * from './index.js'
export {userEvent as default} from './index.js'
`,
)

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const entry = pkg.exports['.']
entry.types = {import: './dist/types/index.d.mts', default: entry.types}
writeFileSync('package.json', JSON.stringify(pkg, null, 2))
