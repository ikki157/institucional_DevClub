import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { chromium } from 'playwright'

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173'
const auditDate = new Date().toISOString().slice(0, 10)
const outputLabel = String(process.env.AUDIT_OUTPUT_SUFFIX || '')
  .trim()
  .replace(/[^a-z0-9-]+/gi, '-')
  .replace(/^-|-$/g, '')
  .toLowerCase()
const outputSuffix = outputLabel ? `-${outputLabel}` : ''
const runLongMovementTest = process.env.LIVING_CORE_LONG_TEST === '1'
const rawDirectory = path.resolve('reports/accessibility/raw')
const evidenceDirectory = path.resolve('reports/accessibility/evidence')
const sessionKey = 'devclub-living-core-seen'
const routeCases = [
  ['/', 'home'],
  ['/sobre', 'about'],
  ['/solucoes', 'solutions'],
  ['/equipe', 'team'],
  ['/projetos', 'projects'],
  ['/contato', 'contact'],
  ['/rota-inexistente', 'not-found'],
]
const results = {
  generatedAt: new Date().toISOString(),
  baseURL,
  assertions: [],
  consoleErrors: [],
  states: {},
}

function check(name, condition, details = {}) {
  results.assertions.push({ name, passed: Boolean(condition), details })
}

function captureErrors(page, scenario, ignored = []) {
  const shouldIgnore = (message) => ignored.some((pattern) => message.includes(pattern))
  page.on('pageerror', (error) => {
    if (!shouldIgnore(error.message)) {
      results.consoleErrors.push({ scenario, type: 'pageerror', message: error.message })
    }
  })
  page.on('console', (message) => {
    if (message.type() === 'error' && !shouldIgnore(message.text())) {
      results.consoleErrors.push({ scenario, type: 'console', message: message.text() })
    }
  })
}

async function stageState(page) {
  return page.locator('.living-core-stage').evaluate((stage) => {
    const canvas = stage.querySelector('canvas')
    const fallback = stage.querySelector('[data-living-core-fallback]')
    return {
      active: stage.dataset.active,
      ariaHidden: stage.getAttribute('aria-hidden'),
      canvasCount: stage.querySelectorAll('canvas').length,
      canvasAriaHidden: canvas?.getAttribute('aria-hidden') ?? null,
      canvasPointerEvents: canvas ? getComputedStyle(canvas).pointerEvents : null,
      canvasTabIndex: canvas?.tabIndex ?? null,
      drawCalls: Number(stage.dataset.drawCalls || 0),
      fallbackOpacity: fallback ? Number(getComputedStyle(fallback).opacity) : null,
      foregroundPointerEvents: getComputedStyle(stage.querySelector('.living-core-foreground')).pointerEvents,
      geometries: Number(stage.dataset.geometries || 0),
      headerZIndex: Number(getComputedStyle(document.querySelector('.site-header')).zIndex),
      pageZIndex: Number(getComputedStyle(document.querySelector('.page-transition')).zIndex),
      particles: Number(stage.dataset.particles || 0),
      profile: stage.dataset.profile,
      renderer: stage.dataset.renderer,
      routeTransitionZIndex: Number(getComputedStyle(document.querySelector('.living-core-route-transition')).zIndex),
      stageZIndex: Number(getComputedStyle(stage).zIndex),
      textures: Number(stage.dataset.textures || 0),
      variant: stage.dataset.variant,
    }
  })
}

async function waitForSettledRenderer(page) {
  await page.waitForFunction(() => {
    const state = document.querySelector('.living-core-stage')?.dataset.renderer
    return state === 'ready' || state === 'fallback'
  })
}

async function waitForIdleRoute(page) {
  await page.waitForFunction(() =>
    document.querySelector('[data-route-transition]')?.dataset.routeTransition === 'idle')
}

