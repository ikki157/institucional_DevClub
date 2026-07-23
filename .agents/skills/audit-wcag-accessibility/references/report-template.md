# Relatório de acessibilidade — WCAG 2.2 A e AA

## Resumo executivo

Informar escopo, resultado geral, riscos principais e natureza parcial da auditoria. Apresentar totais distintos de falhas confirmadas, verificações manuais pendentes, resultados revisados e testes não executados. Não declarar certificação ou conformidade legal.

## Ambiente da auditoria

| Campo | Valor |
| --- | --- |
| Data | YYYY-MM-DD |
| Alvo | WCAG 2.2 níveis A e AA |
| Aplicação/versão |  |
| URL base |  |
| Navegador |  |
| Sistema |  |

## Escopo executado

### Páginas e estados

- Rotas:
- Estados interativos:
- Formulários:

### Viewports

- 320 × 800
- 768 × 900
- 1440 × 1000
- Ampliação/reflow adicional:

### Ferramentas e comandos

Listar somente ferramentas e comandos realmente executados.

## Resultado automatizado

Apresentar total de violações deduplicadas, ocorrências, impactos, rotas e estados. Referenciar o JSON bruto.

## Revisão manual

Resumir teclado, foco, contraste, reflow, movimento, formulários, semântica e árvore de acessibilidade. Indicar leitor de tela como pendente quando não utilizado.

## Falhas confirmadas

Agrupar ocorrências causadas pelo mesmo componente ou problema.

### A11Y-000 — Título conciso

| Campo | Informação obrigatória |
| --- | --- |
| ID | A11Y-000 |
| Prioridade | P0, P1, P2 ou P3 |
| Critério WCAG | Número, nome e nível |
| Status | Confirmado |
| Rota | Rota(s) afetada(s) |
| Componente | Área da interface |
| Seletor | Seletor CSS quando disponível |
| Evidência | HTML, captura ou comportamento observado |
| Impacto | Efeito para pessoas com deficiência |
| Reprodução | Passos exatos |
| Esperado | Comportamento acessível esperado |
| Observado | Comportamento atual |
| Recomendação | Correção concreta |
| Ocorrências | Total e locais afetados |

## Resultados revisados e falsos positivos

Registrar a fonte automatizada, a justificativa da revisão e a evidência usada. Para contraste efetivo, incluir cores de primeiro plano, fundos efetivos, razões calculadas, viewports, temas e capturas.

## Pendências de verificação manual

Usar a mesma estrutura, com `Status: Verificação manual`. Explicar por que a evidência disponível não confirma a falha.

## Verificações aprovadas

Listar somente itens efetivamente testados, incluindo rota, viewport/estado e método.

## Testes não executados

Registrar teste, motivo do bloqueio e impacto da limitação. Não converter bloqueio em aprovação.

## Consistência obrigatória

- Toda observação com `passed: false` aparece em falhas confirmadas ou possui revisão explícita.
- Todo `horizontalOverflow: true` aparece para investigação.
- Violações de arquivos auxiliares entram nos totais.
- Resultados axe `incomplete` ficam pendentes ou revisados, nunca aprovados automaticamente.
- Erros de infraestrutura e leitor de tela não executado aparecem separadamente.
- Os totais do resumo correspondem às seções e aos arquivos brutos.
- A geração falha se o relatório afirmar zero achados diante de evidência bruta contrária.

## Plano de correção priorizado

| Ordem | Prioridade | Ação | Componentes | Critério de aceite |
| --- | --- | --- | --- | --- |
| 1 |  |  |  |  |

## Limitações e declaração

Explicar cobertura, limitações de automação, transparência/gradientes, tecnologias assistivas e dados dinâmicos. Declarar que a auditoria não constitui certificação legal nem prova integral de conformidade WCAG.

## Evidências

- JSON bruto:
- Capturas:
- Arquivos-fonte revisados:
