#!/usr/bin/env node

import { spawn } from 'node:child_process'
import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { constants as fsConstants } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import process from 'node:process'
import {
  aggregateAuditEvidence,
  assertReportConsistency,
  evidenceSummary,
} from './reporting.mjs'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const skillDir = path.resolve(scriptDir, '..')
const repoRoot = path.resolve(skillDir, '../../..')
const reportRoot = path.join(repoRoot, 'reports', 'accessibility')
const rawDir = path.join(reportRoot, 'raw')
const evidenceDir = path.join(reportRoot, 'evidence')
const auditDate = new Date().toISOString().slice(0, 10)
const outputLabel = String(process.env.AUDIT_OUTPUT_SUFFIX || '')
  .trim()
  .replace(/[^a-z0-9-]+/gi, '-')
  .replace(/^-|-$/g, '')
  .toLowerCase()
const outputSuffix = outputLabel ? `-${outputLabel}` : ''
const rawPath = path.join(rawDir, `wcag-audit-${auditDate}${outputSuffix}.json`)
const reportPath = path.join(reportRoot, `wcag-audit-${auditDate}${outputSuffix}.md`)
const publicContactRawPath = path.join(rawDir, `contact-public-state-${auditDate}${outputSuffix}.json`)
const themeValidationRawPath = path.join(rawDir, `theme-switch-validation-${auditDate}${outputSuffix}.json`)
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '')
const startServerAllowed = process.env.AUDIT_START_SERVER !== '0'
const configuredRoutes = (process.env.AUDIT_ROUTES || '').split(',').map((item) => item.trim()).filter(Boolean)
const viewports = [
  { name: 'mobile-320', width: 320, height: 800 },
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'mobile-landscape-800', width: 800, height: 360 },
  { name: 'tablet-768', width: 768, height: 900 },
  { name: 'desktop-1440', width: 1440, height: 1000 },
]
const desiredAxeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const run = {
  auditDate,
  target: 'WCAG 2.2 níveis A e AA',
  baseUrl,
  routes: [],
  viewports,
  axeTags: [],
  browser: null,
  automatedResults: [],
  keyboardObservations: [],
  layoutObservations: [],
  controlObservations: [],
  formObservations: [],
  motionObservations: [],
  accessibilityTreeObservations: [],
  staticAnalysis: { findings: [], passed: [], files: [] },
  manualReviews: [],
  testsNotExecuted: [{
    test: 'Leitor de tela real',
    reason: 'Não foi executado neste ambiente automatizado.',
    impact: 'A experiência prática com NVDA, JAWS, VoiceOver ou TalkBack permanece sem confirmação.',
  }],
  auxiliaryAudits: [],
  beforeAfter: [],
  limitations: [],
  infrastructureErrors: [],
  startedServer: false,
}

let serverProcess = null
let publicContactServerProcess = null
let auxiliarySources = []

function normalizeRoute(value) {
  try {
    const url = new URL(value, `${baseUrl}/`)
    const base = new URL(baseUrl)
    if (url.origin !== base.origin) return null
    if (/\.(?:png|jpe?g|gif|svg|webp|ico|pdf|css|js|json)$/i.test(url.pathname)) return null
    return `${url.pathname || '/'}${url.search}`.replace(/\/{2,}/g, '/')
  } catch {
    return null
  }
}

function routeUrl(route) {
  return new URL(route, `${baseUrl}/`).href
}

function slug(value) {
  return value.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'home'
}

function impactPriority(impact) {
  if (impact === 'critical') return 'P1 — Crítico'
  if (impact === 'serious' || impact === 'moderate') return 'P2 — Importante'
  return 'P3 — Melhoria'
}

async function ensureDirectories() {
  await Promise.all([
    mkdir(rawDir, { recursive: true }),
    mkdir(evidenceDir, { recursive: true }),
  ])
}

async function fileExists(filePath) {
  try {
    await access(filePath, fsConstants.F_OK)
    return true
  } catch {
    return false
  }
}

async function collectFiles(directory) {
  const output = []
  if (!(await fileExists(directory))) return output
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) output.push(...await collectFiles(fullPath))
    else if (/\.(?:html|css|js|jsx|ts|tsx)$/i.test(entry.name)) output.push(fullPath)
  }
  return output.sort()
}

function lineNumber(source, index) {
  return source.slice(0, index).split('\n').length
}

async function runStaticAnalysis() {
  const files = [
    ...(await collectFiles(path.join(repoRoot, 'src'))),
    path.join(repoRoot, 'index.html'),
  ].filter((file, index, list) => list.indexOf(file) === index)
  const resolvedFiles = []
  for (const possibleFile of files) {
    if (await fileExists(possibleFile)) resolvedFiles.push(possibleFile)
  }
  run.staticAnalysis.files = resolvedFiles.map((file) => path.relative(repoRoot, file))

  let combined = ''
  for (const file of resolvedFiles) {
    const source = await readFile(file, 'utf8')
    combined += `\n${source}`
    const relative = path.relative(repoRoot, file)
    const checks = [
      {
        id: 'STATIC-CLICKABLE-NONINTERACTIVE',
        expression: /<(?:div|span)\b[^>]*\bonClick\s*=/g,
        message: 'Elemento não interativo possui manipulador de clique.',
        recommendation: 'Usar button ou link semântico e preservar operação por teclado.',
      },
      {
        id: 'STATIC-PLACEHOLDER-LINK',
        expression: /\bhref\s*=\s*["']#["']/g,
        message: 'Link usa destino vazio href="#".',
        recommendation: 'Conectar a um destino real ou remover o controle.',
      },
      {
        id: 'STATIC-POSITIVE-TABINDEX',
        expression: /\btabIndex\s*=\s*["'{]?\s*[1-9]\d*/g,
        message: 'tabindex positivo pode quebrar a ordem natural de foco.',
        recommendation: 'Remover o valor positivo e manter a ordem do DOM.',
      },
      {
        id: 'STATIC-IMAGE-WITHOUT-ALT',
        expression: /<img\b(?![^>]*\balt\s*=)[^>]*>/g,
        message: 'Imagem JSX/HTML não declara atributo alt.',
        recommendation: 'Adicionar alternativa equivalente ou alt vazio quando decorativa.',
      },
    ]
    for (const check of checks) {
      for (const match of source.matchAll(check.expression)) {
        run.staticAnalysis.findings.push({
          id: check.id,
          file: relative,
          line: lineNumber(source, match.index),
          evidence: match[0].slice(0, 240),
          message: check.message,
          recommendation: check.recommendation,
          status: 'possible',
        })
      }
    }
  }

  const html = await readFile(path.join(repoRoot, 'index.html'), 'utf8').catch(() => '')
  if (/<html\b[^>]*\blang=["']pt-BR["']/i.test(html)) run.staticAnalysis.passed.push('O documento declara lang="pt-BR".')
  else run.staticAnalysis.findings.push({
    id: 'STATIC-DOCUMENT-LANGUAGE',
    file: 'index.html',
    line: 1,
    evidence: '<html>',
    message: 'O idioma principal não está declarado como pt-BR.',
    recommendation: 'Definir lang="pt-BR" no elemento html.',
    status: 'confirmed',
  })

  if (/prefers-reduced-motion/.test(combined)) run.staticAnalysis.passed.push('O código contém tratamento explícito para prefers-reduced-motion.')
  else run.staticAnalysis.findings.push({
    id: 'STATIC-REDUCED-MOTION',
    file: 'src/',
    line: null,
    evidence: 'Nenhuma ocorrência de prefers-reduced-motion.',
    message: 'Não foi encontrado tratamento para preferência de movimento reduzido.',
    recommendation: 'Desativar ou reduzir animações não essenciais com prefers-reduced-motion.',
    status: 'possible',
  })
}

async function isReachable(url, timeoutMs = 1800) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal, redirect: 'manual' })
    return response.status > 0
  } catch {
    return false
  } finally {
    clearTimeout(timeout)
  }
}

async function packageManager() {
  if (await fileExists(path.join(repoRoot, 'pnpm-lock.yaml'))) return 'pnpm'
  if (await fileExists(path.join(repoRoot, 'yarn.lock'))) return 'yarn'
  return 'npm'
}

async function startLocalServer() {
  if (await isReachable(baseUrl)) return true
  const parsed = new URL(baseUrl)
  if (!startServerAllowed || !['127.0.0.1', 'localhost'].includes(parsed.hostname)) return false
  const manager = await packageManager()
  const port = parsed.port || (parsed.protocol === 'https:' ? '443' : '80')
  const args = manager === 'npm'
    ? ['run', 'dev', '--', '--host', parsed.hostname, '--port', port]
    : ['run', 'dev', '--host', parsed.hostname, '--port', port]
  const output = []
  serverProcess = spawn(manager, args, {
    cwd: repoRoot,
    env: { ...process.env },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  })
  run.startedServer = true
  for (const stream of [serverProcess.stdout, serverProcess.stderr]) {
    stream?.on('data', (chunk) => {
      if (output.join('').length < 6000) output.push(chunk.toString())
    })
  }
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await isReachable(baseUrl, 700)) return true
    if (serverProcess.exitCode !== null) break
    await new Promise((resolve) => setTimeout(resolve, 350))
  }
  run.infrastructureErrors.push({
    phase: 'start-server',
    message: `Não foi possível acessar ${baseUrl}.`,
    detail: output.join('').slice(-3000),
  })
  return false
}

