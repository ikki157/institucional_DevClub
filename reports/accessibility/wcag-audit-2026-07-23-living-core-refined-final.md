# Relatório de acessibilidade pós-correção — DevClub

## Resumo executivo

Auditoria pós-correção para WCAG 2.2 níveis A e AA. Foram identificados **0 achados confirmados**, **1 item pendente de verificação manual**, **2 grupos revisados** e **1 teste não executado**. Distribuição: P0 0, P1 0, P2 0, P3 0. Os totais são derivados do JSON principal e dos arquivos auxiliares; este documento não constitui certificação legal.

## Ambiente da auditoria

| Campo | Valor |
| --- | --- |
| Data | 2026-07-23 |
| Alvo | WCAG 2.2 níveis A e AA |
| Aplicação | DevClub institucional |
| URL base | http://127.0.0.1:4173 |
| Navegador | 150.0.7871.124 |
| Motor automatizado | axe-core / @axe-core/playwright |

## Comparação antes e depois

| Grupo | Antes | Depois | Resultado |
| --- | --- | --- | --- |
| Foco em transição de rota — WCAG 2.4.3 | 1 falha registrada; foco terminava em body em / → /sobre. | 6/6 transições focam o h1 com indicador visível. | Corrigido |
| Contraste do contato público — WCAG 1.4.3 e 1.4.11 | 4 nós de violação axe registrados no auxiliar histórico. | 0 nós de violação em 10 estados do fallback (claro/escuro × 360/768/1440, incluindo validação e mensagem preparada); resultados inconclusivos têm revisão efetiva documentada. | Corrigido |
| Texto a 200% e reflow — WCAG 1.4.4 e 1.4.10 | /: 1478/1440px; /equipe: 1737/1440px | /: 1440/1440px; /equipe: 1440/1440px | Corrigido |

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

- Achados confirmados agregados: 0
- Ocorrências confirmadas agregadas: 0
- Nós axe com violação: 0
- Nós axe incomplete: 1814
- Nós incomplete revisados: 32
- Nós incomplete pendentes: 1782
- Regras axe aprovadas em pelo menos um estado: 28
- Tags axe utilizadas: wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa
- JSON bruto: `reports/accessibility/raw/wcag-audit-2026-07-23-living-core-refined-final.json`
- Fontes auxiliares: `reports/accessibility/raw/theme-switch-validation-2026-07-23-living-core-refined-final.json`, `reports/accessibility/raw/contact-public-state-2026-07-23-living-core-refined-final.json`

## Revisão manual e estática

- Arquivos revisados: src/App.css, src/App.jsx, src/components/AnimatedBackground.css, src/components/AnimatedBackground.jsx, src/components/ContactForm.jsx, src/config/contact.js, src/content/siteContent.js, src/index.css, src/living-core/LivingCoreCanvas.jsx, src/living-core/LivingCoreExperience.css, src/living-core/LivingCoreExperience.jsx, src/living-core/LivingCoreScene.jsx, src/living-core/livingCoreConfig.js, src/living-core/navigation.js, src/main.jsx, src/theme-context.js, src/theme.jsx, index.html
- Verificações estáticas aprovadas: O documento declara lang="pt-BR". O código contém tratamento explícito para prefers-reduced-motion.
- Observações de teclado automatizadas: 5
- Observações de controle: 84
- Observações de layout: 64
- Observações de formulário: 4

## Falhas confirmadas

Nenhuma falha foi confirmada pelas verificações executadas. Isso não implica conformidade integral.

## Resultados revisados e falsos positivos

### A11Y-R-001 — Contraste da CTA lima e da etiqueta de cultura

- Status: revisado, não confirmado como falha.
- Fontes: validação do seletor de tema.
- Rotas/estados: /, /equipe, /sobre — tema-dark, tema-light.
- Evidência: Os extremos do gradiente e a superfície sólida mantêm contraste AA.
- Método: Cálculo sRGB nos dois extremos do gradiente e na superfície sólida de marca.
- Ocorrências revisadas: 12.

