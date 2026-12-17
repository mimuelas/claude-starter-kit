// Sends a message or a file to your phone through your own Telegram bot. No dependencies (Node 20+).
//   node enviar.js configurar               asks for the bot token and finds your chat (run it yourself in a terminal)
//   node enviar.js texto "<message>"
//   node enviar.js archivo <path> ["<caption>"]
// The token is kept in ~/.claude-telegram.json, outside any repo, and is never printed.
const fs = require('fs')
const os = require('os')
const path = require('path')
const readline = require('readline/promises')

const FILE = process.env.TELEGRAM_CONFIG || path.join(os.homedir(), '.claude-telegram.json')
const API = process.env.TELEGRAM_API || 'https://api.telegram.org'
const MAX_TEXT = 4096 // Telegram's limit per message
const MAX_FILE = 50 * 1024 * 1024 // Telegram's limit for bots

async function call(token, method, body) {
  let r
  try {
    r = await fetch(`${API}/bot${token}/${method}`, body ? { method: 'POST', body } : {})
  } catch {
    throw new Error('could not reach Telegram') // the original error could carry the URL, and the token in it
  }
  const data = await r.json().catch(() => ({}))
  if (!data.ok) throw new Error(`Telegram answered: ${data.description || r.status}`)
  return data.result
}

function load() {
  if (!fs.existsSync(FILE)) throw new Error('not configured yet: run "node enviar.js configurar" in a terminal')
  return JSON.parse(fs.readFileSync(FILE, 'utf8'))
}

function form(fields) {
  const f = new FormData()
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) f.set(k, ...(Array.isArray(v) ? v : [String(v)]))
  return f
}

async function configure() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  console.log('1. In Telegram, talk to @BotFather, send /newbot and copy the token it gives you.')
  const token = (await rl.question('2. Paste the token here: ')).trim()
  const bot = await call(token, 'getMe')
  await rl.question(`3. Open https://t.me/${bot.username}, send it any message, and press Enter here. `)
  rl.close()
  const last = (await call(token, 'getUpdates')).filter(u => u.message).pop()
  if (!last) throw new Error('no message received; write to the bot and run this again')
  fs.writeFileSync(FILE, JSON.stringify({ token, chat_id: last.message.chat.id }), { mode: 0o600 })
  await sendText('Listo: Claude ya puede escribirte por aquí.')
  console.log(`Saved in ${FILE}. Check that the test message reached your phone.`)
}

async function sendText(text) {
  const { token, chat_id } = load()
  for (let i = 0; i < text.length; i += MAX_TEXT) {
    await call(token, 'sendMessage', form({ chat_id, text: text.slice(i, i + MAX_TEXT) }))
  }
}

async function sendFile(file, caption) {
  const { token, chat_id } = load()
  if (fs.statSync(file).size > MAX_FILE) throw new Error('over 50 MB: a Telegram bot cannot send it')
  const document = [new Blob([fs.readFileSync(file)]), path.basename(file)]
  await call(token, 'sendDocument', form({ chat_id, caption, document }))
}

async function main([command, arg, caption]) {
  if (command === 'configurar') return configure()
  if (command === 'texto' && arg) await sendText(arg)
  else if (command === 'archivo' && arg) await sendFile(arg, caption)
  else throw new Error('usage: enviar.js configurar | texto "<message>" | archivo <path> ["<caption>"]')
  console.log('sent')
}

module.exports = { sendText, sendFile }
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1 })