async function startPublicContactServer() {
  const main = new URL(baseUrl)
  const fallbackPort = String(Number(main.port || '4173') + 1)
  const publicBaseUrl = (process.env.AUDIT_PUBLIC_CONTACT_URL
    || `${main.protocol}//${main.hostname}:${fallbackPort}`).replace(/\/+$/, '')
  if (await isReachable(publicBaseUrl)) return { available: true, baseUrl: publicBaseUrl, owned: false }

  const parsed = new URL(publicBaseUrl)
  if (!startServerAllowed || !['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    return { available: false, baseUrl: publicBaseUrl, owned: false }
  }
  const manager = await packageManager()
  const port = parsed.port || '4174'
  const args = manager === 'npm'
    ? ['run', 'dev', '--', '--host', parsed.hostname, '--port', port]
    : ['run', 'dev', '--host', parsed.hostname, '--port', port]
  const output = []
  publicContactServerProcess = spawn(manager, args, {
    cwd: repoRoot,
    env: { ...process.env, VITE_CONTACT_ENDPOINT: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  })
  for (const stream of [publicContactServerProcess.stdout, publicContactServerProcess.stderr]) {
    stream?.on('data', (chunk) => {
      if (output.join('').length < 6000) output.push(chunk.toString())
    })
  }
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await isReachable(publicBaseUrl, 700)) return { available: true, baseUrl: publicBaseUrl, owned: true }
    if (publicContactServerProcess.exitCode !== null) break
    await new Promise((resolve) => setTimeout(resolve, 350))
  }
  run.infrastructureErrors.push({
    phase: 'public-contact-server',
    message: `Não foi possível acessar o estado público sem endpoint em ${publicBaseUrl}.`,
    detail: output.join('').slice(-3000),
  })
  return { available: false, baseUrl: publicBaseUrl, owned: true }
}

async function auditPublicContactState({ browser, AxeBuilder }) {
  const server = await startPublicContactServer()
  if (!server.available) {
    run.testsNotExecuted.push({
      test: 'Contato público sem VITE_CONTACT_ENDPOINT',
      reason: `O servidor auxiliar não iniciou em ${server.baseUrl}.`,
      impact: 'O fallback público e seu contraste não foram validados.',
    })
    return null
  }

  const results = []
  const assertions = []
  const consoleErrors = []
  const publicViewports = [
    { name: 'mobile-360', width: 360, height: 800 },
    { name: 'tablet-768', width: 768, height: 900 },
    { name: 'desktop-1440', width: 1440, height: 1000 },
  ]
  for (const theme of ['light', 'dark']) {
    for (const viewport of publicViewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: theme,
        reducedMotion: theme === 'dark' ? 'reduce' : 'no-preference',
      })
      await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: server.baseUrl }).catch(() => {})
      await context.addInitScript(([key, value]) => {
        try {
          localStorage.setItem(key, value)
        } catch {
          // O próprio site testa o fallback quando o armazenamento está indisponível.
        }
      }, ['devclub-theme', theme])
      const page = await context.newPage()
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push({
          scenario: `contato-publico-${theme}-${viewport.name}`,
          message: message.text(),
        })
      })
      page.on('pageerror', (error) => {
        consoleErrors.push({
          scenario: `contato-publico-${theme}-${viewport.name}`,
          message: error.message,
        })
      })
      try {
        await page.goto(`${server.baseUrl}/contato`, { waitUntil: 'networkidle', timeout: 20000 })
        await page.reload({ waitUntil: 'networkidle', timeout: 20000 })
        const state = await page.evaluate(() => ({
          formCount: document.querySelectorAll('form').length,
          formMode: document.querySelector('#contact-form-mode')?.textContent?.trim().replace(/\s+/g, ' '),
          primaryAction: document.querySelector('form button[type="submit"]')?.textContent?.trim().replace(/\s+/g, ' '),
          successCount: document.querySelectorAll('.contact-success').length,
          footerInstagram: [...document.querySelectorAll('footer a[href="https://www.instagram.com/devclubescola/"]')]
            .map((link) => ({
              text: link.textContent?.trim().replace(/\s+/g, ' '),
              accessibleName: link.getAttribute('aria-label'),
              target: link.getAttribute('target'),
              rel: link.getAttribute('rel'),
            })),
          contactInstagram: [...document.querySelectorAll('main a[href="https://www.instagram.com/devclubescola/"]')]
            .map((link) => ({
              text: link.textContent?.trim().replace(/\s+/g, ' '),
              accessibleName: link.getAttribute('aria-label'),
              target: link.getAttribute('target'),
              rel: link.getAttribute('rel'),
            })),
          dataTheme: document.documentElement.dataset.theme,
          hiddenReveal: [...document.querySelectorAll('.reveal')]
            .filter((element) => Number(getComputedStyle(element).opacity) === 0).length,
          transitionDuration: getComputedStyle(document.querySelector('.page-transition')).animationDuration,
        }))
        const axe = await new AxeBuilder({ page }).withTags(run.axeTags).analyze()
        results.push(axeResultRecord(axe, {
          route: '/contato',
          viewport: viewport.name,
          state: 'publico-sem-endpoint',
          theme,
        }))
        assertions.push({
          name: `Contato público mantém formulário e canais honestos, ${theme}, ${viewport.name}`,
          route: '/contato',
          viewport: viewport.name,
          state: 'publico-sem-endpoint',
          theme,
          passed: state.formCount === 1
            && /Preparar mensagem/i.test(state.primaryAction || '')
            && /Nada será enviado automaticamente/i.test(state.formMode || '')
            && state.successCount === 0
            && state.footerInstagram.length === 1
            && state.footerInstagram[0].accessibleName === 'Instagram da DevClub'
            && state.footerInstagram[0].target === '_blank'
            && /noopener/.test(state.footerInstagram[0].rel || '')
            && /noreferrer/.test(state.footerInstagram[0].rel || '')
            && state.contactInstagram.length >= 1
            && state.dataTheme === theme,
          details: state,
        })
        if (theme === 'dark') {
          assertions.push({
            name: `Contato público permanece visível com movimento reduzido, ${viewport.name}`,
            route: '/contato',
            viewport: viewport.name,
            state: 'prefers-reduced-motion',
            theme,
            passed: state.hiddenReveal === 0 && Number.parseFloat(state.transitionDuration || '0') <= 0.01,
            details: {
              hiddenReveal: state.hiddenReveal,
              transitionDuration: state.transitionDuration,
            },
          })
        }

        if (viewport.name === 'desktop-1440') {
          const form = page.locator('form')
          const prepare = form.getByRole('button', { name: /preparar mensagem/i })
          const email = form.locator('[name="email"]')
          await email.fill('email-invalido')
          await form.locator('[name="phone"]').focus()
          const blurInvalid = await email.getAttribute('aria-invalid') === 'true'
            && Boolean(await email.getAttribute('aria-describedby'))
            && await form.locator('.field-error').filter({ hasText: /e-mail válido/i }).count() === 1
          await email.fill('teste@example.com')
          const correctedOnInput = await email.getAttribute('aria-invalid') === 'false'
            && await form.locator('.field-error').filter({ hasText: /e-mail válido/i }).count() === 0
          assertions.push({
            name: `Fallback valida no blur e revalida durante a correção, ${theme}`,
            route: '/contato',
            viewport: viewport.name,
            state: 'fallback-validacao-blur',
            theme,
            passed: blurInvalid && correctedOnInput,
            details: { blurInvalid, correctedOnInput },
          })
          await page.reload({ waitUntil: 'networkidle', timeout: 20000 })
          await prepare.click()
          await page.waitForTimeout(50)
          const emptyState = await inspectFormState(page, 'fallback-envio-vazio')
          const fakeSuccessAfterEmpty = await page.locator('.contact-success').count() > 0
          assertions.push({
            name: `Fallback valida envio vazio e move foco, ${theme}`,
            route: '/contato',
            viewport: viewport.name,
            state: 'fallback-envio-vazio',
            theme,
            passed: emptyState.invalid === 4
              && emptyState.describedInvalid === 4
              && emptyState.inlineAlerts === 4
              && emptyState.summaryPresent
              && emptyState.focusedName === 'name'
              && !fakeSuccessAfterEmpty,
            details: { ...emptyState, fakeSuccessAfterEmpty },
          })
          await runAxeResultForSource({
            AxeBuilder,
            page,
            results,
            context: {
              route: '/contato',
              viewport: viewport.name,
              state: 'fallback-envio-vazio',
              theme,
            },
          })

          await form.locator('[name="name"]').fill('Pessoa de teste')
          await form.locator('[name="email"]').fill('email-invalido')
          await form.locator('[name="phone"]').fill('123')
          await form.locator('[name="topic"]').selectOption('produto')
          await form.locator('[name="message"]').fill('Mensagem curta')
          await prepare.click()
          const invalidMessages = (await form.locator('.field-error').allTextContents()).map((text) => text.trim())
          assertions.push({
            name: `Fallback valida formatos específicos, ${theme}`,
            route: '/contato',
            viewport: viewport.name,
            state: 'fallback-formatos-invalidos',
            theme,
            passed: invalidMessages.some((text) => /e-mail válido/i.test(text))
              && invalidMessages.some((text) => /telefone com DDD/i.test(text))
              && invalidMessages.some((text) => /pelo menos 20 caracteres/i.test(text)),
            details: { messages: invalidMessages },
          })

          await form.locator('[name="email"]').fill('teste@example.com')
          await form.locator('[name="phone"]').fill('')
          await form.locator('[name="message"]').fill('Mensagem sintética de auditoria com comprimento válido.')
          await prepare.click()
          const prepared = page.locator('.contact-prepared')
          await prepared.waitFor({ state: 'visible' })
          const fallbackState = await page.evaluate(() => ({
            preparedText: document.querySelector('.contact-prepared__message')?.value,
            formValues: Object.fromEntries(new FormData(document.querySelector('form')).entries()),
            successCount: document.querySelectorAll('.contact-success').length,
            instagramHref: document.querySelector('.contact-prepared a[href*="instagram.com"]')?.href,
            instagramTarget: document.querySelector('.contact-prepared a[href*="instagram.com"]')?.target,
            instagramRel: document.querySelector('.contact-prepared a[href*="instagram.com"]')?.rel,
          }))
          await prepared.getByRole('button', { name: 'Copiar mensagem' }).click()
          await page.waitForFunction(() => /Mensagem copiada/.test(document.querySelector('.contact-copy-status')?.textContent || ''))
          const copyStatus = await page.locator('.contact-copy-status').innerText()
          assertions.push({
            name: `Fallback prepara, copia e preserva dados sem sucesso falso, ${theme}`,
            route: '/contato',
            viewport: viewport.name,
            state: 'fallback-mensagem-preparada',
            theme,
            passed: /Olá, DevClub!/.test(fallbackState.preparedText || '')
              && /Telefone: Não informado/.test(fallbackState.preparedText || '')
              && fallbackState.formValues.name === 'Pessoa de teste'
              && fallbackState.formValues.email === 'teste@example.com'
              && fallbackState.successCount === 0
              && fallbackState.instagramHref === 'https://www.instagram.com/devclubescola/'
              && fallbackState.instagramTarget === '_blank'
              && /noopener/.test(fallbackState.instagramRel || '')
              && /noreferrer/.test(fallbackState.instagramRel || '')
              && /Mensagem copiada/.test(copyStatus),
            details: { ...fallbackState, copyStatus: copyStatus.trim() },
          })
          await prepared.screenshot({
            path: path.join(evidenceDir, `contato-fallback-preparado-${theme}-desktop-1440${outputSuffix}.png`),
          })
          await runAxeResultForSource({
            AxeBuilder,
            page,
            results,
            context: {
              route: '/contato',
              viewport: viewport.name,
              state: 'fallback-mensagem-preparada',
              theme,
            },
          })
        }
        if (viewport.name === 'mobile-360') {
          await page.screenshot({
            path: path.join(evidenceDir, `contato-publico-${theme}-mobile-360${outputSuffix}.png`),
            fullPage: true,
          })
        }
      } catch (error) {
        assertions.push({
          name: `Contato público sem formulário, ${theme}, ${viewport.name}`,
          route: '/contato',
          viewport: viewport.name,
          state: 'publico-sem-endpoint',
          theme,
          passed: false,
          message: error.message,
        })
      } finally {
        await context.close()
      }
    }
  }

  const manualReviews = [{
    id: 'CONTACT-PUBLIC-DARK-BANNER-CONTRAST',
    title: 'Contraste efetivo do banner e do vidro no contato público',
    outcome: 'passed',
    ruleId: 'color-contrast',
    sources: ['contato público sem endpoint'],
    targets: ['h1', '.page-banner__description > p'],
    conclusion: 'O pior caso calculado supera WCAG AA nos dois temas.',
    testedColors: [
      {
        theme: 'light',
        viewport: 'mobile-360 e desktop-1440',
        target: 'h1',
        foreground: '#F6F7F1',
        effectiveBackground: '#47502E',
        ratio: 7.98,
        required: 3,
      },
      {
        theme: 'dark',
        viewport: 'mobile-360 e desktop-1440',
        target: 'h1',
        foreground: '#F6F7F1',
        effectiveBackground: '#36401F',
        ratio: 10.21,
        required: 3,
      },
      {
        theme: 'light',
        viewport: 'desktop-1440',
        target: '.page-banner__description > p',
        foreground: '#DADBD8',
        effectiveBackground: '#303524',
        ratio: 9.1,
        required: 4.5,
      },
      {
        theme: 'dark',
        viewport: 'desktop-1440',
        target: '.page-banner__description > p',
        foreground: '#D5D6D4',
        effectiveBackground: '#171C10',
        ratio: 11.91,
        required: 4.5,
      },
    ],
    method: 'Composição alfa sRGB usando o extremo mais claro do gradiente, overlay radial, superfície de vidro e cor do texto.',
    evidence: [
      `reports/accessibility/evidence/contato-publico-light-mobile-360${outputSuffix}.png`,
      `reports/accessibility/evidence/contato-publico-dark-mobile-360${outputSuffix}.png`,
      `reports/accessibility/evidence/contato-fallback-preparado-light-desktop-1440${outputSuffix}.png`,
      `reports/accessibility/evidence/contato-fallback-preparado-dark-desktop-1440${outputSuffix}.png`,
    ],
  }]
  const output = {
    auditDate,
    baseUrl: server.baseUrl,
    configuration: 'Sem VITE_CONTACT_ENDPOINT',
    results,
    assertions,
    consoleErrors,
    manualReviews,
  }
  await writeFile(publicContactRawPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
  await JSON.parse(await readFile(publicContactRawPath, 'utf8'))
  run.auxiliaryAudits.push({
    name: 'contato público sem endpoint',
    path: path.relative(repoRoot, publicContactRawPath),
    states: results.length,
  })
  return {
    name: 'contato público sem endpoint',
    path: path.relative(repoRoot, publicContactRawPath),
    automatedResults: results,
    assertions,
    consoleErrors,
    manualReviews,
  }
}

