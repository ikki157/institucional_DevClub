const observationDefinitions = {
  controlObservations: {
    label: 'Controle e navegação',
    impact: 'serious',
    tags: ['wcag243', 'wcag412'],
  },
  keyboardObservations: {
    label: 'Teclado e foco',
    impact: 'serious',
    tags: ['wcag211', 'wcag243', 'wcag2411'],
  },
  formObservations: {
    label: 'Formulário e validação',
    impact: 'serious',
    tags: ['wcag331', 'wcag332', 'wcag333', 'wcag412'],
  },
  layoutObservations: {
    label: 'Redimensionamento e reflow',
    impact: 'serious',
    tags: ['wcag144', 'wcag1410'],
  },
  motionObservations: {
    label: 'Movimento reduzido',
    impact: 'moderate',
    tags: ['wcag222', 'wcag233'],
  },
  accessibilityTreeObservations: {
    label: 'Árvore de acessibilidade',
    impact: 'serious',
    tags: ['wcag131', 'wcag412'],
  },
}

function slug(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase() || 'item'
}

function unique(values) {
  return [...new Set(values.filter((value) => value !== undefined && value !== null && value !== ''))]
}

function mergeFinding(target, incoming) {
  target.sources = unique([...target.sources, ...incoming.sources])
  target.routes = unique([...target.routes, ...incoming.routes]).sort()
  target.states = unique([...target.states, ...incoming.states]).sort()
  target.viewports = unique([...target.viewports, ...incoming.viewports]).sort()
  target.themes = unique([...target.themes, ...incoming.themes]).sort()
  target.targets = unique([...target.targets, ...incoming.targets])
  target.html = unique([...target.html, ...incoming.html])
  target.summaries = unique([...target.summaries, ...incoming.summaries])
  target.details.push(...incoming.details)
  target.occurrences += incoming.occurrences
}

function addFinding(map, incoming) {
  const existing = map.get(incoming.key)
  if (existing) mergeFinding(existing, incoming)
  else map.set(incoming.key, incoming)
}

function baseFinding({
  key,
  id,
  title,
  category,
  impact = 'moderate',
  tags = [],
  sources = [],
  routes = [],
  states = [],
  viewports = [],
  themes = [],
  targets = [],
  html = [],
  summaries = [],
  details = [],
  occurrences = 1,
}) {
  return {
    key,
    id,
    title,
    category,
    impact,
    tags,
    sources,
    routes,
    states,
    viewports,
    themes,
    targets,
    html,
    summaries,
    details,
    occurrences,
  }
}

function axeNodeSelector(node) {
  return JSON.stringify(node.target ?? [])
}

function reviewMatches(review, context) {
  if (review.ruleId && review.ruleId !== context.rule.id) return false
  if (review.sources?.length && !review.sources.includes(context.source)) return false
  if (review.routes?.length && !review.routes.includes(context.result.route)) return false
  if (review.themes?.length && !review.themes.includes(context.result.theme)) return false
  if (review.targets?.length) {
    const selector = (context.node.target ?? []).flat().join(' ')
    if (!review.targets.some((target) => selector.includes(target))) return false
  }
  return true
}

