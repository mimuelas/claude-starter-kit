// Runs a routine: opens Claude with nobody in front, gives it the routine's prompt and saves its answer.
//   node rutina.js <repo folder> <routine name> [--telegram]
// Reads   <repo>/rutinas/<name>/prompt.md  and, if present, config.json:
//         { "model": "sonnet", "maxTurns": 40, "allowedTools": ["Read", "WebSearch"] }
// Writes  <repo>/rutinas/<name>/informes/<date>_<time>.md
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')

// Read-only by default: a routine that has to write or run commands says so in its config.json.
const DEFAULTS = { model: 'sonnet', maxTurns: 40, allowedTools: ['Read', 'Glob', 'Grep', 'WebSearch', 'WebFetch'] }

function claudePath() {
  // A scheduled job usually does not have the user's PATH, so the native install is looked up first.
  const native = path.join(os.homedir(), '.local', 'bin', process.platform === 'win32' ? 'claude.exe' : 'claude')
  return process.env.CLAUDE_BIN || (fs.existsSync(native) ? native : 'claude')
}

async function main() {
  const args = process.argv.slice(2).filter(a => a !== '--telegram')
  if (args.length !== 2) throw new Error('usage: rutina.js <repo folder> <routine name> [--telegram]')
  const repo = path.resolve(args[0])
  const dir = path.join(repo, 'rutinas', args[1])
  const prompt = fs.readFileSync(path.join(dir, 'prompt.md'), 'utf8')
  const configFile = path.join(dir, 'config.json')
  const config = { ...DEFAULTS, ...(fs.existsSync(configFile) ? JSON.parse(fs.readFileSync(configFile, 'utf8')) : {}) }

  const r = spawnSync(claudePath(), [
    '-p', '--output-format', 'text', '--model', config.model, '--max-turns', String(config.maxTurns),
    '--permission-mode', 'dontAsk', // never waits for an approval: what is not allowed is denied
    '--allowedTools', config.allowedTools.join(','),
  ], { cwd: repo, input: prompt, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })

  const failed = r.error || r.status !== 0 || !r.stdout.trim()
  const report = failed
    ? `LA RUTINA HA FALLADO\n\n${(r.error && r.error.message) || [r.stdout, r.stderr].join('\n').trim() || 'respuesta vacía'}`
    : r.stdout.trim()
  const now = new Date()
  const two = n => String(n).padStart(2, '0')
  const stamp = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}_${two(now.getHours())}${two(now.getMinutes())}${two(now.getSeconds())}`
  const out = path.join(dir, 'informes', `${stamp}.md`)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, report + '\n')
  console.log(`${failed ? 'FAILED' : 'ok'}: ${out}`)
  if (process.argv.includes('--telegram')) {
    await require('../../telegram/scripts/enviar.js').sendText(`${args[1]}\n\n${report}`)
  }
  if (failed) process.exitCode = 1
}
main().catch(e => { console.error(e.message); process.exitCode = 1 })