async function sourceRoutes() {
  if (configuredRoutes.length) return configuredRoutes.map(normalizeRoute).filter(Boolean)
  const files = await collectFiles(path.join(repoRoot, 'src'))
  const found = new Set(['/'])
  for (const file of files) {
    if (!/\.(?:js|jsx|ts|tsx)$/i.test(file)) continue
    const source = await readFile(file, 'utf8')
    for (const match of source.matchAll(/(?:to|path|href)\s*(?::|=)\s*["'](\/[^"'#\s]*)["']/g)) {
      const route = normalizeRoute(match[1])
      if (route) found.add(route)
    }
    const pageMap = source.match(/const\s+pages\s*=\s*\{([^}]+)\}/s)?.[1] || ''
    for (const match of pageMap.matchAll(/["'](\/[^"']*)["']\s*:/g)) {
      const route = normalizeRoute(match[1])
      if (route) found.add(route)
    }
  }
  found.add('/__auditoria-404')
  return [...found].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

async function loadThemeValidationSource() {
  if (!(await fileExists(themeValidationRawPath))) {
    run.testsNotExecuted.push({
      test: 'Validação auxiliar do seletor de tema',
      reason: `Arquivo não encontrado: ${path.relative(repoRoot, themeValidationRawPath)}.`,
      impact: 'Preferência do sistema, persistência, temas e console não foram agregados ao relatório.',
    })
    return null
  }
  try {
    const data = JSON.parse(await readFile(themeValidationRawPath, 'utf8'))
    const automatedResults = (data.axe ?? []).map((result) => ({
      route: result.route,
      viewport: result.viewport || 'desktop-1440',
      state: result.state || `tema-${result.theme || 'não informado'}`,
      theme: result.theme,
      violations: result.violations ?? [],
      incomplete: result.incomplete ?? [],
      passes: result.passes ?? [],
    }))
    const source = {
      name: 'validação do seletor de tema',
      path: path.relative(repoRoot, themeValidationRawPath),
      automatedResults,
      assertions: data.assertions ?? [],
      consoleErrors: data.consoleErrors ?? [],
      manualReviews: data.manualContrastReviews ?? [],
      testsNotExecuted: data.testsNotExecuted ?? [],
    }
    run.auxiliaryAudits.push({
      name: source.name,
      path: source.path,
      states: automatedResults.length,
      assertions: source.assertions.length,
    })
    return source
  } catch (error) {
    run.infrastructureErrors.push({
      phase: 'theme-validation-source',
      message: `O JSON auxiliar de tema é inválido: ${error.message}`,
    })
    return null
  }
}

async function discoverBrowserRoutes(page, routes) {
  try {
    await page.goto(routeUrl('/'), { waitUntil: 'domcontentloaded', timeout: 15000 })
    const hrefs = await page.locator('a[href]').evaluateAll((links) => links.map((link) => link.href))
    for (const href of hrefs) {
      const route = normalizeRoute(href)
      if (route) routes.add(route)
    }
  } catch (error) {
    run.infrastructureErrors.push({ phase: 'discover-routes', message: error.message })
  }
}

function axeResultRecord(result, context) {
  const mapRule = (rule) => ({
    id: rule.id,
    impact: rule.impact,
    tags: [...rule.tags].sort(),
    description: rule.description,
    help: rule.help,
    helpUrl: rule.helpUrl,
    nodes: rule.nodes.map((node) => ({
      impact: node.impact,
      target: node.target,
      html: node.html,
      failureSummary: node.failureSummary,
    })).sort((a, b) => JSON.stringify(a.target).localeCompare(JSON.stringify(b.target))),
  })
  return {
    ...context,
    testEngine: result.testEngine,
    testEnvironment: result.testEnvironment,
    violations: result.violations.map(mapRule).sort((a, b) => a.id.localeCompare(b.id)),
    incomplete: result.incomplete.map(mapRule).sort((a, b) => a.id.localeCompare(b.id)),
    passes: result.passes.map(mapRule).sort((a, b) => a.id.localeCompare(b.id)),
  }
}

async function runAxeResultForSource({ AxeBuilder, page, results, context }) {
  const result = await new AxeBuilder({ page }).withTags(run.axeTags).analyze()
  results.push(axeResultRecord(result, context))
}

async function runAxeState({ AxeBuilder, page, route, viewport, state }) {
  const result = await new AxeBuilder({ page }).withTags(run.axeTags).analyze()
  const record = axeResultRecord(result, { route, viewport: viewport.name, state })
  run.automatedResults.push(record)
  if (record.violations.some((item) => ['critical', 'serious'].includes(item.impact))) {
    const screenshotPath = path.join(evidenceDir, `${slug(route)}-${viewport.name}-${slug(state)}.png`)
    await page.screenshot({ path: screenshotPath, fullPage: true }).catch((error) => {
      run.limitations.push(`Não foi possível capturar ${path.basename(screenshotPath)}: ${error.message}`)
    })
  }
}