function processAxeResults({
  results,
  source,
  confirmedMap,
  pendingMap,
  reviewedMap,
  manualReviews,
  counters,
}) {
  for (const result of results ?? []) {
    for (const rule of result.violations ?? []) {
      counters.axeViolationNodes += rule.nodes.length
      addFinding(confirmedMap, baseFinding({
        key: `axe-violation:${rule.id}`,
        id: rule.id,
        title: rule.help || rule.description || rule.id,
        category: 'Violação axe',
        impact: rule.impact,
        tags: rule.tags,
        sources: [source],
        routes: [result.route],
        states: [result.state],
        viewports: [result.viewport],
        themes: [result.theme],
        targets: rule.nodes.map(axeNodeSelector),
        html: rule.nodes.map((node) => node.html),
        summaries: rule.nodes.map((node) => node.failureSummary),
        details: rule.nodes.map((node) => ({ source, result, ruleId: rule.id, node })),
        occurrences: rule.nodes.length,
      }))
    }

    for (const rule of result.incomplete ?? []) {
      for (const node of rule.nodes) {
        counters.axeIncompleteNodes += 1
        const context = { source, result, rule, node }
        const review = manualReviews.find((candidate) =>
          candidate.outcome === 'passed' && reviewMatches(candidate, context))
        if (review) {
          addFinding(reviewedMap, baseFinding({
            key: `manual-review:${review.id}`,
            id: review.id,
            title: review.title,
            category: 'Falso positivo ou resultado inconclusivo revisado',
            impact: rule.impact,
            tags: rule.tags,
            sources: [source],
            routes: [result.route],
            states: [result.state],
            viewports: [result.viewport],
            themes: [result.theme],
            targets: [axeNodeSelector(node)],
            html: [node.html],
            summaries: [review.conclusion],
            details: [{ source, result, ruleId: rule.id, node, review }],
          }))
          counters.reviewedIncompleteNodes += 1
        } else {
          addFinding(pendingMap, baseFinding({
            key: `axe-incomplete:${rule.id}`,
            id: rule.id,
            title: rule.help || rule.description || rule.id,
            category: 'Resultado axe inconclusivo',
            impact: rule.impact,
            tags: rule.tags,
            sources: [source],
            routes: [result.route],
            states: [result.state],
            viewports: [result.viewport],
            themes: [result.theme],
            targets: [axeNodeSelector(node)],
            html: [node.html],
            summaries: [node.failureSummary],
            details: [{ source, result, ruleId: rule.id, node }],
          }))
          counters.pendingIncompleteNodes += 1
        }
      }
    }
  }
}

function observationFailed(group, item) {
  if (item.passed === false) return true
  if (group === 'layoutObservations' && item.horizontalOverflow === true) return true
  if (group === 'controlObservations' && Array.isArray(item.issues) && item.issues.length > 0) return true
  if (group === 'accessibilityTreeObservations'
    && Array.isArray(item.unnamedInteractive)
    && item.unnamedInteractive.length > 0) return true
  return false
}

function observationPassed(group, item) {
  if (item.passed === true) return true
  if (group === 'layoutObservations' && item.horizontalOverflow === false) return true
  if (group === 'controlObservations' && Array.isArray(item.issues) && item.issues.length === 0) return true
  if (group === 'accessibilityTreeObservations'
    && Array.isArray(item.unnamedInteractive)
    && item.unnamedInteractive.length === 0) return true
  return false
}

function observationSummary(group, item) {
  if (group === 'layoutObservations' && item.horizontalOverflow) {
    return `Rolagem horizontal: clientWidth ${item.clientWidth}px, scrollWidth ${item.scrollWidth}px.`
  }
  if (item.check) return item.check
  if (item.test) return item.test
  if (item.issues?.length) return item.issues.map((issue) => issue.type).join(', ')
  if (item.unnamedInteractive?.length) return `${item.unnamedInteractive.length} controles sem nome acessível.`
  return 'A observação automatizada falhou.'
}

function processObservations(run, confirmedMap, passedChecks, counters) {
  for (const [group, definition] of Object.entries(observationDefinitions)) {
    for (const [index, item] of (run[group] ?? []).entries()) {
      const failed = observationFailed(group, item)
      if (failed) {
        counters.failedObservations += 1
        const itemName = item.control || item.test || item.state || `${definition.label} ${index + 1}`
        addFinding(confirmedMap, baseFinding({
          key: `observation:${group}:${slug(item.route)}:${slug(item.viewport)}:${slug(itemName)}`,
          id: `${group}-${index + 1}`,
          title: itemName,
          category: definition.label,
          impact: definition.impact,
          tags: definition.tags,
          sources: ['auditoria principal'],
          routes: [item.route],
          states: [item.state || item.check || item.test],
          viewports: [item.viewport],
          summaries: [observationSummary(group, item)],
          details: [{ group, item }],
        }))
      } else if (observationPassed(group, item)) {
        passedChecks.push({
          source: group,
          text: `${item.route || 'Projeto'} (${item.viewport || item.state || 'estado aplicável'}): ${
            item.check || item.test || item.control || definition.label
          }`,
        })
      }
    }
  }
}

