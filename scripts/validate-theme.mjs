import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173'
const storageKey = 'devclub-theme'
const routeCases = [
  { route: '/', variant: 'home', visualTarget: '.intro' },
  { route: '/sobre', variant: 'about', visualTarget: '.about-intro' },
  { route: '/solucoes', variant: 'solutions', visualTarget: '.solution-page' },
  { route: '/equipe', variant: 'team', visualTarget: '.team-intro' },
  { route: '/projetos', variant: 'projects', visualTarget: '.project-list-section' },
  { route: '/contato', variant: 'contact', visualTarget: '.contact-section' },
  { route: '/rota-inexistente', variant: 'not-found', visualTarget: '.not-found' },
]
const routes = routeCases.map(({ route }) => route)
const auditDate = new Date().toISOString().slice(0, 10)
const outputLabel = String(process.env.AUDIT_OUTPUT_SUFFIX || '')
  .trim()
  .replace(/[^a-z0-9-]+/gi, '-')
  .replace(/^-|-$/g, '')
  .toLowerCase()
const outputSuffix = outputLabel ? `-${outputLabel}` : ''
const evidenceDirectory = path.resolve('reports/accessibility/evidence')
const rawDirectory = path.resolve('reports/accessibility/raw')
const results = {
  generatedAt: new Date().toISOString(),
  baseURL,
  assertions: [],
  axe: [],
  accessibilityTree: null,
  consoleErrors: [],
  manualContrastReviews: [{
    id: 'THEME-CTA-GRADIENT-CONTRAST',
    title: 'Contraste da CTA lima e da etiqueta de cultura',
    outcome: 'passed',
    ruleId: 'color-contrast',
    sources: ['validação do seletor de tema'],
    targets: [
      '.cta-section__inner',
      '.culture__stamp',
    ],
    conclusion: 'Os extremos do gradiente e a superfície sólida mantêm contraste AA.',
    method: 'Cálculo sRGB nos dois extremos do gradiente e na superfície sólida de marca.',
    testedColors: [
      { theme: 'light e dark', viewport: '320–1440', target: 'Texto principal da CTA', foreground: '#202418', effectiveBackground: '#B5D900', ratio: 9.71, required: 4.5 },
      { theme: 'light e dark', viewport: '320–1440', target: 'Texto principal da CTA', foreground: '#202418', effectiveBackground: '#D0E94E', ratio: 11.64, required: 4.5 },
      { theme: 'light e dark', viewport: '320–1440', target: 'Eyebrow da CTA', foreground: '#494C3C', effectiveBackground: '#B5D900', ratio: 5.41, required: 4.5 },
      { theme: 'light e dark', viewport: '320–1440', target: 'Etiqueta de cultura', foreground: '#EFF2E6', effectiveBackground: '#494C3C', ratio: 7.77, required: 4.5 },
    ],
  }],
}

function record(name, passed, details = {}) {
  results.assertions.push({ name, passed, details })
  if (!passed) throw new Error(`${name}: ${JSON.stringify(details)}`)
}

function equal(name, actual, expected) {
  record(name, actual === expected, { actual, expected })
}

function truthy(name, value, details = {}) {
  record(name, Boolean(value), { value, ...details })
}

async function getThemeState(page, selector = '.theme-toggle--desktop') {
  return page.evaluate((buttonSelector) => {
    const root = document.documentElement
    const button = document.querySelector(buttonSelector)
    const styles = button ? getComputedStyle(button) : null
    const bodyStyles = getComputedStyle(document.body)
    return {
      theme: root.dataset.theme,
      source: root.dataset.themeSource,
      colorScheme: root.style.colorScheme,
      metaThemeColor: document.querySelector('meta[name="theme-color"]')?.content,
      label: button?.getAttribute('aria-label'),
      title: button?.title,
      currentTheme: button?.dataset.currentTheme,
      iconPath: button?.querySelector('path')?.getAttribute('d'),
      width: button?.getBoundingClientRect().width,
      height: button?.getBoundingClientRect().height,
      display: styles?.display,
      bodyBackground: bodyStyles.backgroundColor,
      bodyColor: bodyStyles.color,
      brandMoss: getComputedStyle(root).getPropertyValue('--brand-moss').trim().toLowerCase(),
      lime: getComputedStyle(root).getPropertyValue('--lime').trim().toLowerCase(),
    }
  }, selector)
}