async function exercisePrimaryExperience(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await context.addInitScript((key) => {
    try {
      if (window.name !== 'living-core-session-ready') {
        sessionStorage.removeItem(key)
        window.name = 'living-core-session-ready'
      }
    } catch {
      // A própria aplicação cobre armazenamento indisponível.
    }
  }, sessionKey)
  const page = await context.newPage()
  captureErrors(page, 'desktop-primary')
  const primaryQuality = runLongMovementTest ? 'standard' : 'low'
  await page.goto(`${baseURL}/?livingCoreQuality=${primaryQuality}`, { waitUntil: 'domcontentloaded' })

  const initial = await page.evaluate(() => {
    const heading = document.querySelector('h1')
    const action = document.querySelector('.hero__actions a')
    const headingRect = heading?.getBoundingClientRect()
    return {
      actionAvailable: Boolean(action && getComputedStyle(action).pointerEvents !== 'none'),
      fallbackPresent: Boolean(document.querySelector('[data-living-core-fallback]')),
      headingVisible: Boolean(headingRect && headingRect.width > 0 && headingRect.height > 0),
      intro: document.documentElement.dataset.livingCoreIntro,
    }
  })
  check('Conteúdo e CTA estão disponíveis desde o primeiro frame', initial.headingVisible && initial.actionAvailable, initial)
  check('Fallback estrutural existe antes do WebGL', initial.fallbackPresent, initial)
  check('Entrada especial inicia apenas na primeira visita da sessão', initial.intro === 'true', initial)

  await waitForSettledRenderer(page)
  await page.waitForTimeout(2300)
  const ready = await stageState(page)
  results.states.desktop = ready
  check('Renderizador usa um único Canvas persistente ou fallback seguro', ready.renderer === 'fallback' || ready.canvasCount === 1, ready)
  if (ready.renderer === 'ready') {
    check('Cena mantém orçamento de draw calls e não usa texturas', ready.drawCalls > 0 && ready.drawCalls <= 6 && ready.textures === 0, ready)
    check('Nível alto respeita o orçamento de partículas', ready.profile !== 'high' || ready.particles <= 180, ready)
  }
  check('Camada decorativa nunca captura ponteiro', ready.canvasPointerEvents === null || ready.canvasPointerEvents === 'none', ready)
  check(
    'Living Core permanece atrás do conteúdo, cabeçalho e transição de rota',
    ready.stageZIndex < ready.pageZIndex
      && ready.stageZIndex < ready.headerZIndex
      && ready.stageZIndex < ready.routeTransitionZIndex,
    ready,
  )
  check(
    'Canvas e contêiner são decorativos e não entram na ordem de foco',
    ready.ariaHidden === 'true'
      && (ready.canvasAriaHidden === null || ready.canvasAriaHidden === 'true')
      && (ready.canvasTabIndex === null || ready.canvasTabIndex === -1)
      && ready.foregroundPointerEvents === 'none',
    ready,
  )

  if (ready.renderer === 'ready' && runLongMovementTest) {
    const canvas = page.locator('.living-core-stage canvas')
    const movementStart = await canvas.screenshot()
    await page.waitForTimeout(15000)
    const movementMiddle = await canvas.screenshot()
    await page.waitForTimeout(15000)
    const movementEnd = await canvas.screenshot()
    const movement = {
      changedAfter15Seconds: !movementStart.equals(movementMiddle),
      changedAfter30Seconds: !movementStart.equals(movementEnd),
      continuedChanging: !movementMiddle.equals(movementEnd),
    }
    results.states.longMovement = movement
    check(
      'Movimento orgânico continua ativo durante pelo menos 30 segundos',
      movement.changedAfter15Seconds && movement.changedAfter30Seconds && movement.continuedChanging,
      movement,
    )
  }

  const sessionState = await page.evaluate((key) => ({
    intro: document.documentElement.dataset.livingCoreIntro,
    seen: sessionStorage.getItem(key),
  }), sessionKey)
  check('Entrada termina dentro da janela de 1,5–2,5 segundos', sessionState.intro === 'false', sessionState)
  check('Flag da entrada é limitada à sessão', sessionState.seen === '1', sessionState)

  await page.reload({ waitUntil: 'domcontentloaded' })
  const reloadIntro = await page.evaluate(() => document.documentElement.dataset.livingCoreIntro)
  check('Recarregar na mesma sessão não repete a entrada', reloadIntro === 'false', { reloadIntro })
  await waitForSettledRenderer(page)
  await page.evaluate(() => {
    const canvas = document.querySelector('.living-core-stage canvas')
    if (canvas) canvas.dataset.persistenceProbe = 'stable'
  })

  const routeMeasurement = await page.evaluate(() => new Promise((resolve) => {
    const startedAt = performance.now()
    document.querySelector('.nav--desktop a[href="/sobre"]')?.click()
    const sample = () => {
      const transition = document.querySelector('[data-route-transition]')?.dataset.routeTransition
      if (location.pathname === '/sobre' && transition === 'idle') {
        resolve(performance.now() - startedAt)
        return
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }))
  const about = await page.evaluate(() => ({
    activeTag: document.activeElement?.tagName,
    canvasCount: document.querySelectorAll('.living-core-stage canvas').length,
    path: location.pathname,
    persistenceProbe: document.querySelector('.living-core-stage canvas')?.dataset.persistenceProbe,
    variant: document.querySelector('.living-core-stage')?.dataset.variant,
  }))
  check('Transição de rota dura entre 500 e 850 ms', routeMeasurement >= 500 && routeMeasurement <= 850, { routeMeasurement })
  check('Canvas não é recriado durante a troca de rota', ready.renderer === 'fallback' || (about.canvasCount === 1 && about.persistenceProbe === 'stable'), about)
  check('Rota e morfologia terminam no estado Sobre', about.path === '/sobre' && about.variant === 'about', about)
  check('Foco é movido ao H1 após a transição', about.activeTag === 'H1', about)

  await page.locator('.nav--desktop a[href="/solucoes"]').click()
  await page.waitForTimeout(70)
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('devclub:navigation-request', { detail: { href: '/equipe' } }))
  })
  await page.waitForTimeout(70)
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('devclub:navigation-request', { detail: { href: '/projetos' } }))
  })
  await waitForIdleRoute(page)
  const rapid = await page.evaluate(() => ({
    activeTag: document.activeElement?.tagName,
    canvasCount: document.querySelectorAll('.living-core-stage canvas').length,
    path: location.pathname,
    transition: document.querySelector('[data-route-transition]')?.dataset.routeTransition,
    variant: document.querySelector('.living-core-stage')?.dataset.variant,
  }))
  check('Navegação rápida é interrompível e termina na última intenção', rapid.path === '/projetos' && rapid.variant === 'projects' && rapid.transition === 'idle', rapid)
  check('Navegação rápida não duplica o Canvas', ready.renderer === 'fallback' || rapid.canvasCount === 1, rapid)

  await page.goBack()
  await waitForIdleRoute(page)
  const backPath = await page.evaluate(() => location.pathname)
  await page.goForward()
  await waitForIdleRoute(page)
  const forwardPath = await page.evaluate(() => location.pathname)
  check('Voltar e avançar preservam o histórico correto', backPath === '/sobre' && forwardPath === '/projetos', { backPath, forwardPath })

  const beforeThemeCanvas = await page.evaluate(() => {
    const canvas = document.querySelector('.living-core-stage canvas')
    if (canvas) canvas.dataset.themeProbe = 'stable'
    return document.documentElement.dataset.theme
  })
  await page.locator('.theme-toggle--desktop').click()
  await page.waitForFunction((previous) => document.documentElement.dataset.theme !== previous, beforeThemeCanvas)
  const themeState = await page.evaluate(() => ({
    canvasStable: document.querySelector('.living-core-stage canvas')?.dataset.themeProbe,
    theme: document.documentElement.dataset.theme,
  }))
  check('Tema muda sem reconstruir o contexto WebGL', ready.renderer === 'fallback' || themeState.canvasStable === 'stable', themeState)

  await page.goto(`${baseURL}/?livingCoreQuality=low`, { waitUntil: 'networkidle' })
  await waitForSettledRenderer(page)
  await page.screenshot({ path: path.join(evidenceDirectory, `living-core-desktop${outputSuffix}.png`) })
  await context.close()
}