| Tema | Viewport | Alvo | Primeiro plano | Fundo efetivo | Razão | Exigido |
| --- | --- | --- | --- | --- | --- | --- |
| light e dark | 320–1440 | Texto principal da CTA | #202418 | #B5D900 | 9.71:1 | 4.5:1 |
| light e dark | 320–1440 | Texto principal da CTA | #202418 | #D0E94E | 11.64:1 | 4.5:1 |
| light e dark | 320–1440 | Eyebrow da CTA | #494C3C | #B5D900 | 5.41:1 | 4.5:1 |
| light e dark | 320–1440 | Etiqueta de cultura | #EFF2E6 | #494C3C | 7.77:1 | 4.5:1 |

### A11Y-R-002 — Contraste efetivo do banner e do vidro no contato público

- Status: revisado, não confirmado como falha.
- Fontes: contato público sem endpoint.
- Rotas/estados: /contato — fallback-envio-vazio, fallback-mensagem-preparada, publico-sem-endpoint.
- Evidência: O pior caso calculado supera WCAG AA nos dois temas.
- Método: Composição alfa sRGB usando o extremo mais claro do gradiente, overlay radial, superfície de vidro e cor do texto.
- Ocorrências revisadas: 20.

| Tema | Viewport | Alvo | Primeiro plano | Fundo efetivo | Razão | Exigido |
| --- | --- | --- | --- | --- | --- | --- |
| light | mobile-360 e desktop-1440 | h1 | #F6F7F1 | #47502E | 7.98:1 | 3:1 |
| dark | mobile-360 e desktop-1440 | h1 | #F6F7F1 | #36401F | 10.21:1 | 3:1 |
| light | desktop-1440 | .page-banner__description > p | #DADBD8 | #303524 | 9.1:1 | 4.5:1 |
| dark | desktop-1440 | .page-banner__description > p | #D5D6D4 | #171C10 | 11.91:1 | 4.5:1 |


## Pendências de verificação manual

### A11Y-M-001 — Elements must meet minimum color contrast ratio thresholds

| Campo | Informação |
| --- | --- |
| ID | A11Y-M-001 |
| Prioridade | P2 — Importante |
| Critério WCAG | wcag143 |
| Status | Verificação manual pendente |
| Fonte | auditoria principal, validação do seletor de tema, contato público sem endpoint |
| Rota | /, /__auditoria-404, /contato, /equipe, /projetos, /rota-inexistente, /sobre, /solucoes |
| Componente | Resultado axe inconclusivo |
| Seletor | [".button--secondary.button[href$=\"solucoes\"]"]; [".cta-section__inner > .reveal:nth-child(1) > .eyebrow"]; [".cta-section__inner > .reveal:nth-child(1) > h2"]; [".cta-section__inner > .reveal:nth-child(1) > p:nth-child(3)"]; [".culture__stamp"]; [".footer__bottom > p:nth-child(1)"] |
| Evidência | `<a href="/solucoes" class="button button--secondary ">Explorar soluções<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>` |
| Impacto | Pessoas que usam teclado, ampliação ou tecnologia assistiva podem perder contexto, conteúdo ou operabilidade. |
| Reprodução | Abrir as rotas e estados carrossel-alterado, fallback-envio-vazio, fallback-mensagem-preparada, formulario-envio-vazio, formulario-falha-servidor, formulario-formatos-invalidos, formulario-sucesso-confirmado, inicial, menu-movel-aberto, publico-sem-endpoint, tema-dark, tema-light em desktop-1440, mobile-320, mobile-360, mobile-landscape-800, tablet-768; localizar o componente e reproduzir a verificação. |
| Esperado | A interface atende ao critério WCAG indicado em todos os estados. |
| Observado | Fix any of the following:   Element's background color could not be determined due to a pseudo element |
| Recomendação | Verificar manualmente o fundo efetivo no estado registrado, documentar o cálculo e só então classificar o resultado. |
| Ocorrências | 1782; temas: dark, light |