async function waitForTheme(page, theme) {
  await page.waitForFunction((expected) => document.documentElement.dataset.theme === expected, theme)
}

function captureErrors(page, scenario) {
  page.on('pageerror', (error) => results.consoleErrors.push({ scenario, type: 'pageerror', message: error.message }))
  page.on('console', (message) => {
    if (message.type() === 'error') {
      results.consoleErrors.push({ scenario, type: 'console', message: message.text() })
    }
  })
}

async function createPage(browser, options, scenario, initScript) {
  const context = await browser.newContext(options)
  if (initScript) await context.addInitScript(initScript)
  const page = await context.newPage()
  captureErrors(page, scenario)
  return { context, page }
}

function mapAxeRule(rule) {
  return {
    id: rule.id,
    impact: rule.impact,
    tags: rule.tags,
    description: rule.description,
    help: rule.help,
    helpUrl: rule.helpUrl,
    nodes: rule.nodes.map((node) => ({
      impact: node.impact,
      target: node.target,
      html: node.html,
      failureSummary: node.failureSummary,
      any: node.any,
      all: node.all,
      none: node.none,
    })),
  }
}

function routeSlug(route) {
  return route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/[^a-z0-9-]+/gi, '-') || 'route'
}

async function getAnimatedBackgroundState(page) {
  return page.evaluate(() => {
    const background = document.querySelector('[data-animated-background]')
    if (!background) return { exists: false }

    const backgroundStyle = getComputedStyle(background)
    const layers = [...background.children].map((element) => {
      const style = getComputedStyle(element)
      const beforeStyle = getComputedStyle(element, '::before')
      return {
        display: style.display,
        visibility: style.visibility,
        opacity: Number.parseFloat(style.opacity),
        animationName: style.animationName,
        animationDuration: style.animationDuration,
        beforeAnimationName: beforeStyle.animationName,
        beforeAnimationDuration: beforeStyle.animationDuration,
        pointerEvents: style.pointerEvents,
        filter: style.filter,
      }
    })
    const visibleLayers = layers.filter((layer) =>
      layer.display !== 'none' && layer.visibility !== 'hidden' && layer.opacity > .001)
    const focusableSelector = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    const controls = [...document.querySelectorAll(focusableSelector)]
      .filter((element) => {
        if (background.contains(element)) return false
        const rect = element.getBoundingClientRect()
        const style = getComputedStyle(element)
        return rect.width > 0
          && rect.height > 0
          && rect.left >= 0
          && rect.right <= window.innerWidth
          && rect.top >= 0
          && rect.bottom <= window.innerHeight
          && style.visibility !== 'hidden'
          && style.display !== 'none'
      })
      .slice(0, 12)
    const blockedControls = controls.flatMap((control) => {
      const rect = control.getBoundingClientRect()
      const hit = document.elementFromPoint(
        Math.max(0, Math.min(window.innerWidth - 1, rect.left + rect.width / 2)),
        Math.max(0, Math.min(window.innerHeight - 1, rect.top + rect.height / 2)),
      )
      return hit && (hit === control || control.contains(hit))
        ? []
        : [{ control: control.outerHTML.slice(0, 180), hit: hit?.outerHTML?.slice(0, 180) }]
    })
    const bounds = background.getBoundingClientRect()
    const clientWidth = document.documentElement.clientWidth
    const scrollWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)

    return {
      exists: true,
      variant: background.dataset.variant,
      ariaHidden: background.getAttribute('aria-hidden'),
      pointerEvents: backgroundStyle.pointerEvents,
      position: backgroundStyle.position,
      zIndex: backgroundStyle.zIndex,
      overflowX: backgroundStyle.overflowX,
      layerCount: layers.length,
      visibleLayerCount: visibleLayers.length,
      layers,
      focusableDescendants: background.querySelectorAll(focusableSelector).length,
      blockedControls,
      clientWidth,
      scrollWidth,
      horizontalOverflow: scrollWidth > clientWidth + 1,
      coversViewport: Math.abs(bounds.left) <= 1
        && Math.abs(bounds.top) <= 1
        && Math.abs(bounds.width - window.innerWidth) <= 1
        && Math.abs(bounds.height - window.innerHeight) <= 1,
    }
  })
}

