# Relatório de acessibilidade — DevClub

## Resumo executivo

Auditoria de linha de base para WCAG 2.2 níveis A e AA. Foram identificados **0 achados confirmados** e **0 itens pendentes de verificação manual** após a revisão dos resultados incompletos do axe. Distribuição: P0 0, P1 0, P2 0, P3 0. Este documento registra evidências técnicas e não constitui certificação legal nem prova integral de conformidade.

## Ambiente da auditoria

| Campo | Valor |
| --- | --- |
| Data | 2026-07-23 |
| Alvo | WCAG 2.2 níveis A e AA |
| Aplicação | DevClub institucional |
| URL base | http://127.0.0.1:4173 |
| Navegador | 150.0.7871.124 |
| Motor automatizado | axe-core / @axe-core/playwright |

## Escopo executado

### Páginas e estados

- / — desktop-1440 — carrossel-alterado
- / — desktop-1440 — inicial
- / — mobile-320 — inicial
- / — mobile-360 — inicial
- / — mobile-360 — menu-movel-aberto
- / — mobile-landscape-800 — inicial
- / — tablet-768 — inicial
- /__auditoria-404 — desktop-1440 — inicial
- /__auditoria-404 — mobile-320 — inicial
- /__auditoria-404 — mobile-360 — inicial
- /__auditoria-404 — mobile-landscape-800 — inicial
- /__auditoria-404 — tablet-768 — inicial
- /contato — desktop-1440 — formulario-envio-vazio
- /contato — desktop-1440 — formulario-falha-servidor
- /contato — desktop-1440 — formulario-formatos-invalidos
- /contato — desktop-1440 — formulario-sucesso-confirmado
- /contato — desktop-1440 — inicial
- /contato — mobile-320 — inicial
- /contato — mobile-360 — inicial
- /contato — mobile-landscape-800 — inicial
- /contato — tablet-768 — inicial
- /equipe — desktop-1440 — inicial
- /equipe — mobile-320 — inicial
- /equipe — mobile-360 — inicial
- /equipe — mobile-landscape-800 — inicial
- /equipe — tablet-768 — inicial
- /projetos — desktop-1440 — inicial
- /projetos — mobile-320 — inicial
- /projetos — mobile-360 — inicial
- /projetos — mobile-landscape-800 — inicial
- /projetos — tablet-768 — inicial
- /sobre — desktop-1440 — inicial
- /sobre — mobile-320 — inicial
- /sobre — mobile-360 — inicial
- /sobre — mobile-landscape-800 — inicial
- /sobre — tablet-768 — inicial
- /solucoes — desktop-1440 — inicial
- /solucoes — mobile-320 — inicial
- /solucoes — mobile-360 — inicial
- /solucoes — mobile-landscape-800 — inicial
- /solucoes — tablet-768 — inicial

### Viewports

- 320 × 800 (mobile-320)
- 360 × 800 (mobile-360)
- 800 × 360 (mobile-landscape-800)
- 768 × 900 (tablet-768)
- 1440 × 1000 (desktop-1440)

### Ferramentas e comandos

- `npm run audit:a11y`
- Playwright com `@axe-core/playwright`, quando disponível
- Análise estática determinística do código-fonte
- Checklist manual pelos princípios Perceptível, Operável, Compreensível e Robusto

## Resultado automatizado

- Regras axe com falha, deduplicadas: 0
- Ocorrências axe: 0
- Regras axe aprovadas em pelo menos um estado: 28
- Tags axe utilizadas: wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa
- JSON bruto: `reports/accessibility/raw/wcag-audit-2026-07-23.json`

## Revisão manual e estática

- Arquivos revisados: src/App.css, src/App.jsx, src/components/ContactForm.jsx, src/config/contact.js, src/content/siteContent.js, src/index.css, src/main.jsx, src/theme-context.js, src/theme.jsx, index.html
- Verificações estáticas aprovadas: O documento declara lang="pt-BR". O código contém tratamento explícito para prefers-reduced-motion.
- Observações de teclado automatizadas: 5
- Leitor de tela real: não executado; requer verificação manual.

