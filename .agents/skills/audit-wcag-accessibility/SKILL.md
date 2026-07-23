---
name: audit-wcag-accessibility
description: Audit websites and React applications against WCAG 2.2 Levels A and AA using automated browser tests, static analysis, keyboard inspection, responsive checks, form validation tests, and manual accessibility review. Use when the user asks to test accessibility, run a WCAG audit, inspect keyboard navigation, validate contrast, check forms or ARIA, find accessibility failures, use axe, or generate an accessibility report.
---

# Audit WCAG accessibility

Estabelecer uma linha de base de acessibilidade do site deste repositório. Combinar evidência automatizada e revisão humana; nunca apresentar o resultado como certificação legal ou prova completa de conformidade.

## Restrições

- Auditar WCAG 2.2 níveis A e AA.
- Inspecionar e relatar; não modificar o código de produção sem pedido explícito.
- Não coletar dados pessoais, credenciais, tokens ou conteúdo privado.
- Não marcar um item como aprovado sem executá-lo.
- Tratar resultados automatizados como evidência parcial e revisar falsos positivos.
- Gerar relatórios e evidências somente em `reports/accessibility/`.

## Fluxo

1. Inspecionar `AGENTS.md`, `package.json`, lockfiles, scripts, framework, rotas, componentes, estilos, formulários e testes.
2. Descobrir todas as rotas públicas pelo código e pela navegação. Incluir uma rota desconhecida para validar a página 404.
3. Ler [references/manual-checklist.md](references/manual-checklist.md) antes de iniciar a revisão manual.
4. Iniciar ou conectar ao site local usando o gerenciador de pacotes do repositório. Respeitar `BASE_URL` quando informado.
5. Executar `npm run audit:a11y` ou:

   ```bash
   node .agents/skills/audit-wcag-accessibility/scripts/run-accessibility-audit.mjs
   ```

6. Confirmar que o JSON bruto foi escrito e é válido mesmo quando o comando retorna código diferente de zero.
7. Carregar e agregar também os arquivos auxiliares do mesmo run, incluindo estado público sem endpoint e validação de tema. Não usar um Markdown anterior como fonte da verdade.
8. Revisar cada violação, cada resultado `incomplete`, toda observação com `passed: false`, todo `horizontalOverflow: true`, erros de infraestrutura e testes não executados. Deduplicar causas, mas nunca omitir a ocorrência.
9. Descartar falsos positivos somente com evidência registrada: cores, fundo efetivo, razão, viewport, tema, método e artefato.
10. Testar manualmente teclado, foco, contraste efetivo, zoom, reflow, movimento reduzido, árvore de acessibilidade, formulários e estados dinâmicos. Usar a checklist; marcar bloqueios com precisão.
11. Executar `npm run test:a11y-report` quando o script estiver disponível. A geração deve falhar se o resumo contradisser os dados brutos.
12. Estruturar o relatório conforme [references/report-template.md](references/report-template.md), em português brasileiro.
13. Salvar a linha de base em `reports/accessibility/wcag-audit-YYYY-MM-DD.md`. Para uma reauditoria no mesmo dia, definir `AUDIT_OUTPUT_SUFFIX` e gerar um arquivo novo, sem sobrescrever a linha de base.

## Execução automatizada

Configurar quando necessário:

- `BASE_URL`: URL existente do site. Padrão: `http://127.0.0.1:4173`.
- `AUDIT_ROUTES`: rotas separadas por vírgulas; quando ausente, descobrir links internos e usar as rotas públicas deste projeto.
- `AUDIT_START_SERVER=0`: impedir que o script inicie o Vite.
- `PLAYWRIGHT_EXECUTABLE_PATH`: navegador Chromium compatível já instalado.
- `AUDIT_OUTPUT_SUFFIX`: sufixo seguro para JSON, relatório e evidências de uma reauditoria, por exemplo `post-fix`.
- `AUDIT_PUBLIC_CONTACT_URL`: URL auxiliar usada para validar o estado sem `VITE_CONTACT_ENDPOINT`.

Auditar os viewports de 320 × 800, 768 × 900 e 1440 × 1000. Cobrir estado inicial, menu móvel aberto, carrossel alterado e validação de formulário quando o formulário estiver publicamente disponível.

## Revisão manual

Registrar para cada falha: fonte bruta, rota, controle, passos, resultado esperado, resultado observado e impacto. Verificar especialmente:

- ordem de tabulação, link de salto, foco visível, restauração de foco e ausência de armadilhas;
- labels, erros, `aria-invalid`, `aria-describedby`, live regions e preservação de dados;
- contraste sobre gradientes, animações e superfícies de vidro;
- zoom de texto a 200%, reflow equivalente a 400%, orientação e alvos de toque;
- nome, função, valor e estados expostos a tecnologias assistivas;
- experiência com leitor de tela real, marcando-a como pendente quando não executada.

## Integridade do relatório

O relatório deve agregar:

- `automatedResults[].violations` e `automatedResults[].incomplete`;
- `controlObservations`, `keyboardObservations`, `formObservations`, `layoutObservations`, `motionObservations` e `accessibilityTreeObservations`;
- análise estática e erros de infraestrutura;
- auditorias auxiliares de contato público e tema;
- testes manuais não executados.

Qualquer `passed: false` e qualquer `horizontalOverflow: true` é uma falha confirmada até revisão explícita. Um `incomplete` do axe nunca é aprovação automática: deve permanecer pendente ou aparecer na seção de resultados revisados com evidência. Teste não executado não é item aprovado.

## Resultado

Separar falhas confirmadas, resultados revisados/falsos positivos, itens pendentes de verificação manual, verificações aprovadas e testes não executados. Os totais do resumo devem corresponder exatamente às seções detalhadas e ao JSON. Classificar prioridades como P0 Bloqueador, P1 Crítico, P2 Importante ou P3 Melhoria. O script deve retornar código não zero para qualquer falha confirmada agregada, mas sempre salvar JSON, evidências e relatório antes de terminar.