function animatedBackgroundIssues(state, {
  expectedVariant,
  maxVisibleLayers,
  minAnimatedLayers = 1,
  maxAnimatedLayers = 2,
  reducedMotion = false,
}) {
  const issues = []
  if (!state.exists) issues.push('componente ausente')
  if (state.variant !== expectedVariant) issues.push(`variante ${state.variant}; esperada ${expectedVariant}`)
  if (state.ariaHidden !== 'true') issues.push('aria-hidden ausente')
  if (state.pointerEvents !== 'none') issues.push(`pointer-events ${state.pointerEvents}`)
  if (state.position !== 'fixed') issues.push(`posição ${state.position}`)
  if (state.zIndex !== '0') issues.push(`z-index ${state.zIndex}`)
  if (state.layerCount !== 3) issues.push(`${state.layerCount} camadas estruturais`)
  if (state.visibleLayerCount < 1 || state.visibleLayerCount > maxVisibleLayers) {
    issues.push(`${state.visibleLayerCount} camadas visíveis; máximo ${maxVisibleLayers}`)
  }
  if (state.focusableDescendants !== 0) issues.push(`${state.focusableDescendants} descendentes focáveis`)
  if (state.blockedControls?.length) issues.push(`${state.blockedControls.length} controles bloqueados`)
  if (state.horizontalOverflow) issues.push(`overflow ${state.scrollWidth}/${state.clientWidth}`)
  if (!state.coversViewport) issues.push('camada não cobre o viewport')
  const activeLayers = state.layers?.filter((layer) => layer.display !== 'none') ?? []
  const animatedLayerCount = activeLayers.reduce((total, layer) =>
    total
      + (layer.animationName === 'none' ? 0 : 1)
      + (layer.beforeAnimationName === 'none' ? 0 : 1), 0)
  if (reducedMotion && animatedLayerCount > 0) {
    issues.push('animação contínua ativa com movimento reduzido')
  }
  if (!reducedMotion
    && (animatedLayerCount < minAnimatedLayers || animatedLayerCount > maxAnimatedLayers)) {
    issues.push(`${animatedLayerCount} camadas animadas; esperado entre ${minAnimatedLayers} e ${maxAnimatedLayers}`)
  }
  return issues
}

async function getBackgroundAccessibilityState(context, page) {
  const client = await context.newCDPSession(page)
  const documentNode = await client.send('DOM.getDocument')
  const { nodeId } = await client.send('DOM.querySelector', {
    nodeId: documentNode.root.nodeId,
    selector: '[data-animated-background]',
  })
  const tree = await client.send('Accessibility.getPartialAXTree', {
    nodeId,
    fetchRelatives: false,
  })
  return {
    nodeCount: tree.nodes.length,
    nodes: tree.nodes.map((node) => ({
      role: node.role?.value,
      name: node.name?.value,
      ignored: node.ignored,
      ignoredReasons: node.ignoredReasons?.map((reason) => reason.name),
    })),
    allIgnored: tree.nodes.length > 0 && tree.nodes.every((node) => node.ignored),
  }
}

await mkdir(evidenceDirectory, { recursive: true })
await mkdir(rawDirectory, { recursive: true })

const browser = await chromium.launch({ headless: true })

