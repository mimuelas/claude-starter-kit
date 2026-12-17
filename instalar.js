// Installs the kit. No dependencies (Node 20+).
//   node instalar.js                    copies the skills to ~/.claude/skills, so they work in every folder
//   node instalar.js --actualizar       same, over the ones already installed (keeps your own files, see KEEP)
//   node instalar.js tienda <folder>    creates a new folder from plantilla-tienda
const fs = require('fs')
const os = require('os')
const path = require('path')

const SKILLS = path.join(__dirname, '.claude', 'skills')
const TARGET = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'skills')
const SKIP = new Set(['node_modules', '.venv', 'models', '__pycache__', 'config.local.json']) // local to each copy
const KEEP = new Set(['voz.md']) // filled in by you: copied the first time, never overwritten

function copy(from, to) {
  fs.cpSync(from, to, {
    recursive: true,
    filter: (src, dest) => !SKIP.has(path.basename(src)) && !(KEEP.has(path.basename(src)) && fs.existsSync(dest)),
  })
}

function installSkills(update) {
  for (const name of fs.readdirSync(SKILLS)) {
    const to = path.join(TARGET, name)
    if (fs.existsSync(to) && !update) {
      console.log(`skipped    ${name}: already there (use --actualizar to replace it)`)
      continue
    }
    const existed = fs.existsSync(to)
    copy(path.join(SKILLS, name), to)
    console.log(`${existed ? 'updated  ' : 'installed'}  ${name}`)
  }
  console.log(`\nSkills in ${TARGET}. Open a new Claude session to use them.`)
}

function createStore(folder) {
  if (!folder) throw new Error('usage: node instalar.js tienda <folder>')
  const to = path.resolve(folder)
  if (fs.existsSync(to) && fs.readdirSync(to).length) throw new Error(`${to} is not empty`)
  copy(path.join(__dirname, 'plantilla-tienda'), to)
  console.log(`Created ${to}. Open Claude there and say: "Léete el CLAUDE.md y empecemos".`)
}

try {
  const [command, arg] = process.argv.slice(2)
  if (command === 'tienda') createStore(arg)
  else if (!command || command === '--actualizar') installSkills(command === '--actualizar')
  else throw new Error('usage: node instalar.js [--actualizar] | tienda <folder>')
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