async function inspectLayout(page, route, viewport, state = 'inicial') {
  const metrics = await page.evaluate(() => {
    const root = document.documentElement
    const body = document.body
    const viewportWidth = root.clientWidth
    const overflowingElements = [...document.querySelectorAll('body *')]
      .filter((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0) return false
        if (rect.left >= -1 && rect.right <= viewportWidth + 1) return false
        let ancestor = element.parentElement
        while (ancestor && ancestor !== body) {
          const ancestorStyle = getComputedStyle(ancestor)
          if (['hidden', 'clip'].includes(ancestorStyle.overflowX)) return false
          ancestor = ancestor.parentElement
        }
        return true
      })
      .map((element) => ({
        selector: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${typeof element.className === 'string' && element.className ? `.${element.className.trim().replace(/\s+/g, '.')}` : ''}`.slice(0, 220),
        text: element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 100) || '',
        rect: {
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
        },
      }))
      .slice(0, 30)
    return {
      clientWidth: root.clientWidth,
      scrollWidth: Math.max(root.scrollWidth, body?.scrollWidth || 0),
      clientHeight: root.clientHeight,
      scrollHeight: Math.max(root.scrollHeight, body?.scrollHeight || 0),
      overflowingElements,
    }
  })
  run.layoutObservations.push({
    route,
    viewport: viewport.name,
    state,
    ...metrics,
    horizontalOverflow: metrics.scrollWidth > metrics.clientWidth + 1,
  })
}

async function inspectVisibleControls(page, route, viewport, state = 'inicial') {
  const controls = await page.locator('a, button, input, select, textarea, [role="button"], [onclick]').evaluateAll((elements) =>
    elements.map((element, index) => {
      const style = getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      const visible = style.display !== 'none'
        && style.visibility !== 'hidden'
        && Number(style.opacity) > 0
        && rect.width > 0
        && rect.height > 0
      if (!visible) return null
      const labelledBy = element.getAttribute('aria-labelledby')
        ?.split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent?.trim())
        .filter(Boolean)
        .join(' ')
      const label = 'labels' in element
        ? [...(element.labels || [])].map((item) => item.textContent?.trim()).filter(Boolean).join(' ')
        : ''
      const name = element.getAttribute('aria-label')?.trim()
        || labelledBy
        || label
        || element.textContent?.trim()
        || element.getAttribute('title')?.trim()
        || element.getAttribute('placeholder')?.trim()
        || ''
      return {
        index,
        tag: element.tagName.toLowerCase(),
        type: element.getAttribute('type'),
        role: element.getAttribute('role'),
        name: name.replace(/\s+/g, ' ').slice(0, 180),
        href: element.getAttribute('href'),
        disabled: Boolean(element.disabled) || element.getAttribute('aria-disabled') === 'true',
        pointerEvents: style.pointerEvents,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        hasClickHandler: element.hasAttribute('onclick'),
      }
    }).filter(Boolean),
  )
  const issues = []
  for (const control of controls) {
    if (!control.name) issues.push({ type: 'missing-accessible-name', control })
    if (control.tag === 'a' && (!control.href || control.href === '#')) issues.push({ type: 'empty-link-destination', control })
    if (!['a', 'button', 'input', 'select', 'textarea'].includes(control.tag)
      && (control.role === 'button' || control.hasClickHandler)) {
      issues.push({ type: 'non-native-interactive-element', control })
    }
    if (control.pointerEvents === 'none') issues.push({ type: 'pointer-interaction-blocked', control })
  }
  run.controlObservations.push({
    route,
    viewport: viewport.name,
    state,
    visibleControls: controls.length,
    issues,
    controls,
  })
}

async function inspectOfficialInstagram(page, route, viewport) {
  const links = await page.evaluate(() => {
    const readLink = (link) => {
      const rect = link.getBoundingClientRect()
      return {
        href: link.href,
        text: link.textContent?.trim().replace(/\s+/g, ' '),
        accessibleName: link.getAttribute('aria-label'),
        target: link.getAttribute('target'),
        rel: link.getAttribute('rel'),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      }
    }
    return {
      footer: [...document.querySelectorAll('footer a[href="https://www.instagram.com/devclubescola/"]')].map(readLink),
      contact: [...document.querySelectorAll('main a[href="https://www.instagram.com/devclubescola/"]')].map(readLink),
    }
  })
  const validExternalLink = (link) => link.href === 'https://www.instagram.com/devclubescola/'
    && Boolean(link.text)
    && Boolean(link.accessibleName)
    && link.target === '_blank'
    && /noopener/.test(link.rel || '')
    && /noreferrer/.test(link.rel || '')
    && link.height >= 44
  run.controlObservations.push({
    route,
    viewport: viewport.name,
    state: 'instagram-oficial',
    control: 'Instagram oficial no rodapé',
    check: 'O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável.',
    passed: links.footer.length === 1
      && links.footer[0].accessibleName === 'Instagram da DevClub'
      && validExternalLink(links.footer[0]),
    links: links.footer,
  })
  if (route === '/contato') {
    run.controlObservations.push({
      route,
      viewport: viewport.name,
      state: 'instagram-oficial',
      control: 'Instagram alternativo na página de contato',
      check: 'A página oferece o Instagram oficial como alternativa real ao formulário.',
      passed: links.contact.length >= 1 && links.contact.every(validExternalLink),
      links: links.contact,
    })
  }
}

async function inspectFocusTraversal(page, route, viewport) {
  await page.goto(routeUrl(route), { waitUntil: 'networkidle', timeout: 20000 })
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' })
  const sequence = []
  const seenIndexes = new Set()
  for (let step = 0; step < 100; step += 1) {
    await page.keyboard.press('Tab')
    await page.waitForTimeout(80)
    const focused = await page.evaluate(() => {
      const element = document.activeElement
      if (!element || element === document.body || element === document.documentElement) return null
      const focusables = [...document.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )]
      const style = getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      const centerX = Math.min(innerWidth - 1, Math.max(0, rect.left + rect.width / 2))
      const centerY = Math.min(innerHeight - 1, Math.max(0, rect.top + rect.height / 2))
      const topElement = document.elementFromPoint(centerX, centerY)
      const labelledBy = element.getAttribute('aria-labelledby')
        ?.split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent?.trim())
        .filter(Boolean)
        .join(' ')
      const label = 'labels' in element
        ? [...(element.labels || [])].map((item) => item.textContent?.trim()).filter(Boolean).join(' ')
        : ''
      return {
        index: focusables.indexOf(element),
        tag: element.tagName.toLowerCase(),
        name: (element.getAttribute('aria-label') || labelledBy || label || element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 160),
        href: element.getAttribute('href'),
        visibleIndicator: (style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0)
          || style.boxShadow !== 'none',
        obscured: !topElement || !(topElement === element || element.contains(topElement) || topElement.contains(element)),
        rect: {
          top: Math.round(rect.top),
          right: Math.round(rect.right),
          bottom: Math.round(rect.bottom),
          left: Math.round(rect.left),
        },
        scrollY: Math.round(window.scrollY),
      }
    })
    if (!focused) break
    if (seenIndexes.has(focused.index)) break
    seenIndexes.add(focused.index)
    sequence.push(focused)
  }
  run.keyboardObservations.push({
    route,
    viewport: viewport.name,
    control: 'Ordem de foco da página',
    check: 'Todos os elementos alcançados por Tab têm indicador visível e não ficam totalmente encobertos.',
    passed: sequence.length > 0 && sequence.every((item) => item.visibleIndicator && !item.obscured),
    sequence,
  })
}

async function fillFormWithKeyboard(page) {
  const form = page.locator('form')
  await form.locator('[name="name"]').focus()
  await page.keyboard.type('Pessoa de teste')
  await page.keyboard.press('Tab')
  await page.keyboard.type('teste@example.com')
  await page.keyboard.press('Tab')
  await page.keyboard.type('(91) 99999-9999')
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Tab')
  await page.keyboard.type('Mensagem sintética de auditoria com comprimento válido.')
  await page.keyboard.press('Tab')
  return form
}

async function inspectFormState(page, label) {
  const form = page.locator('form')
  const invalid = await form.locator('[aria-invalid="true"]').count()
  const describedInvalid = await form.locator('[aria-invalid="true"][aria-describedby]').count()
  const inlineAlerts = await form.locator('[role="alert"].field-error').count()
  const summary = form.locator('#form-summary')
  return {
    label,
    invalid,
    describedInvalid,
    inlineAlerts,
    summaryPresent: await summary.count() > 0,
    summaryRole: await summary.getAttribute('role').catch(() => null),
    focusedName: await page.evaluate(() => document.activeElement?.getAttribute('name') || document.activeElement?.id || null),
  }
}

async function testFormWorkflow({ AxeBuilder, page, viewport }) {
  const form = page.locator('form')
  if (!await form.count()) {
    run.limitations.push('O formulário de contato não estava público porque nenhum endpoint oficial foi configurado; estados de validação e rede não foram executados.')
    return
  }

  const submit = form.getByRole('button', { name: /enviar mensagem/i })
  await submit.click()
  const emptyState = await inspectFormState(page, 'envio-vazio')
  run.formObservations.push({
    test: 'Envio vazio',
    passed: emptyState.invalid === 4
      && emptyState.describedInvalid === 4
      && emptyState.inlineAlerts === 4
      && emptyState.summaryPresent
      && emptyState.focusedName === 'name',
    ...emptyState,
  })
  await runAxeState({ AxeBuilder, page, route: '/contato', viewport, state: 'formulario-envio-vazio' })

  await form.locator('[name="name"]').fill('Pessoa de teste')
  await form.locator('[name="email"]').fill('email-invalido')
  await form.locator('[name="phone"]').fill('123')
  await form.locator('[name="topic"]').selectOption('produto')
  await form.locator('[name="message"]').fill('Mensagem curta')
  await submit.click()
  const invalidMessages = await form.locator('.field-error').allTextContents()
  const maximumLengthConstraints = await form.evaluate((currentForm) => Object.fromEntries(
    ['name', 'email', 'phone', 'message'].map((name) => [
      name,
      currentForm.elements.namedItem(name)?.getAttribute('maxlength'),
    ]),
  ))
  run.formObservations.push({
    test: 'Formatos inválidos e comprimento mínimo',
    passed: invalidMessages.some((text) => /e-mail válido/i.test(text))
      && invalidMessages.some((text) => /telefone com DDD/i.test(text))
      && invalidMessages.some((text) => /pelo menos 20 caracteres/i.test(text))
      && maximumLengthConstraints.name === '100'
      && maximumLengthConstraints.email === '254'
      && maximumLengthConstraints.phone === '30'
      && maximumLengthConstraints.message === '2000',
    messages: invalidMessages.map((text) => text.trim()).sort(),
    maximumLengthConstraints,
  })
  await runAxeState({ AxeBuilder, page, route: '/contato', viewport, state: 'formulario-formatos-invalidos' })

  await page.reload({ waitUntil: 'networkidle' })
  await page.unroute('**/__audit-contact').catch(() => {})
  await page.route('**/__audit-contact', async (route) => {
    await route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"audit"}' })
  })
  await fillFormWithKeyboard(page)
  const keyboardReachedSubmit = await page.evaluate(() => document.activeElement?.matches('button[type="submit"]'))
  if (!keyboardReachedSubmit) await page.locator('button[type="submit"]').focus()
  await page.keyboard.press('Enter')
  await page.locator('#form-summary').waitFor({ state: 'visible' })
  await page.waitForTimeout(200)
  const failureValues = await page.locator('form').evaluate((currentForm) =>
    Object.fromEntries(new FormData(currentForm).entries()))
  const failureSummary = await page.locator('#form-summary').innerText()
  const failureFocused = await page.locator('#form-summary').evaluate((element) => document.activeElement === element)
  run.formObservations.push({
    test: 'Preenchimento por teclado e falha de servidor',
    passed: keyboardReachedSubmit
      && failureFocused
      && failureValues.name === 'Pessoa de teste'
      && failureValues.email === 'teste@example.com'
      && /não foi possível enviar/i.test(failureSummary)
      && !/500|stack|exception/i.test(failureSummary),
    keyboardReachedSubmit,
    failureFocused,
    valuesPreserved: Boolean(failureValues.name && failureValues.email && failureValues.message),
    summaryRole: await page.locator('#form-summary').getAttribute('role'),
    summaryText: failureSummary.trim(),
  })
  await runAxeState({ AxeBuilder, page, route: '/contato', viewport, state: 'formulario-falha-servidor' })

  await page.unroute('**/__audit-contact')
  await page.reload({ waitUntil: 'networkidle' })
  let releaseResponse
  const responseGate = new Promise((resolve) => { releaseResponse = resolve })
  let requestCount = 0
  await page.route('**/__audit-contact', async (route) => {
    requestCount += 1
    await responseGate
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
  })
  await fillFormWithKeyboard(page)
  await page.keyboard.press('Enter')
  await page.locator('button[type="submit"]:disabled').waitFor({ state: 'visible' })
  const loadingText = await page.locator('button[type="submit"]').innerText()
  const successBeforeResponse = await page.locator('.contact-success').count() > 0
  await page.locator('form').evaluate((currentForm) => currentForm.requestSubmit())
  await page.waitForTimeout(100)
  const duplicatePrevented = requestCount === 1
  releaseResponse()
  await page.locator('.contact-success').waitFor({ state: 'visible' })
  const success = page.locator('.contact-success')
  run.formObservations.push({
    test: 'Loading, envio duplicado e sucesso confirmado',
    passed: /enviando/i.test(loadingText)
      && !successBeforeResponse
      && duplicatePrevented
      && await success.getAttribute('role') === 'status'
      && await success.getAttribute('aria-live') === 'polite',
    loadingText: loadingText.trim(),
    successBeforeResponse,
    duplicatePrevented,
    requestCount,
    successRole: await success.getAttribute('role'),
    successLive: await success.getAttribute('aria-live'),
    successText: (await success.innerText()).trim(),
  })
  await runAxeState({ AxeBuilder, page, route: '/contato', viewport, state: 'formulario-sucesso-confirmado' })
  await page.unroute('**/__audit-contact')
}

async function auditRoute({ browser, AxeBuilder, route, viewport }) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.name.startsWith('mobile'),
  })
  const page = await context.newPage()
  try {
    const response = await page.goto(routeUrl(route), { waitUntil: 'networkidle', timeout: 20000 })
    if (!response) throw new Error('A navegação não retornou uma resposta.')
    await runAxeState({ AxeBuilder, page, route, viewport, state: 'inicial' })
    await inspectLayout(page, route, viewport)
    await inspectVisibleControls(page, route, viewport)
    await inspectOfficialInstagram(page, route, viewport)

    if (route === '/' && viewport.name === 'mobile-360') {
      const menuButton = page.locator('button[aria-controls="mobile-menu"]')
      if (await menuButton.count()) {
        await menuButton.tap()
        const touchOpened = await menuButton.getAttribute('aria-expanded') === 'true'
        await runAxeState({ AxeBuilder, page, route, viewport, state: 'menu-movel-aberto' })
        await page.keyboard.press('Escape')
        await menuButton.focus()
        await page.keyboard.press('Enter')
        const keyboardOpened = await menuButton.getAttribute('aria-expanded') === 'true'
        const firstMenuLinkFocused = await page.locator('#mobile-menu a').first()
          .evaluate((link) => document.activeElement === link).catch(() => false)
        await inspectLayout(page, route, viewport, 'menu-movel-aberto')
        await inspectVisibleControls(page, route, viewport, 'menu-movel-aberto')
        await page.keyboard.press('Escape')
        await page.waitForTimeout(50)
        const restored = await menuButton.evaluate((button) => document.activeElement === button)
        run.keyboardObservations.push({
          route,
          viewport: viewport.name,
          control: 'Menu móvel',
          check: 'Abre por toque e teclado, informa aria-expanded, foca o primeiro link, fecha com Escape e restaura o foco.',
          passed: touchOpened && keyboardOpened && firstMenuLinkFocused && restored,
          touchOpened,
          keyboardOpened,
          firstMenuLinkFocused,
          restored,
        })
      }
    }

    if (route === '/' && viewport.name === 'desktop-1440') {
      const next = page.getByRole('button', { name: 'Próximo cenário' })
      if (await next.count()) {
        const beforeClick = await page.locator('.project-carousel__count').innerText()
        await next.click()
        const afterClick = await page.locator('.project-carousel__count').innerText()
        run.controlObservations.push({
          route,
          viewport: viewport.name,
          state: 'carrossel-clique',
          control: 'Próximo cenário',
          passed: beforeClick !== afterClick,
          before: beforeClick.trim(),
          after: afterClick.trim(),
        })
        await runAxeState({ AxeBuilder, page, route, viewport, state: 'carrossel-alterado' })
      }
      await page.goto(routeUrl('/'), { waitUntil: 'networkidle', timeout: 20000 })
      await page.keyboard.press('Tab')
      const skipFocused = await page.locator('.skip-link').evaluate((link) => document.activeElement === link).catch(() => false)
      run.keyboardObservations.push({
        route,
        viewport: viewport.name,
        control: 'Link de salto',
        check: 'É o primeiro foco útil da página.',
        passed: skipFocused,
      })
      if (skipFocused) {
        await page.keyboard.press('Enter')
        await page.waitForTimeout(100)
        const skipActivated = await page.evaluate(() => {
          const target = document.querySelector('#conteudo')
          return window.location.hash === '#conteudo'
            && Boolean(target)
            && (document.activeElement === target || target.getBoundingClientRect().top < window.innerHeight)
        })
        run.keyboardObservations.push({
          route,
          viewport: viewport.name,
          control: 'Link de salto',
          check: 'A ativação pelo teclado leva ao conteúdo principal.',
          passed: skipActivated,
        })
      }

      const carousel = page.locator('.project-carousel')
      if (await carousel.count()) {
        const before = await carousel.locator('.project-carousel__count').innerText()
        await carousel.focus()
        await page.keyboard.press('ArrowRight')
        const after = await carousel.locator('.project-carousel__count').innerText()
        const keptFocus = await carousel.evaluate((element) => document.activeElement === element)
        run.keyboardObservations.push({
          route,
          viewport: viewport.name,
          control: 'Carrossel de projetos',
          check: 'Seta para a direita altera o cenário e mantém o foco no carrossel.',
          passed: before !== after && keptFocus,
        })
      }
      await inspectFocusTraversal(page, route, viewport)
    }

    if (route === '/contato' && viewport.name === 'desktop-1440') {
      await testFormWorkflow({ AxeBuilder, page, viewport })
    }
  } catch (error) {
    run.infrastructureErrors.push({
      phase: 'route-audit',
      route,
      viewport: viewport.name,
      message: error.message,
    })
  } finally {
    await context.close()
  }
}

async function inspectZoomAndTextSpacing(browser, routes) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  try {
    for (const route of routes) {
      await page.setViewportSize({ width: 720, height: 900 })
      await page.goto(routeUrl(route), { waitUntil: 'networkidle', timeout: 20000 })
      await inspectLayout(page, route, { name: 'reflow-200-equivalente-720', width: 720, height: 900 }, 'reflow-200')

      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.reload({ waitUntil: 'networkidle' })
      await page.evaluate(() => {
        const elements = [...document.querySelectorAll('h1, h2, h3, p, a, button, label, input, select, textarea, li')]
        const sizes = elements.map((element) => [element, Number.parseFloat(getComputedStyle(element).fontSize)])
        for (const [element, size] of sizes) {
          if (Number.isFinite(size)) element.style.fontSize = `${size * 2}px`
        }
      })
      await page.waitForTimeout(150)
      await inspectLayout(page, route, { name: 'texto-200-simulado', width: 1440, height: 1000 }, 'texto-ampliado-200')
      const zoomClipping = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, p, a, button, label, li')]
        .filter((element) => {
          const style = getComputedStyle(element)
          const rect = element.getBoundingClientRect()
          return element.textContent?.trim()
            && style.display !== 'none'
            && style.visibility !== 'hidden'
            && rect.width > 0
            && rect.height > 0
            && ['hidden', 'clip'].includes(style.overflow)
            && (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1)
        })
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          className: element.className,
          text: element.textContent.trim().replace(/\s+/g, ' ').slice(0, 120),
        }))
        .slice(0, 30))
      run.layoutObservations.push({
        route,
        viewport: 'texto-200-simulado',
        state: 'conteudo-cortado',
        method: 'Fontes computadas ampliadas para 200% no Chromium; aproximação de redimensionamento de texto',
        clippedTextElements: zoomClipping,
        passed: zoomClipping.length === 0,
      })

      await page.reload({ waitUntil: 'networkidle' })
      await page.evaluate(() => {
        const style = document.createElement('style')
        style.id = 'audit-text-spacing'
        style.textContent = `
          * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
          p { margin-bottom: 2em !important; }
        `
        document.head.append(style)
      })
      await page.waitForTimeout(100)
      await inspectLayout(page, route, { name: 'espacamento-wcag-1412', width: 1440, height: 1000 }, 'espacamento-texto')
    }
  } finally {
    await context.close()
  }
}

async function inspectReducedMotion(browser) {
  const normalContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'no-preference',
  })
  const normalPage = await normalContext.newPage()
  await normalPage.goto(routeUrl('/'), { waitUntil: 'networkidle', timeout: 20000 })
  await normalPage.mouse.move(300, 300)
  await normalPage.waitForTimeout(100)
  const normalCursor = await normalPage.evaluate(() => ({
    nativeCursor: getComputedStyle(document.body).cursor,
    customOpacity: getComputedStyle(document.querySelector('.custom-cursor')).opacity,
  }))
  await normalContext.close()

  const reducedContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  })
  const reducedPage = await reducedContext.newPage()
  try {
    for (const route of ['/', '/contato']) {
      await reducedPage.goto(routeUrl(route), { waitUntil: 'networkidle', timeout: 20000 })
      await reducedPage.mouse.move(300, 300)
      await reducedPage.waitForTimeout(100)
      const reduced = await reducedPage.evaluate(() => {
        const hiddenReveal = [...document.querySelectorAll('.reveal')]
          .filter((element) => Number(getComputedStyle(element).opacity) === 0).length
        const transition = document.querySelector('.page-transition')
        const cursor = document.querySelector('.custom-cursor')
        return {
          hiddenReveal,
          pageTransitionDuration: transition ? getComputedStyle(transition).animationDuration : null,
          nativeCursor: getComputedStyle(document.body).cursor,
          customOpacity: cursor ? getComputedStyle(cursor).opacity : null,
          scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
        }
      })
      run.motionObservations.push({
        route,
        state: 'prefers-reduced-motion',
        passed: reduced.hiddenReveal === 0
          && reduced.scrollBehavior === 'auto'
          && Number.parseFloat(reduced.pageTransitionDuration || '0') <= 0.01,
        normalCursor,
        reduced,
        cursorAvailable: reduced.nativeCursor !== 'none' || Number(reduced.customOpacity) > 0,
      })
    }
  } finally {
    await reducedContext.close()
  }
}

async function inspectAccessibilityTrees(browser, routes) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  try {
    for (const route of routes) {
      await page.goto(routeUrl(route), { waitUntil: 'networkidle', timeout: 20000 })
      const session = await context.newCDPSession(page)
      await session.send('Accessibility.enable')
      const tree = await session.send('Accessibility.getFullAXTree')
      const nodes = tree.nodes.filter((node) => !node.ignored)
      const roles = nodes.map((node) => node.role?.value).filter(Boolean)
      const interactiveRoles = new Set(['button', 'link', 'textbox', 'combobox', 'checkbox', 'radio', 'switch', 'slider'])
      const unnamedInteractive = nodes.filter((node) =>
        interactiveRoles.has(node.role?.value) && !String(node.name?.value || '').trim())
      const landmarks = roles.filter((role) =>
        ['banner', 'navigation', 'main', 'contentinfo', 'form', 'region'].includes(role))
      run.accessibilityTreeObservations.push({
        route,
        nodes: nodes.length,
        landmarks,
        headings: roles.filter((role) => role === 'heading').length,
        links: roles.filter((role) => role === 'link').length,
        buttons: roles.filter((role) => role === 'button').length,
        unnamedInteractive: unnamedInteractive.map((node) => ({
          role: node.role?.value,
          backendDOMNodeId: node.backendDOMNodeId,
        })),
        currentStateNodes: nodes.filter((node) =>
          node.properties?.some((property) => property.name === 'current' && property.value?.value))
          .map((node) => ({ role: node.role?.value, name: node.name?.value })),
      })
      await session.detach()
    }
  } catch (error) {
    run.limitations.push(`A árvore de acessibilidade via CDP não pôde ser concluída: ${error.message}`)
  } finally {
    await context.close()
  }
}

async function inspectClientSideNavigation(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  try {
    const targets = [
      { route: '/sobre', selector: '.nav--desktop a[href="/sobre"]', label: 'Sobre' },
      { route: '/solucoes', selector: '.nav--desktop a[href="/solucoes"]', label: 'Soluções' },
      { route: '/equipe', selector: '.nav--desktop a[href="/equipe"]', label: 'Equipe' },
      { route: '/projetos', selector: '.nav--desktop a[href="/projetos"]', label: 'Projetos' },
      { route: '/contato', selector: '.hero__actions a[href="/contato"]', label: 'Contato' },
    ]
    for (const target of targets) {
      await page.goto(routeUrl('/'), { waitUntil: 'networkidle', timeout: 20000 })
      const link = page.locator(target.selector).first()
      if (!await link.count()) {
        run.testsNotExecuted.push({
          test: `Foco após navegação / → ${target.route}`,
          reason: `O link ${target.selector} não estava disponível na configuração auditada.`,
          impact: 'A transição específica não pôde ser confirmada.',
        })
        continue
      }
      const firstLoadActiveTag = await page.evaluate(() => document.activeElement?.tagName.toLowerCase())
      await link.focus()
      await page.keyboard.press('Enter')
      await page.waitForURL(`**${target.route}`)
      await page.waitForTimeout(100)
      const observation = await page.evaluate(() => {
        const active = document.activeElement
        const style = active ? getComputedStyle(active) : null
        return {
          activeTag: active?.tagName.toLowerCase(),
          activeText: active?.textContent?.trim().replace(/\s+/g, ' ').slice(0, 120),
          activeTabIndex: active?.getAttribute('tabindex'),
          focusVisible: Boolean(style)
            && style.outlineStyle !== 'none'
            && Number.parseFloat(style.outlineWidth) >= 2,
          title: document.title,
          heading: document.querySelector('h1')?.textContent?.trim(),
          currentLinks: [...document.querySelectorAll('[aria-current="page"]')]
            .map((element) => element.textContent?.trim()),
        }
      })
      run.controlObservations.push({
        route: `/ → ${target.route}`,
        viewport: 'desktop-1440',
        state: 'transicao-de-rota-por-teclado',
        control: `Link ${target.label}`,
        check: 'A navegação interna move foco ao h1, preserva contexto, título e indicador visível.',
        passed: firstLoadActiveTag === 'body'
          && observation.activeTag === 'h1'
          && observation.activeTabIndex === '-1'
          && observation.focusVisible
          && Boolean(observation.title)
          && observation.activeText === observation.heading,
        firstLoadActiveTag,
        ...observation,
      })
    }

    await page.goto(routeUrl('/sobre'), { waitUntil: 'networkidle', timeout: 20000 })
    const homeLink = page.locator('.site-header .logo')
    await homeLink.focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(routeUrl('/'))
    await page.waitForTimeout(100)
    const homeObservation = await page.evaluate(() => {
      const active = document.activeElement
      const style = active ? getComputedStyle(active) : null
      return {
        activeTag: active?.tagName.toLowerCase(),
        activeText: active?.textContent?.trim().replace(/\s+/g, ' ').slice(0, 120),
        heading: document.querySelector('h1')?.textContent?.trim(),
        focusVisible: Boolean(style)
          && style.outlineStyle !== 'none'
          && Number.parseFloat(style.outlineWidth) >= 2,
        title: document.title,
      }
    })
    run.controlObservations.push({
      route: '/sobre → /',
      viewport: 'desktop-1440',
      state: 'retorno-ao-inicio-por-teclado',
      control: 'Logo DevClub',
      check: 'O retorno interno ao início move foco ao h1 e mantém indicador visível.',
      passed: homeObservation.activeTag === 'h1'
        && homeObservation.activeText === homeObservation.heading
        && homeObservation.focusVisible,
      ...homeObservation,
    })

    await page.goto(routeUrl('/'), { waitUntil: 'networkidle', timeout: 20000 })
    await page.locator('.nav--desktop a[href="/sobre"]').click()
    await page.waitForURL('**/sobre')
    await page.goBack({ waitUntil: 'networkidle' })
    run.controlObservations.push({
      route: '/sobre → /',
      viewport: 'desktop-1440',
      state: 'historico-do-navegador',
      control: 'Voltar do navegador',
      check: 'O histórico continua restaurando a rota anterior sem navegação duplicada.',
      passed: new URL(page.url()).pathname === '/',
      finalUrl: page.url(),
    })
  } finally {
    await context.close()
  }
}

function deduplicateViolations(kind = 'violations') {
  const groups = new Map()
  for (const result of run.automatedResults) {
    for (const violation of result[kind]) {
      const existing = groups.get(violation.id) || {
        ...violation,
        routes: new Set(),
        states: new Set(),
        viewports: new Set(),
        occurrences: 0,
        targets: new Set(),
        html: new Set(),
        summaries: new Set(),
      }
      existing.routes.add(result.route)
      existing.states.add(result.state)
      existing.viewports.add(result.viewport)
      existing.occurrences += violation.nodes.length
      for (const node of violation.nodes) {
        existing.targets.add(JSON.stringify(node.target))
        existing.html.add(node.html)
        if (node.failureSummary) existing.summaries.add(node.failureSummary)
      }
      groups.set(violation.id, existing)
    }
  }
  return [...groups.values()].sort((a, b) => a.id.localeCompare(b.id)).map((item) => ({
    ...item,
    routes: [...item.routes].sort(),
    states: [...item.states].sort(),
    viewports: [...item.viewports].sort(),
    targets: [...item.targets].map((target) => JSON.parse(target)),
    html: [...item.html],
    summaries: [...item.summaries],
  }))
}

function wcagCriteria(tags) {
  const criteria = tags.filter((tag) => /^wcag\d{3,4}$/i.test(tag))
  return criteria.length ? criteria.join(', ') : tags.filter((tag) => tag.startsWith('wcag')).join(', ')
}

function findingMarkdown(finding, index, status = 'Confirmado') {
  const safe = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\n+/g, ' ')
  const selector = finding.targets?.slice(0, 6).join('; ') || 'Não disponível'
  const evidence = finding.html?.[0] || finding.summaries?.[0] || finding.title
  const id = status === 'Confirmado'
    ? `A11Y-${String(index + 1).padStart(3, '0')}`
    : `A11Y-M-${String(index + 1).padStart(3, '0')}`
  const recommendation = status === 'Confirmado'
    ? 'Corrigir a causa e reexecutar o estado registrado sem alterar o resultado bruto.'
    : 'Verificar manualmente o fundo efetivo no estado registrado, documentar o cálculo e só então classificar o resultado.'
  return `### ${id} — ${safe(finding.title)}

| Campo | Informação |
| --- | --- |
| ID | ${id} |
| Prioridade | ${impactPriority(finding.impact)} |
| Critério WCAG | ${safe(wcagCriteria(finding.tags || [])) || 'Determinar na revisão manual'} |
| Status | ${status} |
| Fonte | ${safe(finding.sources?.join(', ') || 'auditoria principal')} |
| Rota | ${safe(finding.routes?.join(', ') || 'Projeto')} |
| Componente | ${safe(finding.category)} |
| Seletor | ${safe(selector)} |
| Evidência | \`${safe(evidence).slice(0, 500)}\` |
| Impacto | Pessoas que usam teclado, ampliação ou tecnologia assistiva podem perder contexto, conteúdo ou operabilidade. |
| Reprodução | Abrir as rotas e estados ${safe(finding.states?.join(', ') || 'indicados')} em ${safe(finding.viewports?.join(', ') || 'viewport aplicável')}; localizar o componente e reproduzir a verificação. |
| Esperado | A interface atende ao critério WCAG indicado em todos os estados. |
| Observado | ${safe(finding.summaries?.[0] || finding.title)} |
| Recomendação | ${recommendation} |
| Ocorrências | ${finding.occurrences ?? 1}; temas: ${safe(finding.themes?.join(', ') || 'não aplicável')} |
`
}

function reviewedMarkdown(finding, index) {
  const safe = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\n+/g, ' ')
  const sentence = (value) => safe(value).replace(/[.\s]+$/g, '')
  const reviews = [...new Map(
    finding.details
      .map((detail) => detail.review)
      .filter(Boolean)
      .map((review) => [review.id, review]),
  ).values()]
  const testedColors = [...new Map(
    reviews
      .flatMap((review) => review.testedColors ?? [])
      .map((item) => [JSON.stringify(item), item]),
  ).values()]
  const colorRows = testedColors.length
    ? `

| Tema | Viewport | Alvo | Primeiro plano | Fundo efetivo | Razão | Exigido |
| --- | --- | --- | --- | --- | --- | --- |
${testedColors.map((item) => `| ${safe(item.theme)} | ${safe(item.viewport)} | ${safe(item.target)} | ${safe(item.foreground)} | ${safe(item.effectiveBackground)} | ${safe(item.ratio)}:1 | ${safe(item.required)}:1 |`).join('\n')}`
    : ''
  return `### A11Y-R-${String(index + 1).padStart(3, '0')} — ${safe(finding.title)}

- Status: revisado, não confirmado como falha.
- Fontes: ${safe(finding.sources.join(', '))}.
- Rotas/estados: ${safe(finding.routes.join(', ') || 'não aplicável')} — ${safe(finding.states.join(', ') || 'não aplicável')}.
- Evidência: ${sentence(finding.summaries.join(' '))}.
- Método: ${sentence(reviews.map((review) => review.method).filter(Boolean).join(' ') || 'Revisão manual documentada')}.
- Ocorrências revisadas: ${finding.occurrences}.${colorRows}
`
}

function renderReport(auxiliarySources) {
  const evidence = aggregateAuditEvidence(run, auxiliarySources)
  const summary = evidenceSummary(evidence)
  const priorityCounts = { P0: 0, P1: 0, P2: 0, P3: 0 }
  for (const item of evidence.confirmed) priorityCounts[impactPriority(item.impact).slice(0, 2)] += 1
  const passedAxe = new Set(run.automatedResults.flatMap((result) => result.passes.map((item) => item.id)))
  const testedStates = [...new Set(run.automatedResults.map((item) => `${item.route} — ${item.viewport} — ${item.state}`))].sort()
  const limitations = [...new Set([
    ...run.limitations,
    'Contraste sobre gradientes, animação e vidro translúcido requer confirmação visual humana.',
  ])]
  const beforeAfterRows = run.beforeAfter.length
    ? run.beforeAfter.map((item) => `| ${item.group} | ${item.before} | ${item.after} | ${item.status} |`).join('\n')
    : '| Não disponível | Linha de base não localizada. | Resultado atual registrado nas seções seguintes. | Limitado |'
  const counted = (count, singular, plural) => `${count} ${count === 1 ? singular : plural}`
  const report = `# Relatório de acessibilidade pós-correção — DevClub

## Resumo executivo

Auditoria pós-correção para WCAG 2.2 níveis A e AA. Foram identificados **${counted(summary.confirmedFindings, 'achado confirmado', 'achados confirmados')}**, **${counted(summary.pendingManual, 'item pendente de verificação manual', 'itens pendentes de verificação manual')}**, **${counted(summary.reviewedFalsePositives, 'grupo revisado', 'grupos revisados')}** e **${counted(summary.testsNotExecuted, 'teste não executado', 'testes não executados')}**. Distribuição: P0 ${priorityCounts.P0}, P1 ${priorityCounts.P1}, P2 ${priorityCounts.P2}, P3 ${priorityCounts.P3}. Os totais são derivados do JSON principal e dos arquivos auxiliares; este documento não constitui certificação legal.

## Ambiente da auditoria

| Campo | Valor |
| --- | --- |
| Data | ${auditDate} |
| Alvo | WCAG 2.2 níveis A e AA |
| Aplicação | DevClub institucional |
| URL base | ${baseUrl} |
| Navegador | ${run.browser || 'Não disponível'} |
| Motor automatizado | axe-core / @axe-core/playwright |

## Comparação antes e depois

| Grupo | Antes | Depois | Resultado |
| --- | --- | --- | --- |
${beforeAfterRows}

## Escopo executado

### Páginas e estados

${testedStates.length ? testedStates.map((item) => `- ${item}`).join('\n') : '- Nenhum estado de navegador concluído.'}

### Viewports

${viewports.map((item) => `- ${item.width} × ${item.height} (${item.name})`).join('\n')}

### Ferramentas e comandos

- \`npm run audit:a11y\`
- Playwright com \`@axe-core/playwright\`, quando disponível
- Análise estática determinística do código-fonte
- Checklist manual pelos princípios Perceptível, Operável, Compreensível e Robusto

## Resultado automatizado

- Achados confirmados agregados: ${summary.confirmedFindings}
- Ocorrências confirmadas agregadas: ${summary.confirmedOccurrences}
- Nós axe com violação: ${evidence.counters.axeViolationNodes}
- Nós axe incomplete: ${evidence.counters.axeIncompleteNodes}
- Nós incomplete revisados: ${evidence.counters.reviewedIncompleteNodes}
- Nós incomplete pendentes: ${evidence.counters.pendingIncompleteNodes}
- Regras axe aprovadas em pelo menos um estado: ${passedAxe.size}
- Tags axe utilizadas: ${run.axeTags.join(', ') || 'indisponíveis'}
- JSON bruto: \`reports/accessibility/raw/${path.basename(rawPath)}\`
- Fontes auxiliares: ${auxiliarySources.map((source) => `\`${source.path}\``).join(', ') || 'nenhuma carregada'}

## Revisão manual e estática

- Arquivos revisados: ${run.staticAnalysis.files.join(', ') || 'nenhum'}
- Verificações estáticas aprovadas: ${run.staticAnalysis.passed.join(' ' ) || 'nenhuma confirmada'}
- Observações de teclado automatizadas: ${run.keyboardObservations.length}
- Observações de controle: ${run.controlObservations.length}
- Observações de layout: ${run.layoutObservations.length}
- Observações de formulário: ${run.formObservations.length}

## Falhas confirmadas

${evidence.confirmed.length ? evidence.confirmed.map((item, index) => findingMarkdown(item, index)).join('\n') : 'Nenhuma falha foi confirmada pelas verificações executadas. Isso não implica conformidade integral.'}

## Resultados revisados e falsos positivos

${evidence.reviewedFalsePositives.length ? evidence.reviewedFalsePositives.map(reviewedMarkdown).join('\n') : 'Nenhum resultado inconclusivo foi encerrado como falso positivo ou aprovado por revisão manual.'}

## Pendências de verificação manual

${evidence.pendingManual.length ? evidence.pendingManual.map((item, index) => findingMarkdown(item, index, 'Verificação manual pendente')).join('\n') : 'Nenhum resultado automatizado inconclusivo permanece pendente.'}

## Testes não executados

${evidence.testsNotExecuted.length ? evidence.testsNotExecuted.map((item) => `- **${item.test}** — ${item.reason} Impacto: ${item.impact}`).join('\n') : '- Nenhum teste planejado ficou sem execução.'}

## Verificações aprovadas

${evidence.passedChecks.length
    ? evidence.passedChecks.map((item) => `- ${item.text} _(fonte: ${item.source})_`).join('\n')
    : '- Nenhuma verificação pôde ser marcada como aprovada.'}

## Erros de infraestrutura

${evidence.infrastructureErrors.length
    ? evidence.infrastructureErrors.map((item) => `- ${item.phase}: ${item.message}`).join('\n')
    : '- Nenhum erro de infraestrutura foi registrado.'}

## Plano de correção priorizado

| Ordem | Prioridade | Ação | Critério de aceite |
| --- | --- | --- | --- |
${evidence.confirmed.slice(0, 10).map((item, index) => `| ${index + 1} | ${impactPriority(item.impact)} | Corrigir ${item.title} nas rotas afetadas. | Reexecutar automação e confirmar sem regressão. |`).join('\n')
    || (evidence.pendingManual.length
      ? '| — | — | Concluir as verificações manuais pendentes. | Evidência registrada para cada ocorrência. |'
      : '| — | — | Nenhuma correção confirmada pendente. | Revalidar após mudanças. |')}

## Limitações e declaração

${limitations.map((item) => `- ${item}`).join('\n') || '- Nenhuma limitação adicional além dos testes não executados acima.'}

Testes automatizados cobrem apenas critérios detectáveis pelas ferramentas e estados alcançados. Transparência, movimento, leitura contextual e compatibilidade com tecnologias assistivas exigem inspeção humana. Esta auditoria não constitui certificação legal nem prova integral de conformidade WCAG.

## Evidências

- JSON bruto: \`reports/accessibility/raw/${path.basename(rawPath)}\`
- Capturas: \`reports/accessibility/evidence/\`
- Arquivos auxiliares: ${auxiliarySources.map((source) => `\`${source.path}\``).join(', ') || 'nenhum'}
- Checklist: \`.agents/skills/audit-wcag-accessibility/references/manual-checklist.md\`
`
  assertReportConsistency({ evidence, report, summary })
  return { report, evidence, summary }
}