try {
  const html = await (await fetch(baseURL)).text()
  const bootScriptPosition = html.indexOf("const storageKey = 'devclub-theme'")
  const modulePosition = html.indexOf('/src/main.jsx')
  truthy('Script de inicialização existe antes do módulo React', bootScriptPosition >= 0 && bootScriptPosition < modulePosition, {
    bootScriptPosition,
    modulePosition,
  })

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'dark',
    }, 'pre-react-theme')
    await page.route('**/src/main.jsx*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      await route.continue()
    })
    const navigation = page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('#root', { state: 'attached' })
    const beforeReact = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      source: document.documentElement.dataset.themeSource,
      colorScheme: getComputedStyle(document.documentElement).colorScheme,
      rootChildren: document.querySelector('#root')?.childElementCount,
    }))
    equal('Tema escuro é aplicado antes do React', beforeReact.theme, 'dark')
    equal('Preferência do sistema é resolvida antes do React', beforeReact.source, 'system')
    equal('color-scheme evita pintura clara antes do React', beforeReact.colorScheme, 'dark')
    equal('Verificação sem flash ocorre antes da montagem React', beforeReact.rootChildren, 0)
    await navigation
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'light',
    }, 'desktop-light')
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    const initial = await getThemeState(page)
    equal('Primeira visita segue sistema claro', initial.theme, 'light')
    equal('Fonte inicial clara é sistema', initial.source, 'system')
    equal('Ação clara oferece tema escuro', initial.label, 'Ativar tema escuro')
    equal('Title acompanha a ação para tema escuro', initial.title, initial.label)
    equal('Ícone inicial é lua', initial.iconPath, 'M20 15.2A8 8 0 0 1 8.8 4 8 8 0 1 0 20 15.2Z')
    equal('Área desktop tem largura mínima de 44 px', initial.width, 44)
    equal('Área desktop tem altura mínima de 44 px', initial.height, 44)
    equal('Marca verde permanece #494C3C', initial.brandMoss, '#494c3c')
    equal('Marca lima permanece #B5D900', initial.lime, '#b5d900')

    await page.locator('.theme-toggle--desktop').click()
    await waitForTheme(page, 'dark')
    const dark = await getThemeState(page)
    equal('Clique alterna para escuro', dark.theme, 'dark')
    equal('Preferência após clique é manual', dark.source, 'manual')
    equal('Ação escura oferece tema claro', dark.label, 'Ativar tema claro')
    equal('Ícone escuro é sol', dark.iconPath, 'M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z')
    equal('color-scheme acompanha tema escuro', dark.colorScheme, 'dark')
    equal('theme-color acompanha tema escuro', dark.metaThemeColor, '#11150e')
    equal('Preferência escura é salva', await page.evaluate((key) => localStorage.getItem(key), storageKey), 'dark')
    truthy('Tema escuro altera superfície e texto reais', dark.bodyBackground !== initial.bodyBackground && dark.bodyColor !== initial.bodyColor, {
      lightBackground: initial.bodyBackground,
      darkBackground: dark.bodyBackground,
      lightColor: initial.bodyColor,
      darkColor: dark.bodyColor,
    })

    await page.locator('a[href="/sobre"]').first().click()
    await page.waitForURL('**/sobre')
    equal('Tema persiste na navegação interna', (await getThemeState(page)).theme, 'dark')
    await page.reload({ waitUntil: 'domcontentloaded' })
    equal('Tema persiste após recarregar', (await getThemeState(page)).theme, 'dark')

    const button = page.locator('.theme-toggle--desktop')
    await button.focus()
    await page.keyboard.press('Enter')
    await waitForTheme(page, 'light')
    equal('Enter ativa botão nativo', (await getThemeState(page)).theme, 'light')
    await page.keyboard.press('Space')
    await waitForTheme(page, 'dark')
    equal('Espaço ativa botão nativo', (await getThemeState(page)).theme, 'dark')
    const outline = await button.evaluate((element) => {
      const style = getComputedStyle(element)
      return { width: style.outlineWidth, style: style.outlineStyle, color: style.outlineColor }
    })
    truthy('Foco do botão é visível', outline.width !== '0px' && outline.style !== 'none' && outline.color !== 'rgba(0, 0, 0, 0)', outline)
    await page.screenshot({ path: path.join(evidenceDirectory, `theme-dark-desktop${outputSuffix}.png`), fullPage: true })
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'dark',
    }, 'system-preference')
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    equal('Primeira visita segue sistema escuro', (await getThemeState(page)).theme, 'dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await waitForTheme(page, 'light')
    equal('Mudança do sistema atualiza sem preferência manual', (await getThemeState(page)).theme, 'light')
    await page.locator('.theme-toggle--desktop').click()
    await waitForTheme(page, 'dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await page.waitForTimeout(50)
    equal('Preferência manual bloqueia mudanças posteriores do sistema', (await getThemeState(page)).theme, 'dark')
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'dark',
    }, 'invalid-storage')
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    await page.evaluate((key) => localStorage.setItem(key, 'sepia'), storageKey)
    await page.reload({ waitUntil: 'domcontentloaded' })
    equal('Valor salvo inválido é ignorado em favor do sistema', (await getThemeState(page)).theme, 'dark')
    equal('Valor inválido não vira preferência manual', (await getThemeState(page)).source, 'system')
    await context.close()
  }

  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }]) {
    const scenario = `mobile-${viewport.width}`
    const { context, page } = await createPage(browser, {
      viewport,
      colorScheme: 'light',
      hasTouch: true,
      isMobile: true,
    }, scenario)
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'Abrir menu' }).tap()
    const mobileButton = page.locator('.theme-toggle--mobile')
    await mobileButton.waitFor({ state: 'visible' })
    const state = await getThemeState(page, '.theme-toggle--mobile')
    equal(`Botão móvel tem altura mínima em ${viewport.width}px`, state.height, 44)
    truthy(`Botão móvel é visível em ${viewport.width}px`, state.display !== 'none', state)
    await mobileButton.tap()
    await waitForTheme(page, 'dark')
    equal(`Toque alterna o tema em ${viewport.width}px`, (await getThemeState(page, '.theme-toggle--mobile')).theme, 'dark')
    if (viewport.width === 360) {
      await page.screenshot({ path: path.join(evidenceDirectory, `theme-dark-mobile-menu${outputSuffix}.png`), fullPage: true })
    }
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'light',
      reducedMotion: 'reduce',
    }, 'reduced-motion')
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    const styles = await page.locator('.theme-toggle--desktop').evaluate((element) => {
      const style = getComputedStyle(element)
      return { transitionDuration: style.transitionDuration, cursor: style.cursor }
    })
    truthy('Movimento reduzido elimina transição perceptível', styles.transitionDuration.split(',').every((duration) => Number.parseFloat(duration) <= 0.001), styles)
    truthy('Cursor nativo permanece disponível com movimento reduzido', styles.cursor !== 'none', styles)
    await page.locator('.theme-toggle--desktop').click()
    await waitForTheme(page, 'dark')
    equal('Botão funciona com movimento reduzido', (await getThemeState(page)).theme, 'dark')
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'dark',
    }, 'storage-unavailable', () => {
      const fail = () => { throw new DOMException('Storage blocked', 'SecurityError') }
      Object.defineProperty(Storage.prototype, 'getItem', { configurable: true, value: fail })
      Object.defineProperty(Storage.prototype, 'setItem', { configurable: true, value: fail })
    })
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    equal('Armazenamento bloqueado ainda respeita sistema', (await getThemeState(page)).theme, 'dark')
    await page.locator('.theme-toggle--desktop').click()
    await waitForTheme(page, 'light')
    equal('Armazenamento bloqueado mantém alternância na sessão', (await getThemeState(page)).theme, 'light')
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
    }, 'match-media-unavailable', () => {
      Object.defineProperty(window, 'matchMedia', { configurable: true, value: undefined })
    })
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    equal('Ausência de matchMedia usa fallback claro', (await getThemeState(page)).theme, 'light')
    await page.locator('.theme-toggle--desktop').click()
    await waitForTheme(page, 'dark')
    equal('Ausência de matchMedia não impede alternância', (await getThemeState(page)).theme, 'dark')
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 360, height: 900 },
      colorScheme: 'light',
    }, 'text-zoom')
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
    const reflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      verticalScroll: document.documentElement.scrollHeight > document.documentElement.clientHeight,
    }))
    truthy('Zoom de texto a 200% mantém reflow sem rolagem horizontal', reflow.scrollWidth <= reflow.clientWidth + 1, reflow)
    truthy('Zoom de texto preserva fluxo vertical', reflow.verticalScroll, reflow)
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 320, height: 900 },
      colorScheme: 'dark',
      reducedMotion: 'reduce',
    }, 'reflow-400')
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    const reflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    truthy('Reflow equivalente a 400% não cria rolagem horizontal', reflow.scrollWidth <= reflow.clientWidth + 1, reflow)
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'light',
      reducedMotion: 'no-preference',
    }, 'all-routes')
    for (const theme of ['light', 'dark']) {
      await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
      await page.evaluate(([key, value]) => localStorage.setItem(key, value), [storageKey, theme])
      for (const { route, variant, visualTarget } of routeCases) {
        await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' })
        equal(`Rota ${route} renderiza em tema ${theme}`, documentTheme(await getThemeState(page)), theme)
        const background = await getAnimatedBackgroundState(page)
        const issues = animatedBackgroundIssues(background, {
          expectedVariant: variant,
          maxVisibleLayers: 3,
        })
        record(
          `Fundo animado de ${route} é seguro e completo no tema ${theme}`,
          issues.length === 0,
          { route, theme, issues, background },
        )
        const audit = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        results.axe.push({
          route,
          viewport: 'desktop-1440',
          state: `tema-${theme}`,
          theme,
          violations: audit.violations.map(mapAxeRule),
          incomplete: audit.incomplete.map(mapAxeRule),
          passes: audit.passes.map(mapAxeRule),
        })
        await page.locator(visualTarget).scrollIntoViewIfNeeded()
        await page.waitForTimeout(120)
        await page.screenshot({
          path: path.join(
            evidenceDirectory,
            `animated-background-${routeSlug(route)}-${theme}-desktop${outputSuffix}.png`,
          ),
          fullPage: false,
        })
      }
    }

    const client = await context.newCDPSession(page)
    const tree = await client.send('Accessibility.getFullAXTree')
    const themeButton = tree.nodes.find((node) => node.role?.value === 'button' && node.name?.value?.startsWith('Ativar tema'))
    results.accessibilityTree = themeButton ?? null
    truthy('Botão aparece na árvore de acessibilidade com nome e papel', themeButton?.role?.value === 'button' && Boolean(themeButton?.name?.value), themeButton ?? {})
    const backgroundTree = await getBackgroundAccessibilityState(context, page)
    truthy('Fundo decorativo permanece ignorado na árvore de acessibilidade', backgroundTree.allIgnored, backgroundTree)
    await page.evaluate((key) => localStorage.setItem(key, 'light'), storageKey)
    await page.reload({ waitUntil: 'networkidle' })
    await page.screenshot({ path: path.join(evidenceDirectory, `theme-light-desktop${outputSuffix}.png`), fullPage: true })
    await context.close()
  }

  for (const viewport of [
    { name: 'mobile-320', width: 320, height: 800, maxVisibleLayers: 2 },
    { name: 'mobile-360', width: 360, height: 800, maxVisibleLayers: 2 },
    { name: 'tablet-768', width: 768, height: 1024, maxVisibleLayers: 3 },
    { name: 'mobile-landscape', width: 667, height: 375, maxVisibleLayers: 2 },
  ]) {
    for (const theme of ['light', 'dark']) {
      const { context, page } = await createPage(browser, {
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: theme,
        hasTouch: viewport.width < 768,
        isMobile: viewport.width < 768,
        reducedMotion: 'no-preference',
      }, `animated-${viewport.name}-${theme}`)
      await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
      await page.evaluate(([key, value]) => localStorage.setItem(key, value), [storageKey, theme])
      for (const { route, variant } of routeCases) {
        await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' })
        const background = await getAnimatedBackgroundState(page)
        const issues = animatedBackgroundIssues(background, {
          expectedVariant: variant,
          maxVisibleLayers: viewport.maxVisibleLayers,
        })
        if (viewport.width < 768 && background.layers?.[0]?.filter !== 'none') {
          issues.push(`blur móvel ainda ativo: ${background.layers[0].filter}`)
        }
        record(
          `Fundo de ${route} responde em ${viewport.name}, tema ${theme}`,
          issues.length === 0,
          { viewport, route, theme, issues, background },
        )
      }
      await context.close()
    }
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'dark',
      reducedMotion: 'reduce',
    }, 'animated-reduced-motion-all-routes')
    for (const { route, variant } of routeCases) {
      await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' })
      const background = await getAnimatedBackgroundState(page)
      const issues = animatedBackgroundIssues(background, {
        expectedVariant: variant,
        maxVisibleLayers: 3,
        reducedMotion: true,
      })
      record(
        `Movimento reduzido mantém composição estática completa em ${route}`,
        issues.length === 0,
        { route, issues, background },
      )
    }
    await context.close()
  }

  {
    const { context, page } = await createPage(browser, {
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'light',
      reducedMotion: 'no-preference',
    }, 'animated-render-stability')
    await page.goto(baseURL, { waitUntil: 'networkidle' })
    await page.evaluate(() => {
      document.querySelector('[data-animated-background]').dataset.auditIdentity = 'stable'
    })
    const frameSample = await page.evaluate(() => new Promise((resolve) => {
      const deltas = []
      let previous = performance.now()
      const started = previous
      const sample = (now) => {
        deltas.push(now - previous)
        previous = now
        if (now - started >= 1200) {
          resolve({
            frames: deltas.length,
            averageDelta: deltas.reduce((total, value) => total + value, 0) / deltas.length,
            maxDelta: Math.max(...deltas),
          })
          return
        }
        requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    }))
    const identityPreserved = await page.evaluate(() =>
      document.querySelector('[data-animated-background]')?.dataset.auditIdentity === 'stable')
    truthy('Fundo não causa rerender contínuo do componente React', identityPreserved)
    truthy(
      'Amostra de frames não indica bloqueio contínuo da interface',
      frameSample.frames >= 20 && frameSample.averageDelta < 50 && frameSample.maxDelta < 250,
      frameSample,
    )
    await context.close()
  }

  for (const theme of ['light', 'dark']) {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const { context, page } = await createPage(browser, {
        viewport: { width: 1440, height: 1000 },
        colorScheme: theme,
        reducedMotion,
      }, `texto-200-${theme}-${reducedMotion}`)
      for (const route of ['/', '/equipe']) {
        await page.goto(`${baseURL}${route}`, { waitUntil: 'networkidle' })
        await page.evaluate(([key, value]) => localStorage.setItem(key, value), [storageKey, theme])
        await page.reload({ waitUntil: 'networkidle' })
        await page.evaluate(() => {
          for (const element of document.querySelectorAll('h1, h2, h3, p, a, button, label, input, select, textarea, li')) {
            const size = Number.parseFloat(getComputedStyle(element).fontSize)
            if (Number.isFinite(size)) element.style.fontSize = `${size * 2}px`
          }
        })
        await page.waitForTimeout(120)
        const layout = await page.evaluate(() => ({
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
          hiddenReveal: [...document.querySelectorAll('.reveal')]
            .filter((element) => Number(getComputedStyle(element).opacity) === 0
              || getComputedStyle(element).visibility === 'hidden').length,
        }))
        truthy(
          `Texto 200% sem overflow em ${route}, ${theme}, movimento ${reducedMotion}`,
          layout.scrollWidth <= layout.clientWidth + 1 && layout.hiddenReveal === 0,
          { route, theme, reducedMotion, ...layout },
        )
      }
      await context.close()
    }
  }

  const axeViolations = results.axe.flatMap((entry) => entry.violations.map((violation) => ({
    route: entry.route,
    theme: entry.theme,
    ...violation,
  })))
  record('axe-core não detectou violações WCAG A/AA nas rotas e temas', axeViolations.length === 0, { violations: axeViolations })
  equal('Nenhum erro de console ou página foi observado', results.consoleErrors.length, 0)
} finally {
  await browser.close()
  await writeFile(
    path.join(rawDirectory, `theme-switch-validation-${auditDate}${outputSuffix}.json`),
    `${JSON.stringify(results, null, 2)}\n`,
  )
}

function documentTheme(state) {
  return state.theme
}