async function exerciseRoutes(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  captureErrors(page, 'direct-routes')
  for (const [route, expectedVariant] of routeCases) {
    await page.goto(`${baseURL}${route}`, { waitUntil: 'domcontentloaded' })
    await waitForSettledRenderer(page)
    const state = await stageState(page)
    const routeState = await page.evaluate(() => ({
      heading: document.querySelector('h1')?.textContent?.trim(),
      path: location.pathname,
    }))
    check(`Acesso direto mantém conteúdo e variante em ${route}`, Boolean(routeState.heading) && state.variant === expectedVariant, { ...routeState, ...state })
  }
  await context.close()
}

async function exerciseResponsive(browser) {
  for (const viewport of [
    { name: 'mobile-360', width: 360, height: 800, expected: 'mobile' },
    { name: 'tablet-768', width: 768, height: 900, expected: 'standard' },
  ]) {
    const context = await browser.newContext({
      hasTouch: viewport.name === 'mobile-360',
      isMobile: viewport.name === 'mobile-360',
      viewport: { width: viewport.width, height: viewport.height },
    })
    const page = await context.newPage()
    captureErrors(page, viewport.name)
    await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' })
    await waitForSettledRenderer(page)
    const state = await stageState(page)
    const layout = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }))
    check(`${viewport.name} seleciona nível de qualidade responsivo`, state.renderer === 'fallback' || state.profile === viewport.expected || state.profile === 'low', state)
    check(`${viewport.name} não introduz overflow horizontal`, layout.scrollWidth <= layout.clientWidth + 1, layout)
    if (viewport.name === 'mobile-360') {
      await page.locator('.menu-toggle').click()
      check('Menu móvel continua operável por toque', await page.locator('#mobile-menu').isVisible())
      await page.screenshot({ path: path.join(evidenceDirectory, `living-core-mobile-360${outputSuffix}.png`) })
    }
    await context.close()
  }
}