async function buildBeforeAfter(publicContactSource) {
  const baselineRawPath = path.join(rawDir, `wcag-audit-${auditDate}.json`)
  const baselineContactPath = path.join(rawDir, `contact-public-state-${auditDate}.json`)
  let baseline = null
  let baselineContact = null
  try {
    if (await fileExists(baselineRawPath)) baseline = JSON.parse(await readFile(baselineRawPath, 'utf8'))
    if (await fileExists(baselineContactPath)) baselineContact = JSON.parse(await readFile(baselineContactPath, 'utf8'))
  } catch (error) {
    run.limitations.push(`A linha de base não pôde ser lida integralmente: ${error.message}`)
  }

  const beforeFocus = baseline?.controlObservations?.filter((item) =>
    item.state === 'transicao-de-rota-por-teclado' && item.passed === false) ?? []
  const afterFocus = run.controlObservations.filter((item) =>
    ['transicao-de-rota-por-teclado', 'retorno-ao-inicio-por-teclado'].includes(item.state))
  const beforeOverflow = baseline?.layoutObservations?.filter((item) =>
    item.state === 'texto-ampliado-200'
    && ['/', '/equipe'].includes(item.route)
    && item.horizontalOverflow) ?? []
  const afterOverflow = run.layoutObservations.filter((item) =>
    item.state === 'texto-ampliado-200' && ['/', '/equipe'].includes(item.route))
  const beforeContactNodes = baselineContact?.results?.reduce((total, result) =>
    total + (result.violations ?? []).reduce((count, rule) => count + Number(rule.nodes || 0), 0), 0) ?? 0
  const afterContactNodes = publicContactSource?.automatedResults?.reduce((total, result) =>
    total + (result.violations ?? []).reduce((count, rule) => count + rule.nodes.length, 0), 0) ?? 0
  const afterContactStates = publicContactSource?.automatedResults?.length ?? 0

  run.beforeAfter = [
    {
      group: 'Foco em transição de rota — WCAG 2.4.3',
      before: beforeFocus.length
        ? `${beforeFocus.length} falha registrada; foco terminava em body em ${beforeFocus.map((item) => item.route).join(', ')}.`
        : 'Linha de base sem observação estruturada disponível.',
      after: `${afterFocus.filter((item) => item.passed).length}/${afterFocus.length} transições focam o h1 com indicador visível.`,
      status: afterFocus.length >= 6 && afterFocus.every((item) => item.passed) ? 'Corrigido' : 'Pendente',
    },
    {
      group: 'Contraste do contato público — WCAG 1.4.3 e 1.4.11',
      before: `${beforeContactNodes} nós de violação axe registrados no auxiliar histórico.`,
      after: `${afterContactNodes} nós de violação em ${afterContactStates} estados do fallback (claro/escuro × 360/768/1440, incluindo validação e mensagem preparada); resultados inconclusivos têm revisão efetiva documentada.`,
      status: afterContactNodes === 0 ? 'Corrigido' : 'Pendente',
    },
    {
      group: 'Texto a 200% e reflow — WCAG 1.4.4 e 1.4.10',
      before: beforeOverflow.length
        ? beforeOverflow.map((item) => `${item.route}: ${item.scrollWidth}/${item.clientWidth}px`).join('; ')
        : 'Linha de base sem overflow estruturado disponível.',
      after: afterOverflow.length
        ? afterOverflow.map((item) => `${item.route}: ${item.scrollWidth}/${item.clientWidth}px`).join('; ')
        : 'Estados pós-correção não executados.',
      status: afterOverflow.length === 2
        && afterOverflow.every((item) => !item.horizontalOverflow)
        ? 'Corrigido'
        : 'Pendente',
    },
  ]
}