function processStaticAnalysis(run, confirmedMap, pendingMap, passedChecks) {
  for (const [index, finding] of (run.staticAnalysis?.findings ?? []).entries()) {
    const target = finding.status === 'confirmed' ? confirmedMap : pendingMap
    addFinding(target, baseFinding({
      key: `static:${finding.id}:${finding.file}:${finding.line}`,
      id: finding.id,
      title: finding.message,
      category: 'Análise estática',
      impact: finding.status === 'confirmed' ? 'serious' : 'moderate',
      tags: [],
      sources: ['análise estática'],
      routes: [finding.file],
      states: [`linha ${finding.line ?? 'não disponível'}`],
      summaries: [finding.message],
      html: [finding.evidence],
      details: [{ index, finding }],
    }))
  }
  for (const passed of run.staticAnalysis?.passed ?? []) {
    passedChecks.push({ source: 'análise estática', text: passed })
  }
}

function processAuxiliaryAssertions(source, confirmedMap, passedChecks, counters) {
  for (const [index, assertion] of (source.assertions ?? []).entries()) {
    if (assertion.passed === false) {
      counters.failedAuxiliaryAssertions += 1
      addFinding(confirmedMap, baseFinding({
        key: `auxiliary-assertion:${source.name}:${index}:${slug(assertion.name || assertion.test)}`,
        id: `AUX-${slug(source.name)}-${index + 1}`,
        title: assertion.name || assertion.test || 'Verificação auxiliar',
        category: 'Teste auxiliar',
        impact: 'serious',
        tags: assertion.tags ?? [],
        sources: [source.name],
        routes: [assertion.route],
        states: [assertion.state],
        viewports: [assertion.viewport],
        summaries: [assertion.message || JSON.stringify(assertion.details ?? {})],
        details: [{ assertion }],
      }))
    } else if (assertion.passed === true) {
      passedChecks.push({ source: source.name, text: assertion.name || assertion.test || `Asserção ${index + 1}` })
    }
  }

  for (const [index, error] of (source.consoleErrors ?? []).entries()) {
    counters.failedAuxiliaryAssertions += 1
    addFinding(confirmedMap, baseFinding({
      key: `auxiliary-console:${source.name}:${index}`,
      id: `AUX-CONSOLE-${index + 1}`,
      title: 'Erro de console ou página',
      category: 'Teste auxiliar',
      impact: 'serious',
      sources: [source.name],
      states: [error.scenario],
      summaries: [error.message],
      details: [{ error }],
    }))
  }
}