## Falhas confirmadas

Nenhuma falha foi confirmada pelas verificações executadas. Isso não implica conformidade.

## Resultados automatizados inconclusivos revisados manualmente

### A11Y-M-001 — Elements must meet minimum color contrast ratio thresholds

| Campo | Informação |
| --- | --- |
| ID | A11Y-M-001 |
| Prioridade | P2 — Importante |
| Critério WCAG | wcag143 |
| Status | Revisado — contraste confirmado |
| Rota | /, /__auditoria-404, /contato, /equipe, /projetos, /sobre, /solucoes |
| Componente | color-contrast |
| Seletor | .cta-section__inner > .reveal:nth-child(1) > .eyebrow; .cta-section__inner > .reveal:nth-child(1) > h2; .cta-section__inner > .reveal:nth-child(1) > p:nth-child(3); .culture__stamp |
| Evidência | `<p class="eyebrow"><span></span>Seu próximo capítulo</p>` |
| Impacto | Ensure the contrast between foreground and background colors meets WCAG 2 AA minimum contrast ratio thresholds |
| Reprodução | Abrir as rotas e estados indicados em desktop-1440, mobile-320, mobile-360, mobile-landscape-800, tablet-768; localizar o seletor e reproduzir a interação. |
| Esperado | A interface atende ao critério WCAG indicado em todos os estados. |
| Observado | O axe não determinou a cor de fundo por causa do gradiente e dos elementos decorativos sobrepostos. Na revisão dos extremos do gradiente, o texto principal da CTA obteve 9,71:1 a 11,64:1, o rótulo 5,41:1 a 6,48:1, a etiqueta da cultura 7,77:1 e o rótulo “Opcional” 4,84:1. |
| Recomendação | Nenhuma correção adicional é necessária no estado atual. Revalidar se as cores ou a composição do gradiente forem alteradas. |
| Ocorrências | 174; estados: carrossel-alterado, formulario-envio-vazio, formulario-falha-servidor, formulario-formatos-invalidos, formulario-sucesso-confirmado, inicial, menu-movel-aberto |


## Verificações aprovadas

- O documento declara lang="pt-BR".
- O código contém tratamento explícito para prefers-reduced-motion.
- / (mobile-360): Abre por toque e teclado, informa aria-expanded, foca o primeiro link, fecha com Escape e restaura o foco.
- / (desktop-1440): É o primeiro foco útil da página.
- / (desktop-1440): A ativação pelo teclado leva ao conteúdo principal.
- / (desktop-1440): Seta para a direita altera o cenário e mantém o foco no carrossel.
- / (desktop-1440): Todos os elementos alcançados por Tab têm indicador visível e não ficam totalmente encobertos.
- A revisão manual dos extremos do gradiente confirmou contraste mínimo de 5,41:1 para texto normal e 9,71:1 para o texto principal da CTA.
- O axe marcou 28 regras como aprovadas em pelo menos um estado; consultar o JSON para o escopo exato.

## Testes não executados e limitações

- A automação não substitui teste com leitor de tela real nem validação jurídica.
- Transparência e vidro translúcido continuam sujeitos à confirmação visual humana; o gradiente principal da CTA foi verificado pelos seus extremos.

## Plano de correção priorizado

| Ordem | Prioridade | Ação | Critério de aceite |
| --- | --- | --- | --- |
| — | — | Nenhuma correção pendente nos estados executados. | Revalidar após mudanças visuais ou funcionais. |

## Limitações e declaração

Testes automatizados cobrem apenas critérios detectáveis pelas ferramentas e estados alcançados. Transparência, gradientes, movimento, leitura contextual, zoom e compatibilidade com tecnologias assistivas exigem inspeção humana. Esta auditoria não constitui certificação legal nem prova integral de conformidade WCAG.

## Evidências

- JSON bruto: `reports/accessibility/raw/wcag-audit-2026-07-23.json`
- Capturas: `reports/accessibility/evidence/`
- Checklist: `.agents/skills/audit-wcag-accessibility/references/manual-checklist.md`