async function writeOutputs(auxiliarySources = []) {
  const raw = {
    ...run,
    automatedResults: [...run.automatedResults].sort((a, b) =>
      `${a.route}|${a.viewport}|${a.state}`.localeCompare(`${b.route}|${b.viewport}|${b.state}`)),
    keyboardObservations: [...run.keyboardObservations].sort((a, b) =>
      `${a.route}|${a.viewport}|${a.control}|${a.check}`.localeCompare(`${b.route}|${b.viewport}|${b.control}|${b.check}`)),
    layoutObservations: [...run.layoutObservations].sort((a, b) =>
      `${a.route}|${a.viewport}|${a.state}`.localeCompare(`${b.route}|${b.viewport}|${b.state}`)),
    controlObservations: [...run.controlObservations].sort((a, b) =>
      `${a.route}|${a.viewport}|${a.state}|${a.control || ''}`.localeCompare(`${b.route}|${b.viewport}|${b.state}|${b.control || ''}`)),
    formObservations: [...run.formObservations].sort((a, b) => a.test.localeCompare(b.test, 'pt-BR')),
    motionObservations: [...run.motionObservations].sort((a, b) =>
      `${a.route}|${a.state}`.localeCompare(`${b.route}|${b.state}`)),
    accessibilityTreeObservations: [...run.accessibilityTreeObservations].sort((a, b) =>
      a.route.localeCompare(b.route, 'pt-BR')),
    staticAnalysis: {
      ...run.staticAnalysis,
      findings: [...run.staticAnalysis.findings].sort((a, b) =>
        `${a.id}|${a.file}|${a.line}`.localeCompare(`${b.id}|${b.file}|${b.line}`)),
      passed: [...run.staticAnalysis.passed].sort(),
    },
  }
  await writeFile(rawPath, `${JSON.stringify(raw, null, 2)}\n`, 'utf8')
  await JSON.parse(await readFile(rawPath, 'utf8'))
  const rendered = renderReport(auxiliarySources)
  raw.reporting = {
    summary: rendered.summary,
    consistency: 'passed',
    auxiliarySources: auxiliarySources.map((source) => source.path),
  }
  await writeFile(rawPath, `${JSON.stringify(raw, null, 2)}\n`, 'utf8')
  await JSON.parse(await readFile(rawPath, 'utf8'))
  await writeFile(reportPath, rendered.report, 'utf8')
}