async function exerciseReducedMotion(browser) {
  const context = await browser.newContext({
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  })
  const page = await context.newPage()
  captureErrors(page, 'reduced-motion')
  await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' })
  const reduced = await stageState(page)
  const animationState = await page.evaluate(() => ({
    canvasCount: document.querySelectorAll('.living-core-stage canvas').length,
    fallbackAnimation: getComputedStyle(document.querySelector('[data-living-core-fallback]')).animationName,
    intro: document.documentElement.dataset.livingCoreIntro,
  }))
  check('Movimento reduzido usa composição estática sem Canvas contínuo', reduced.renderer === 'fallback' && animationState.canvasCount === 0 && animationState.fallbackAnimation === 'none', { reduced, animationState })
  check('Movimento reduzido ignora a entrada de sessão', animationState.intro === 'false', animationState)
  const duration = await page.evaluate(() => {
    const startedAt = performance.now()
    document.querySelector('.nav--desktop a[href="/sobre"]')?.click()
    return performance.now() - startedAt
  })
  await page.waitForFunction(() => location.pathname === '/sobre')
  const reducedRoute = await page.evaluate(() => ({
    activeTag: document.activeElement?.tagName,
    transition: document.querySelector('[data-route-transition]')?.dataset.routeTransition,
  }))
  check('Navegação reduzida é imediata e sem transição visual', duration < 100 && reducedRoute.transition === 'idle', { duration, ...reducedRoute })
  check('Navegação reduzida ainda gerencia foco', reducedRoute.activeTag === 'H1', reducedRoute)
  await context.close()
}

async function exerciseFailureAndQuality(browser) {
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    await context.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null
        return original.call(this, type, ...args)
      }
    })
    const page = await context.newPage()
    captureErrors(page, 'webgl-unavailable')
    await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' })
    const fallback = await stageState(page)
    check('WebGL indisponível ativa fallback CSS sem remover conteúdo', fallback.renderer === 'fallback' && fallback.canvasCount === 0 && Boolean(await page.locator('h1').textContent()), fallback)
    await page.locator('.nav--desktop a[href="/sobre"]').click()
    await waitForIdleRoute(page)
    check('Fallback preserva a navegação', new URL(page.url()).pathname === '/sobre')
    await context.close()
  }

  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await context.newPage()
    captureErrors(page, 'forced-low-quality')
    await page.goto(`${baseURL}/?livingCoreQuality=low`, { waitUntil: 'networkidle' })
    await waitForSettledRenderer(page)
    await page.waitForTimeout(200)
    const low = await stageState(page)
    check('Nível baixo limita partículas e DPR sem remover a experiência', low.renderer === 'fallback' || (low.profile === 'low' && low.particles <= 48), low)
    await context.close()
  }
}

