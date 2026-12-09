// Sobe o projeto inteiro com um comando: banco (MySQL no Docker), backend e front.
//
//   npm run dev        -> MySQL no Docker + backend + front
//   npm run dev:h2     -> banco H2 em memória (sem Docker) + backend + front
//
// Ctrl+C para tudo (o MySQL continua ligado; use `npm run db:stop` para desligar).

import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { createConnection } from 'node:net'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

const RAIZ = resolve(import.meta.dirname, '..')
const USAR_H2 = process.argv.includes('--h2')
const WINDOWS = process.platform === 'win32'
const CONTAINER = 'sistema-ingressos-mysql'

const COR = { banco: 36, backend: 33, front: 35, dev: 32, erro: 31 }
function log(origem, texto) {
  const prefixo = `\x1b[${COR[origem] || 37}m[${origem}]\x1b[0m`
  for (const linha of String(texto).split(/\r?\n/)) {
    if (linha.trim()) console.log(`${prefixo} ${linha}`)
  }
}

function sair(mensagem) {
  log('erro', mensagem)
  process.exit(1)
}

// ---------- Java 21 ----------
function versaoDoJava(javaHome) {
  const bin = join(javaHome, 'bin', WINDOWS ? 'java.exe' : 'java')
  if (!existsSync(bin)) return null
  const r = spawnSync(bin, ['-version'], { encoding: 'utf8' })
  const m = /version "(\d+)/.exec(r.stderr || '')
  return m ? Number(m[1]) : null
}

function acharJava21() {
  const candidatos = []
  if (process.env.JAVA_HOME) candidatos.push(process.env.JAVA_HOME)
  const pastas = [join(homedir(), '.jdks'), 'C:/Program Files/Java', 'C:/Program Files/Eclipse Adoptium', 'C:/Program Files/Amazon Corretto']
  for (const pasta of pastas) {
    if (!existsSync(pasta)) continue
    for (const nome of readdirSync(pasta)) {
      if (/21/.test(nome)) candidatos.push(join(pasta, nome))
    }
  }
  return candidatos.find((c) => versaoDoJava(c) === 21)
}

// ---------- Banco ----------
function portaAberta(porta) {
  return new Promise((ok) => {
    const s = createConnection({ port: porta, host: '127.0.0.1' })
    s.once('connect', () => { s.end(); ok(true) })
    s.once('error', () => ok(false))
  })
}

async function esperar(condicao, segundos, oQue) {
  for (let i = 0; i < segundos; i++) {
    if (await condicao()) return
    await new Promise((r) => setTimeout(r, 1000))
  }
  sair(`${oQue} não respondeu em ${segundos}s.`)
}

async function subirMysql() {
  if (spawnSync('docker', ['info'], { stdio: 'ignore', shell: WINDOWS }).status !== 0) {
    sair('O Docker não está rodando. Abra o Docker Desktop e tente de novo (ou use `npm run dev:h2`).')
  }

  const existe = spawnSync('docker', ['ps', '-a', '--filter', `name=^${CONTAINER}$`, '--format', '{{.Names}}'], { encoding: 'utf8', shell: WINDOWS })
  if (existe.stdout.trim() === CONTAINER) {
    log('banco', `Ligando o container ${CONTAINER}...`)
    spawnSync('docker', ['start', CONTAINER], { stdio: 'ignore', shell: WINDOWS })
  } else {
    // Primeira vez: cria pelo docker-compose (a senha vem do .env da raiz)
    if (!existsSync(join(RAIZ, '.env'))) sair('Falta o arquivo .env na raiz (DB_USER e DB_PASSWORD).')
    log('banco', 'Criando o MySQL pelo docker-compose...')
    const r = spawnSync('docker', ['compose', '-p', 'sistema-ingressos', 'up', '-d'], { cwd: RAIZ, stdio: 'inherit', shell: WINDOWS })
    if (r.status !== 0) sair('Não deu para criar o MySQL no Docker.')
  }

  await esperar(() => portaAberta(3306), 60, 'O MySQL')
  // A porta abre um pouco antes do banco aceitar conexões
  await esperar(
    () => spawnSync('docker', ['exec', CONTAINER, 'mysqladmin', 'ping', '-s'], { stdio: 'ignore', shell: WINDOWS }).status === 0,
    60,
    'O MySQL'
  )
  log('banco', 'MySQL pronto na porta 3306.')
}

// ---------- Processos ----------
const filhos = []

function rodar(nome, comando, args, opcoes) {
  const filho = spawn(comando, args, { ...opcoes, shell: WINDOWS })
  filhos.push(filho)
  filho.stdout.on('data', (d) => log(nome, d))
  filho.stderr.on('data', (d) => log(nome, d))
  filho.on('exit', (codigo) => {
    if (!encerrando) {
      log('erro', `${nome} parou (código ${codigo}). Encerrando o resto.`)
      encerrar()
    }
  })
  return filho
}

let encerrando = false
function encerrar() {
  if (encerrando) return
  encerrando = true
  log('dev', 'Parando backend e front...')
  for (const f of filhos) {
    if (f.exitCode !== null) continue
    // No Windows, mata a árvore toda (o mvnw abre o java como filho)
    if (WINDOWS) spawnSync('taskkill', ['/pid', String(f.pid), '/T', '/F'], { stdio: 'ignore' })
    else f.kill('SIGTERM')
  }
  setTimeout(() => process.exit(0), 500)
}
process.on('SIGINT', encerrar)
process.on('SIGTERM', encerrar)

// ---------- Começo ----------
for (const [porta, quem] of [[8080, 'backend'], [5173, 'front']]) {
  if (await portaAberta(porta)) sair(`A porta ${porta} (${quem}) já está em uso. Feche o servidor antigo antes.`)
}

const javaHome = acharJava21()
if (!javaHome) sair('Não achei o Java 21. Instale um JDK 21 ou defina JAVA_HOME apontando para ele.')
log('dev', `Java 21: ${javaHome}`)

if (USAR_H2) log('banco', 'Usando H2 em memória (os dados somem quando o backend para).')
else await subirMysql()

const frontend = join(RAIZ, 'frontend')
if (!existsSync(join(frontend, 'node_modules'))) {
  log('front', 'Instalando dependências do front (só na primeira vez)...')
  const r = spawnSync('npm', ['install'], { cwd: frontend, stdio: 'inherit', shell: WINDOWS })
  if (r.status !== 0) sair('npm install do front falhou.')
}

const argsBackend = ['spring-boot:run']
if (USAR_H2) argsBackend.push('-Dspring-boot.run.profiles=h2')
rodar('backend', `"${join(RAIZ, 'backend', WINDOWS ? 'mvnw.cmd' : 'mvnw')}"`, argsBackend, {
  cwd: join(RAIZ, 'backend'),
  env: { ...process.env, JAVA_HOME: javaHome },
})

rodar('front', 'npm', ['run', 'dev', '--', '--port', '5173', '--strictPort'], { cwd: frontend })

await esperar(() => portaAberta(8080), 180, 'O backend')
log('dev', 'Tudo no ar! Front: http://localhost:5173 · API: http://localhost:8080 · Ctrl+C para parar.')