async function stopSpawnedProcess(childProcess) {
  if (!childProcess || childProcess.exitCode !== null) return
  const signalGroup = (signal) => {
    try {
      if (process.platform !== 'win32' && childProcess.pid) process.kill(-childProcess.pid, signal)
      else childProcess.kill(signal)
    } catch {
      // O processo já pode ter encerrado entre a verificação e o sinal.
    }
  }
  signalGroup('SIGTERM')
  await new Promise((resolve) => {
    const timeout = setTimeout(resolve, 1800)
    childProcess.once('exit', () => {
      clearTimeout(timeout)
      resolve()
    })
  })
  if (childProcess.exitCode === null) signalGroup('SIGKILL')
}

async function stopServer() {
  await Promise.all([
    stopSpawnedProcess(serverProcess),
    stopSpawnedProcess(publicContactServerProcess),
  ])
}

async function main() {
  await ensureDirectories()
  await runStaticAnalysis()
  auxiliarySources = []
  const themeSource = await loadThemeValidationSource()
  if (themeSource) auxiliarySources.push(themeSource)
  let chromium
  let AxeBuilder
  let axeCore
  try {
    ;({ chromium } = await import('playwright'))
    ;({ default: AxeBuilder } = await import('@axe-core/playwright'))
    ;({ default: axeCore } = await import('axe-core'))
  } catch (error) {
    run.infrastructureErrors.push({
      phase: 'dependencies',
      message: 'Playwright, @axe-core/playwright ou axe-core não está disponível.',
      detail: error.message,
    })
    await writeOutputs(auxiliarySources)
    return 2
  }

  const supportedTags = new Set(axeCore.getRules().flatMap((rule) => rule.tags))
  run.axeTags = desiredAxeTags.filter((tag) => supportedTags.has(tag))
  if (!run.axeTags.length) {
    run.infrastructureErrors.push({ phase: 'axe-tags', message: 'Nenhuma tag WCAG A/AA esperada é suportada pela versão instalada do axe-core.' })
    await writeOutputs(auxiliarySources)
    return 2
  }

  const appAvailable = await startLocalServer()
  if (!appAvailable) {
    run.limitations.push('A aplicação não iniciou ou não pôde ser alcançada; a auditoria ficou limitada à análise estática.')
    run.routes = await sourceRoutes()
    await writeOutputs(auxiliarySources)
    return 2
  }

  const launchOptions = { headless: true }
  if (process.env.PLAYWRIGHT_EXECUTABLE_PATH) {
    launchOptions.executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH
  } else if (process.platform === 'linux' && await fileExists('/usr/bin/chromium')) {
    launchOptions.executablePath = '/usr/bin/chromium'
  }

  let browser
  try {
    browser = await chromium.launch(launchOptions)
    run.browser = await browser.version()
    const routes = new Set(await sourceRoutes())
    const discoveryContext = await browser.newContext()
    const discoveryPage = await discoveryContext.newPage()
    await discoverBrowserRoutes(discoveryPage, routes)
    await discoveryContext.close()
    run.routes = [...routes].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    for (const route of run.routes) {
      for (const viewport of viewports) {
        await auditRoute({ browser, AxeBuilder, route, viewport })
      }
    }
    await inspectZoomAndTextSpacing(browser, run.routes)
    await inspectReducedMotion(browser)
    await inspectAccessibilityTrees(browser, run.routes)
    await inspectClientSideNavigation(browser)
    const publicContactSource = await auditPublicContactState({ browser, AxeBuilder })
    if (publicContactSource) auxiliarySources.push(publicContactSource)
    await buildBeforeAfter(publicContactSource)
  } catch (error) {
    run.infrastructureErrors.push({ phase: 'browser', message: error.message })
    run.limitations.push('O navegador automatizado não pôde ser executado; resultados de browser estão incompletos.')
  } finally {
    await browser?.close()
    await stopServer()
  }

  await writeOutputs(auxiliarySources)
  const evidence = aggregateAuditEvidence(run, auxiliarySources)
  if (evidence.confirmed.length > 0) return 1
  if (run.infrastructureErrors.length > 0) return 2
  return 0
}

let exitCode = 2
try {
  exitCode = await main()
} catch (error) {
  run.infrastructureErrors.push({ phase: 'unexpected', message: error.message, detail: error.stack })
  await ensureDirectories()
  await writeOutputs(auxiliarySources)
} finally {
  await stopServer()
}

console.log(`JSON: ${path.relative(repoRoot, rawPath)}`)
console.log(`Relatório: ${path.relative(repoRoot, reportPath)}`)
process.exitCode = exitCode
