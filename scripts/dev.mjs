import { spawn, execSync } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const { loadProjectEnv } = require('./shared/load-env.js')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
loadProjectEnv(root)
const adminPort = process.env.ADMIN_API_PORT || '3008'
const nextPort = process.env.PORT || '3007'

function getListenPid(port) {
  try {
    const out = execSync(`lsof -nP -iTCP:${port} -sTCP:LISTEN -t`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    return out.split('\n').find(Boolean) || null
  } catch {
    return null
  }
}

function ensurePortFree(port, label) {
  const pid = getListenPid(port)
  if (!pid) return

  console.error(`\n${label} port ${port} is already in use (PID ${pid}).`)
  console.error('A previous dev server may still be running.')
  console.error(`Stop it with: kill ${pid}`)
  console.error(`Or free both dev ports: kill $(lsof -t -iTCP:${nextPort} -sTCP:LISTEN) $(lsof -t -iTCP:${adminPort} -sTCP:LISTEN)\n`)
  process.exit(1)
}

ensurePortFree(nextPort, 'Next.js')
ensurePortFree(adminPort, 'Admin API')

const adminServer = spawn('node', ['scripts/admin-server.js'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, ADMIN_API_PORT: adminPort },
})

const nextDev = spawn('npx', ['next', 'dev', '-p', nextPort], {
  cwd: root,
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, ADMIN_API_PORT: adminPort },
})

function shutdown() {
  adminServer.kill()
  nextDev.kill()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

adminServer.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`Admin server exited with code ${code}`)
    nextDev.kill()
    process.exit(code)
  }
})

nextDev.on('exit', (code) => {
  adminServer.kill()
  process.exit(code ?? 0)
})