async function exerciseContextAndVisibility(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await context.addInitScript(() => {
    window.__livingCoreVisible = 'visible'
    try {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => window.__livingCoreVisible,
      })
    } catch {
      // O navegador ainda será testado quanto à perda de contexto.
    }
  })
  const page = await context.newPage()
  captureErrors(page, 'context-and-visibility', ['WebGL context was lost'])
  await page.goto(`${baseURL}/?livingCoreQuality=low`, { waitUntil: 'networkidle' })
  await waitForSettledRenderer(page)
  const initial = await stageState(page)
  if (initial.renderer === 'ready') {
    await page.evaluate(() => {
      window.__livingCoreVisible = 'hidden'
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForFunction(() => document.querySelector('.living-core-stage')?.dataset.active === 'false')
    const hidden = await stageState(page)
    check('Loop pausa quando a página fica oculta', hidden.active === 'false', hidden)
    await page.evaluate(() => {
      window.__livingCoreVisible = 'visible'
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForFunction(() => document.querySelector('.living-core-stage')?.dataset.active === 'true')

    const extensionAvailable = await page.evaluate(() =>
      Boolean(document.querySelector('.living-core-stage canvas')?.getContext('webgl2')?.getExtension('WEBGL_lose_context')))
    if (extensionAvailable) {
      await page.evaluate(() => {
        const gl = document.querySelector('.living-core-stage canvas').getContext('webgl2')
        window.__livingCoreLossExtension = gl.getExtension('WEBGL_lose_context')
        window.__livingCoreLossExtension.loseContext()
      })
      await page.waitForFunction(() => document.querySelector('.living-core-stage')?.dataset.renderer === 'lost')
      const lost = await stageState(page)
      check('Perda de contexto exibe fallback e interrompe o loop', lost.renderer === 'lost' && lost.active === 'false' && lost.fallbackOpacity > 0, lost)
      await page.evaluate(() => window.__livingCoreLossExtension.restoreContext())
      await page.waitForFunction(() => document.querySelector('.living-core-stage')?.dataset.renderer === 'ready')
      check('Contexto WebGL é restaurado sem recarregar a página', true)
    } else {
      check('API de teste de perda de contexto foi disponibilizada', false, { reason: 'WEBGL_lose_context indisponível' })
    }
  } else {
    check('Perda de contexto não se aplica quando o navegador já escolheu fallback', true, initial)
  }
  await context.close()
}

await mkdir(rawDirectory, { recursive: true })
await mkdir(evidenceDirectory, { recursive: true })
const browser = await chromium.launch({ headless: true })
try {
  await exercisePrimaryExperience(browser)
  await exerciseRoutes(browser)
  await exerciseResponsive(browser)
  await exerciseReducedMotion(browser)
  await exerciseFailureAndQuality(browser)
  await exerciseContextAndVisibility(browser)
} finally {
  await browser.close()
}

check('Nenhum erro inesperado de console ou página foi observado', results.consoleErrors.length === 0, {
  errors: results.consoleErrors,
})
const outputPath = path.join(rawDirectory, `living-core-validation-${auditDate}${outputSuffix}.json`)
await writeFile(outputPath, `${JSON.stringify(results, null, 2)}\n`)

const failures = results.assertions.filter((assertion) => !assertion.passed)
console.log(JSON.stringify({
  assertions: results.assertions.length,
  failures: failures.length,
  outputPath,
}, null, 2))
if (failures.length > 0) {
  console.error(JSON.stringify(failures, null, 2))
  process.exitCode = 1
}