export function aggregateAuditEvidence(run, auxiliarySources = []) {
  const confirmedMap = new Map()
  const pendingMap = new Map()
  const reviewedMap = new Map()
  const passedChecks = []
  const testsNotExecuted = [...(run.testsNotExecuted ?? [])]
  const manualReviews = [
    ...(run.manualReviews ?? []),
    ...auxiliarySources.flatMap((source) => source.manualReviews ?? []),
  ]
  const counters = {
    axeViolationNodes: 0,
    axeIncompleteNodes: 0,
    reviewedIncompleteNodes: 0,
    pendingIncompleteNodes: 0,
    failedObservations: 0,
    failedAuxiliaryAssertions: 0,
  }

  processAxeResults({
    results: run.automatedResults,
    source: 'auditoria principal',
    confirmedMap,
    pendingMap,
    reviewedMap,
    manualReviews,
    counters,
  })
  processObservations(run, confirmedMap, passedChecks, counters)
  processStaticAnalysis(run, confirmedMap, pendingMap, passedChecks)

  for (const source of auxiliarySources) {
    processAxeResults({
      results: source.automatedResults,
      source: source.name,
      confirmedMap,
      pendingMap,
      reviewedMap,
      manualReviews,
      counters,
    })
    processAuxiliaryAssertions(source, confirmedMap, passedChecks, counters)
    testsNotExecuted.push(...(source.testsNotExecuted ?? []))
  }

  for (const error of run.infrastructureErrors ?? []) {
    testsNotExecuted.push({
      test: `Infraestrutura: ${error.phase}`,
      reason: error.message,
      impact: error.detail || 'A cobertura relacionada pode estar incompleta.',
      source: 'auditoria principal',
    })
  }

  const expectedFailedObservations = Object.keys(observationDefinitions)
    .flatMap((group) => (run[group] ?? []).map((item) => ({ group, item })))
    .filter(({ group, item }) => observationFailed(group, item)).length
  if (expectedFailedObservations !== counters.failedObservations) {
    throw new Error(`Falhas de observação não agregadas: esperadas ${expectedFailedObservations}, agregadas ${counters.failedObservations}.`)
  }
  if (counters.axeIncompleteNodes !== counters.reviewedIncompleteNodes + counters.pendingIncompleteNodes) {
    throw new Error('Resultados axe incomplete foram omitidos da classificação manual.')
  }

  return {
    confirmed: [...confirmedMap.values()],
    pendingManual: [...pendingMap.values()],
    reviewedFalsePositives: [...reviewedMap.values()],
    testsNotExecuted,
    passedChecks,
    infrastructureErrors: run.infrastructureErrors ?? [],
    counters,
  }
}

export function evidenceSummary(evidence) {
  return {
    confirmedFindings: evidence.confirmed.length,
    confirmedOccurrences: evidence.confirmed.reduce((total, item) => total + item.occurrences, 0),
    pendingManual: evidence.pendingManual.length,
    pendingManualOccurrences: evidence.pendingManual.reduce((total, item) => total + item.occurrences, 0),
    reviewedFalsePositives: evidence.reviewedFalsePositives.length,
    reviewedOccurrences: evidence.reviewedFalsePositives.reduce((total, item) => total + item.occurrences, 0),
    testsNotExecuted: evidence.testsNotExecuted.length,
    passedChecks: evidence.passedChecks.length,
  }
}

export function assertReportConsistency({ evidence, report, summary = evidenceSummary(evidence) }) {
  const counted = (count, singular, plural) => `${count} ${count === 1 ? singular : plural}`
  const expectedPhrases = [
    `**${counted(summary.confirmedFindings, 'achado confirmado', 'achados confirmados')}**`,
    `**${counted(summary.pendingManual, 'item pendente de verificação manual', 'itens pendentes de verificação manual')}**`,
    `**${counted(summary.reviewedFalsePositives, 'grupo revisado', 'grupos revisados')}**`,
    `**${counted(summary.testsNotExecuted, 'teste não executado', 'testes não executados')}**`,
  ]
  for (const phrase of expectedPhrases) {
    if (!report.includes(phrase)) throw new Error(`Resumo do relatório não corresponde aos dados brutos: ausente "${phrase}".`)
  }
  if (summary.confirmedFindings > 0 && /0 achados confirmados/i.test(report)) {
    throw new Error('O relatório declara zero achados apesar de existirem falhas confirmadas.')
  }
  for (const finding of evidence.confirmed) {
    if (!report.includes(finding.title)) throw new Error(`Falha confirmada omitida do relatório: ${finding.title}`)
  }
  for (const finding of evidence.pendingManual) {
    if (!report.includes(finding.title)) throw new Error(`Item manual pendente omitido do relatório: ${finding.title}`)
  }
  for (const test of evidence.testsNotExecuted) {
    if (!report.includes(test.test)) throw new Error(`Teste não executado omitido do relatório: ${test.test}`)
  }
  return true
}

export const reportingInternals = {
  observationFailed,
  observationPassed,
  reviewMatches,
}
