// INFRA-R07 hosted publication build. Rejects missing, extra or invalid public inputs before Vite runs.
import { build, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import { publicConfig } from '../src/auth/config.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const allowed = ['VITE_API_BASE_URL', 'VITE_USER_POOL_ID', 'VITE_USER_POOL_CLIENT_ID', 'VITE_AWS_REGION']
const env = loadEnv('production', root, 'VITE_')
const extra = Object.keys(env).filter(key => !allowed.includes(key))
if (extra.length || !publicConfig(env)) {
  console.error('Hosted build rejected: supply exactly the four validated public inputs.' +
    (extra.length ? ' Unexpected keys: ' + extra.join(', ') : ''))
  process.exit(1)
}
if (process.argv.includes('--check')) process.exit(0)
await build({ root, mode: 'production' })