## Testes não executados

- **Leitor de tela real** — Não foi executado neste ambiente automatizado. Impacto: A experiência prática com NVDA, JAWS, VoiceOver ou TalkBack permanece sem confirmação.

## Verificações aprovadas

- / (mobile-320): Controle e navegação _(fonte: controlObservations)_
- / (mobile-320): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- / (mobile-360): Controle e navegação _(fonte: controlObservations)_
- / (mobile-360): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- / (mobile-360): Controle e navegação _(fonte: controlObservations)_
- / (mobile-landscape-800): Controle e navegação _(fonte: controlObservations)_
- / (mobile-landscape-800): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- / (tablet-768): Controle e navegação _(fonte: controlObservations)_
- / (tablet-768): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- / (desktop-1440): Controle e navegação _(fonte: controlObservations)_
- / (desktop-1440): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- / (desktop-1440): Próximo cenário _(fonte: controlObservations)_
- /__auditoria-404 (mobile-320): Controle e navegação _(fonte: controlObservations)_
- /__auditoria-404 (mobile-320): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /__auditoria-404 (mobile-360): Controle e navegação _(fonte: controlObservations)_
- /__auditoria-404 (mobile-360): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /__auditoria-404 (mobile-landscape-800): Controle e navegação _(fonte: controlObservations)_
- /__auditoria-404 (mobile-landscape-800): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /__auditoria-404 (tablet-768): Controle e navegação _(fonte: controlObservations)_
- /__auditoria-404 (tablet-768): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /__auditoria-404 (desktop-1440): Controle e navegação _(fonte: controlObservations)_
- /__auditoria-404 (desktop-1440): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /contato (mobile-320): Controle e navegação _(fonte: controlObservations)_
- /contato (mobile-320): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /contato (mobile-320): A página oferece o Instagram oficial como alternativa real ao formulário. _(fonte: controlObservations)_
- /contato (mobile-360): Controle e navegação _(fonte: controlObservations)_
- /contato (mobile-360): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /contato (mobile-360): A página oferece o Instagram oficial como alternativa real ao formulário. _(fonte: controlObservations)_
- /contato (mobile-landscape-800): Controle e navegação _(fonte: controlObservations)_
- /contato (mobile-landscape-800): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /contato (mobile-landscape-800): A página oferece o Instagram oficial como alternativa real ao formulário. _(fonte: controlObservations)_
- /contato (tablet-768): Controle e navegação _(fonte: controlObservations)_
- /contato (tablet-768): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /contato (tablet-768): A página oferece o Instagram oficial como alternativa real ao formulário. _(fonte: controlObservations)_
- /contato (desktop-1440): Controle e navegação _(fonte: controlObservations)_
- /contato (desktop-1440): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /contato (desktop-1440): A página oferece o Instagram oficial como alternativa real ao formulário. _(fonte: controlObservations)_
- /equipe (mobile-320): Controle e navegação _(fonte: controlObservations)_
- /equipe (mobile-320): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /equipe (mobile-360): Controle e navegação _(fonte: controlObservations)_
- /equipe (mobile-360): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /equipe (mobile-landscape-800): Controle e navegação _(fonte: controlObservations)_
- /equipe (mobile-landscape-800): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /equipe (tablet-768): Controle e navegação _(fonte: controlObservations)_
- /equipe (tablet-768): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /equipe (desktop-1440): Controle e navegação _(fonte: controlObservations)_
- /equipe (desktop-1440): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /projetos (mobile-320): Controle e navegação _(fonte: controlObservations)_
- /projetos (mobile-320): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /projetos (mobile-360): Controle e navegação _(fonte: controlObservations)_
- /projetos (mobile-360): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /projetos (mobile-landscape-800): Controle e navegação _(fonte: controlObservations)_
- /projetos (mobile-landscape-800): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /projetos (tablet-768): Controle e navegação _(fonte: controlObservations)_
- /projetos (tablet-768): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /projetos (desktop-1440): Controle e navegação _(fonte: controlObservations)_
- /projetos (desktop-1440): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /sobre (mobile-320): Controle e navegação _(fonte: controlObservations)_
- /sobre (mobile-320): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /sobre (mobile-360): Controle e navegação _(fonte: controlObservations)_
- /sobre (mobile-360): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /sobre (mobile-landscape-800): Controle e navegação _(fonte: controlObservations)_
- /sobre (mobile-landscape-800): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /sobre (tablet-768): Controle e navegação _(fonte: controlObservations)_
- /sobre (tablet-768): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /sobre (desktop-1440): Controle e navegação _(fonte: controlObservations)_
- /sobre (desktop-1440): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /solucoes (mobile-320): Controle e navegação _(fonte: controlObservations)_
- /solucoes (mobile-320): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /solucoes (mobile-360): Controle e navegação _(fonte: controlObservations)_
- /solucoes (mobile-360): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /solucoes (mobile-landscape-800): Controle e navegação _(fonte: controlObservations)_
- /solucoes (mobile-landscape-800): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /solucoes (tablet-768): Controle e navegação _(fonte: controlObservations)_
- /solucoes (tablet-768): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- /solucoes (desktop-1440): Controle e navegação _(fonte: controlObservations)_
- /solucoes (desktop-1440): O rodapé apresenta um único link oficial, nomeado, seguro e com alvo de toque confortável. _(fonte: controlObservations)_
- / → /sobre (desktop-1440): A navegação interna move foco ao h1, preserva contexto, título e indicador visível. _(fonte: controlObservations)_
- / → /solucoes (desktop-1440): A navegação interna move foco ao h1, preserva contexto, título e indicador visível. _(fonte: controlObservations)_
- / → /equipe (desktop-1440): A navegação interna move foco ao h1, preserva contexto, título e indicador visível. _(fonte: controlObservations)_
- / → /projetos (desktop-1440): A navegação interna move foco ao h1, preserva contexto, título e indicador visível. _(fonte: controlObservations)_
- / → /contato (desktop-1440): A navegação interna move foco ao h1, preserva contexto, título e indicador visível. _(fonte: controlObservations)_
- /sobre → / (desktop-1440): O retorno interno ao início move foco ao h1 e mantém indicador visível. _(fonte: controlObservations)_
- /sobre → / (desktop-1440): O histórico continua restaurando a rota anterior sem navegação duplicada. _(fonte: controlObservations)_
- / (mobile-360): Abre por toque e teclado, informa aria-expanded, foca o primeiro link, fecha com Escape e restaura o foco. _(fonte: keyboardObservations)_
- / (desktop-1440): É o primeiro foco útil da página. _(fonte: keyboardObservations)_
- / (desktop-1440): A ativação pelo teclado leva ao conteúdo principal. _(fonte: keyboardObservations)_
- / (desktop-1440): Seta para a direita altera o cenário e mantém o foco no carrossel. _(fonte: keyboardObservations)_
- / (desktop-1440): Todos os elementos alcançados por Tab têm indicador visível e não ficam totalmente encobertos. _(fonte: keyboardObservations)_
- Projeto (estado aplicável): Envio vazio _(fonte: formObservations)_
- Projeto (estado aplicável): Formatos inválidos e comprimento mínimo _(fonte: formObservations)_
- Projeto (estado aplicável): Preenchimento por teclado e falha de servidor _(fonte: formObservations)_
- Projeto (estado aplicável): Loading, envio duplicado e sucesso confirmado _(fonte: formObservations)_
- / (mobile-320): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (mobile-landscape-800): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (tablet-768): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (desktop-1440): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (mobile-320): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (mobile-landscape-800): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (tablet-768): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (desktop-1440): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (mobile-320): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (mobile-landscape-800): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (tablet-768): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (desktop-1440): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (mobile-320): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (mobile-landscape-800): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (tablet-768): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (desktop-1440): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (mobile-320): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (mobile-landscape-800): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (tablet-768): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (desktop-1440): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (mobile-320): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (mobile-landscape-800): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (tablet-768): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (desktop-1440): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (mobile-320): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (mobile-360): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (mobile-landscape-800): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (tablet-768): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (desktop-1440): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (reflow-200-equivalente-720): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (espacamento-wcag-1412): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (reflow-200-equivalente-720): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /__auditoria-404 (espacamento-wcag-1412): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (reflow-200-equivalente-720): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /contato (espacamento-wcag-1412): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (reflow-200-equivalente-720): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /equipe (espacamento-wcag-1412): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (reflow-200-equivalente-720): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /projetos (espacamento-wcag-1412): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (reflow-200-equivalente-720): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /sobre (espacamento-wcag-1412): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (reflow-200-equivalente-720): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (texto-200-simulado): Redimensionamento e reflow _(fonte: layoutObservations)_
- /solucoes (espacamento-wcag-1412): Redimensionamento e reflow _(fonte: layoutObservations)_
- / (prefers-reduced-motion): Movimento reduzido _(fonte: motionObservations)_
- /contato (prefers-reduced-motion): Movimento reduzido _(fonte: motionObservations)_
- / (estado aplicável): Árvore de acessibilidade _(fonte: accessibilityTreeObservations)_
- /__auditoria-404 (estado aplicável): Árvore de acessibilidade _(fonte: accessibilityTreeObservations)_
- /contato (estado aplicável): Árvore de acessibilidade _(fonte: accessibilityTreeObservations)_
- /equipe (estado aplicável): Árvore de acessibilidade _(fonte: accessibilityTreeObservations)_
- /projetos (estado aplicável): Árvore de acessibilidade _(fonte: accessibilityTreeObservations)_
- /sobre (estado aplicável): Árvore de acessibilidade _(fonte: accessibilityTreeObservations)_
- /solucoes (estado aplicável): Árvore de acessibilidade _(fonte: accessibilityTreeObservations)_
- O documento declara lang="pt-BR". _(fonte: análise estática)_
- O código contém tratamento explícito para prefers-reduced-motion. _(fonte: análise estática)_
- Script de inicialização existe antes do módulo React _(fonte: validação do seletor de tema)_
- Tema escuro é aplicado antes do React _(fonte: validação do seletor de tema)_
- Preferência do sistema é resolvida antes do React _(fonte: validação do seletor de tema)_
- color-scheme evita pintura clara antes do React _(fonte: validação do seletor de tema)_
- Verificação sem flash ocorre antes da montagem React _(fonte: validação do seletor de tema)_
- Primeira visita segue sistema claro _(fonte: validação do seletor de tema)_
- Fonte inicial clara é sistema _(fonte: validação do seletor de tema)_
- Ação clara oferece tema escuro _(fonte: validação do seletor de tema)_
- Title acompanha a ação para tema escuro _(fonte: validação do seletor de tema)_
- Ícone inicial é lua _(fonte: validação do seletor de tema)_
- Área desktop tem largura mínima de 44 px _(fonte: validação do seletor de tema)_
- Área desktop tem altura mínima de 44 px _(fonte: validação do seletor de tema)_
- Marca verde permanece #494C3C _(fonte: validação do seletor de tema)_
- Marca lima permanece #B5D900 _(fonte: validação do seletor de tema)_
- Clique alterna para escuro _(fonte: validação do seletor de tema)_
- Preferência após clique é manual _(fonte: validação do seletor de tema)_
- Ação escura oferece tema claro _(fonte: validação do seletor de tema)_
- Ícone escuro é sol _(fonte: validação do seletor de tema)_
- color-scheme acompanha tema escuro _(fonte: validação do seletor de tema)_
- theme-color acompanha tema escuro _(fonte: validação do seletor de tema)_
- Preferência escura é salva _(fonte: validação do seletor de tema)_
- Tema escuro altera superfície e texto reais _(fonte: validação do seletor de tema)_
- Tema persiste na navegação interna _(fonte: validação do seletor de tema)_
- Tema persiste após recarregar _(fonte: validação do seletor de tema)_
- Enter ativa botão nativo _(fonte: validação do seletor de tema)_
- Espaço ativa botão nativo _(fonte: validação do seletor de tema)_
- Foco do botão é visível _(fonte: validação do seletor de tema)_
- Primeira visita segue sistema escuro _(fonte: validação do seletor de tema)_
- Mudança do sistema atualiza sem preferência manual _(fonte: validação do seletor de tema)_
- Preferência manual bloqueia mudanças posteriores do sistema _(fonte: validação do seletor de tema)_
- Valor salvo inválido é ignorado em favor do sistema _(fonte: validação do seletor de tema)_
- Valor inválido não vira preferência manual _(fonte: validação do seletor de tema)_
- Botão móvel tem altura mínima em 360px _(fonte: validação do seletor de tema)_
- Botão móvel é visível em 360px _(fonte: validação do seletor de tema)_
- Toque alterna o tema em 360px _(fonte: validação do seletor de tema)_
- Botão móvel tem altura mínima em 768px _(fonte: validação do seletor de tema)_
- Botão móvel é visível em 768px _(fonte: validação do seletor de tema)_
- Toque alterna o tema em 768px _(fonte: validação do seletor de tema)_
- Movimento reduzido elimina transição perceptível _(fonte: validação do seletor de tema)_
- Cursor nativo permanece disponível com movimento reduzido _(fonte: validação do seletor de tema)_
- Botão funciona com movimento reduzido _(fonte: validação do seletor de tema)_
- Armazenamento bloqueado ainda respeita sistema _(fonte: validação do seletor de tema)_
- Armazenamento bloqueado mantém alternância na sessão _(fonte: validação do seletor de tema)_
- Ausência de matchMedia usa fallback claro _(fonte: validação do seletor de tema)_
- Ausência de matchMedia não impede alternância _(fonte: validação do seletor de tema)_
- Zoom de texto a 200% mantém reflow sem rolagem horizontal _(fonte: validação do seletor de tema)_
- Zoom de texto preserva fluxo vertical _(fonte: validação do seletor de tema)_
- Reflow equivalente a 400% não cria rolagem horizontal _(fonte: validação do seletor de tema)_
- Rota / renderiza em tema light _(fonte: validação do seletor de tema)_
- Fundo animado de / é seguro e completo no tema light _(fonte: validação do seletor de tema)_
- Rota /sobre renderiza em tema light _(fonte: validação do seletor de tema)_
- Fundo animado de /sobre é seguro e completo no tema light _(fonte: validação do seletor de tema)_
- Rota /solucoes renderiza em tema light _(fonte: validação do seletor de tema)_
- Fundo animado de /solucoes é seguro e completo no tema light _(fonte: validação do seletor de tema)_
- Rota /equipe renderiza em tema light _(fonte: validação do seletor de tema)_
- Fundo animado de /equipe é seguro e completo no tema light _(fonte: validação do seletor de tema)_
- Rota /projetos renderiza em tema light _(fonte: validação do seletor de tema)_
- Fundo animado de /projetos é seguro e completo no tema light _(fonte: validação do seletor de tema)_
- Rota /contato renderiza em tema light _(fonte: validação do seletor de tema)_
- Fundo animado de /contato é seguro e completo no tema light _(fonte: validação do seletor de tema)_
- Rota /rota-inexistente renderiza em tema light _(fonte: validação do seletor de tema)_
- Fundo animado de /rota-inexistente é seguro e completo no tema light _(fonte: validação do seletor de tema)_
- Rota / renderiza em tema dark _(fonte: validação do seletor de tema)_
- Fundo animado de / é seguro e completo no tema dark _(fonte: validação do seletor de tema)_
- Rota /sobre renderiza em tema dark _(fonte: validação do seletor de tema)_
- Fundo animado de /sobre é seguro e completo no tema dark _(fonte: validação do seletor de tema)_
- Rota /solucoes renderiza em tema dark _(fonte: validação do seletor de tema)_
- Fundo animado de /solucoes é seguro e completo no tema dark _(fonte: validação do seletor de tema)_
- Rota /equipe renderiza em tema dark _(fonte: validação do seletor de tema)_
- Fundo animado de /equipe é seguro e completo no tema dark _(fonte: validação do seletor de tema)_
- Rota /projetos renderiza em tema dark _(fonte: validação do seletor de tema)_
- Fundo animado de /projetos é seguro e completo no tema dark _(fonte: validação do seletor de tema)_
- Rota /contato renderiza em tema dark _(fonte: validação do seletor de tema)_
- Fundo animado de /contato é seguro e completo no tema dark _(fonte: validação do seletor de tema)_
- Rota /rota-inexistente renderiza em tema dark _(fonte: validação do seletor de tema)_
- Fundo animado de /rota-inexistente é seguro e completo no tema dark _(fonte: validação do seletor de tema)_
- Botão aparece na árvore de acessibilidade com nome e papel _(fonte: validação do seletor de tema)_
- Fundo decorativo permanece ignorado na árvore de acessibilidade _(fonte: validação do seletor de tema)_
- Fundo de / responde em mobile-320, tema light _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em mobile-320, tema light _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em mobile-320, tema light _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em mobile-320, tema light _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em mobile-320, tema light _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em mobile-320, tema light _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em mobile-320, tema light _(fonte: validação do seletor de tema)_
- Fundo de / responde em mobile-320, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em mobile-320, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em mobile-320, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em mobile-320, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em mobile-320, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em mobile-320, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em mobile-320, tema dark _(fonte: validação do seletor de tema)_
- Fundo de / responde em mobile-360, tema light _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em mobile-360, tema light _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em mobile-360, tema light _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em mobile-360, tema light _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em mobile-360, tema light _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em mobile-360, tema light _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em mobile-360, tema light _(fonte: validação do seletor de tema)_
- Fundo de / responde em mobile-360, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em mobile-360, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em mobile-360, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em mobile-360, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em mobile-360, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em mobile-360, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em mobile-360, tema dark _(fonte: validação do seletor de tema)_
- Fundo de / responde em tablet-768, tema light _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em tablet-768, tema light _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em tablet-768, tema light _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em tablet-768, tema light _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em tablet-768, tema light _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em tablet-768, tema light _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em tablet-768, tema light _(fonte: validação do seletor de tema)_
- Fundo de / responde em tablet-768, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em tablet-768, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em tablet-768, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em tablet-768, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em tablet-768, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em tablet-768, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em tablet-768, tema dark _(fonte: validação do seletor de tema)_
- Fundo de / responde em mobile-landscape, tema light _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em mobile-landscape, tema light _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em mobile-landscape, tema light _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em mobile-landscape, tema light _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em mobile-landscape, tema light _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em mobile-landscape, tema light _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em mobile-landscape, tema light _(fonte: validação do seletor de tema)_
- Fundo de / responde em mobile-landscape, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /sobre responde em mobile-landscape, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /solucoes responde em mobile-landscape, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /equipe responde em mobile-landscape, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /projetos responde em mobile-landscape, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /contato responde em mobile-landscape, tema dark _(fonte: validação do seletor de tema)_
- Fundo de /rota-inexistente responde em mobile-landscape, tema dark _(fonte: validação do seletor de tema)_
- Movimento reduzido mantém composição estática completa em / _(fonte: validação do seletor de tema)_
- Movimento reduzido mantém composição estática completa em /sobre _(fonte: validação do seletor de tema)_
- Movimento reduzido mantém composição estática completa em /solucoes _(fonte: validação do seletor de tema)_
- Movimento reduzido mantém composição estática completa em /equipe _(fonte: validação do seletor de tema)_
- Movimento reduzido mantém composição estática completa em /projetos _(fonte: validação do seletor de tema)_
- Movimento reduzido mantém composição estática completa em /contato _(fonte: validação do seletor de tema)_
- Movimento reduzido mantém composição estática completa em /rota-inexistente _(fonte: validação do seletor de tema)_
- Fundo não causa rerender contínuo do componente React _(fonte: validação do seletor de tema)_
- Amostra de frames não indica bloqueio contínuo da interface _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /, light, movimento no-preference _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /equipe, light, movimento no-preference _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /, light, movimento reduce _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /equipe, light, movimento reduce _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /, dark, movimento no-preference _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /equipe, dark, movimento no-preference _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /, dark, movimento reduce _(fonte: validação do seletor de tema)_
- Texto 200% sem overflow em /equipe, dark, movimento reduce _(fonte: validação do seletor de tema)_
- axe-core não detectou violações WCAG A/AA nas rotas e temas _(fonte: validação do seletor de tema)_
- Nenhum erro de console ou página foi observado _(fonte: validação do seletor de tema)_
- Contato público mantém formulário e canais honestos, light, mobile-360 _(fonte: contato público sem endpoint)_
- Contato público mantém formulário e canais honestos, light, tablet-768 _(fonte: contato público sem endpoint)_
- Contato público mantém formulário e canais honestos, light, desktop-1440 _(fonte: contato público sem endpoint)_
- Fallback valida no blur e revalida durante a correção, light _(fonte: contato público sem endpoint)_
- Fallback valida envio vazio e move foco, light _(fonte: contato público sem endpoint)_
- Fallback valida formatos específicos, light _(fonte: contato público sem endpoint)_
- Fallback prepara, copia e preserva dados sem sucesso falso, light _(fonte: contato público sem endpoint)_
- Contato público mantém formulário e canais honestos, dark, mobile-360 _(fonte: contato público sem endpoint)_
- Contato público permanece visível com movimento reduzido, mobile-360 _(fonte: contato público sem endpoint)_
- Contato público mantém formulário e canais honestos, dark, tablet-768 _(fonte: contato público sem endpoint)_
- Contato público permanece visível com movimento reduzido, tablet-768 _(fonte: contato público sem endpoint)_
- Contato público mantém formulário e canais honestos, dark, desktop-1440 _(fonte: contato público sem endpoint)_
- Contato público permanece visível com movimento reduzido, desktop-1440 _(fonte: contato público sem endpoint)_
- Fallback valida no blur e revalida durante a correção, dark _(fonte: contato público sem endpoint)_
- Fallback valida envio vazio e move foco, dark _(fonte: contato público sem endpoint)_
- Fallback valida formatos específicos, dark _(fonte: contato público sem endpoint)_
- Fallback prepara, copia e preserva dados sem sucesso falso, dark _(fonte: contato público sem endpoint)_

## Erros de infraestrutura

- Nenhum erro de infraestrutura foi registrado.

## Plano de correção priorizado

| Ordem | Prioridade | Ação | Critério de aceite |
| --- | --- | --- | --- |
| — | — | Concluir as verificações manuais pendentes. | Evidência registrada para cada ocorrência. |

## Limitações e declaração

- Contraste sobre gradientes, animação e vidro translúcido requer confirmação visual humana.

Testes automatizados cobrem apenas critérios detectáveis pelas ferramentas e estados alcançados. Transparência, movimento, leitura contextual e compatibilidade com tecnologias assistivas exigem inspeção humana. Esta auditoria não constitui certificação legal nem prova integral de conformidade WCAG.

## Evidências

- JSON bruto: `reports/accessibility/raw/wcag-audit-2026-07-23-living-core-refined-final.json`
- Capturas: `reports/accessibility/evidence/`
- Arquivos auxiliares: `reports/accessibility/raw/theme-switch-validation-2026-07-23-living-core-refined-final.json`, `reports/accessibility/raw/contact-public-state-2026-07-23-living-core-refined-final.json`
- Checklist: `.agents/skills/audit-wcag-accessibility/references/manual-checklist.md`
