import assert from 'node:assert/strict'
import test from 'node:test'
import {
  aggregateAuditEvidence,
  assertReportConsistency,
  evidenceSummary,
} from '../scripts/reporting.mjs'

function emptyRun(overrides = {}) {
  return {
    automatedResults: [],
    controlObservations: [],
    keyboardObservations: [],
    formObservations: [],
    layoutObservations: [],
    motionObservations: [],
    accessibilityTreeObservations: [],
    staticAnalysis: { findings: [], passed: [] },
    manualReviews: [],
    testsNotExecuted: [],
    infrastructureErrors: [],
    ...overrides,
  }
}

test('inclui controlObservation com passed false como falha confirmada', () => {
  const evidence = aggregateAuditEvidence(emptyRun({
    controlObservations: [{
      route: '/sobre',
      viewport: 'desktop-1440',
      state: 'transicao-de-rota',
      control: 'Foco após navegação',
      check: 'O foco deve chegar ao h1.',
      passed: false,
    }],
  }))
  assert.equal(evidence.confirmed.length, 1)
  assert.equal(evidence.confirmed[0].category, 'Controle e navegação')
})

test('inclui horizontalOverflow true mesmo sem campo passed', () => {
  const evidence = aggregateAuditEvidence(emptyRun({
    layoutObservations: [{
      route: '/',
      viewport: 'texto-200-simulado',
      state: 'texto-ampliado-200',
      clientWidth: 1440,
      scrollWidth: 1478,
      horizontalOverflow: true,
    }],
  }))
  assert.equal(evidence.confirmed.length, 1)
  assert.match(evidence.confirmed[0].summaries[0], /1478px/)
})

test('inclui violação axe de arquivo auxiliar', () => {
  const evidence = aggregateAuditEvidence(emptyRun(), [{
    name: 'contato público',
    automatedResults: [{
      route: '/contato',
      viewport: 'mobile-360',
      state: 'sem-endpoint',
      violations: [{
        id: 'color-contrast',
        impact: 'serious',
        tags: ['wcag143'],
        help: 'Contraste mínimo',
        nodes: [{
          target: ['.contact-unavailable p'],
          html: '<p>Contato indisponível</p>',
          failureSummary: 'Contraste de 3:1; esperado 4.5:1.',
        }],
      }],
      incomplete: [],
    }],
  }])
  assert.equal(evidence.confirmed.length, 1)
  assert.ok(evidence.confirmed[0].sources.includes('contato público'))
})

test('axe incomplete permanece pendente quando não foi revisado', () => {
  const evidence = aggregateAuditEvidence(emptyRun({
    automatedResults: [{
      route: '/',
      viewport: 'desktop-1440',
      state: 'inicial',
      violations: [],
      incomplete: [{
        id: 'color-contrast',
        impact: 'serious',
        tags: ['wcag143'],
        help: 'Contraste mínimo',
        nodes: [{
          target: ['h1'],
          html: '<h1>Título</h1>',
          failureSummary: 'Fundo não determinado.',
        }],
      }],
    }],
  }))
  assert.equal(evidence.pendingManual.length, 1)
  assert.equal(evidence.counters.pendingIncompleteNodes, 1)
})

test('mantém teste manual não executado separado dos aprovados', () => {
  const evidence = aggregateAuditEvidence(emptyRun({
    testsNotExecuted: [{
      test: 'Leitor de tela real',
      reason: 'Não disponível no ambiente automatizado.',
      impact: 'Compatibilidade prática não confirmada.',
    }],
  }))
  assert.equal(evidence.testsNotExecuted.length, 1)
  assert.equal(evidence.passedChecks.length, 0)
})

test('falha quando o relatório declara zero apesar dos dados brutos', () => {
  const evidence = aggregateAuditEvidence(emptyRun({
    controlObservations: [{
      route: '/',
      viewport: 'desktop-1440',
      control: 'Controle com falha',
      check: 'Falha reproduzida.',
      passed: false,
    }],
  }))
  const summary = evidenceSummary(evidence)
  const contradictoryReport = [
    '**0 achados confirmados**',
    `**${summary.pendingManual} itens pendentes de verificação manual**`,
    `**${summary.reviewedFalsePositives} grupos revisados**`,
    `**${summary.testsNotExecuted} testes não executados**`,
    'Controle com falha',
  ].join('\n')
  assert.throws(
    () => assertReportConsistency({ evidence, summary, report: contradictoryReport }),
    /não corresponde|declara zero/i,
  )
})
