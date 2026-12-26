import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const mingw = join(root, '.local-tools', 'mingw64', 'bin')
const env = { ...process.env }
const localEnvFile = join(root, '.env.local')

if (existsSync(localEnvFile)) {
  for (const line of readFileSync(localEnvFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (!match || env[match[1]] !== undefined) continue
    let value = match[2]
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    env[match[1]] = value
  }
}

if (process.platform === 'win32' && existsSync(join(mingw, 'gcc.exe'))) {
  const target = spawnSync('rustc', ['-vV'], { encoding: 'utf8', env }).stdout || ''
  if (target.includes('host: x86_64-pc-windows-gnu')) {
    env.PATH = `${mingw};${env.PATH || env.Path || ''}`
    env.CARGO_TARGET_X86_64_PC_WINDOWS_GNU_LINKER ||= join(mingw, 'gcc.exe')
    env.CC ||= join(mingw, 'gcc.exe')
    env.AR ||= join(mingw, 'ar.exe')
  }
}

const [command = 'run', ...args] = process.argv.slice(2)
const cargo = spawn('cargo', [command, '--manifest-path', 'backend/Cargo.toml', ...args], {
  cwd: root, env, stdio: 'inherit',
})
cargo.on('error', (error) => {
  console.error(error.message)
  process.exitCode = 1
})
cargo.on('exit', (code) => { process.exitCode = code ?? 1 })
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => cargo.kill(signal))
}
