# Habilidades e Padrões de Engenharia (Skills)

## 1. Padrões React & TypeScript
*   **Componentização:** Crie componentes funcionais pequenos, de responsabilidade única.
*   **Hooks:** Utilize Hooks do React (`useState`, `useEffect`, `useContext`) para gerenciamento de estado. Evite lógicas complexas diretamente no JSX; extraia para funções auxiliares ou custom hooks.
*   **Tipagem (TypeScript):** Tipagem estrita é obrigatória. Defina `interfaces` claras para todas as props e respostas de API. Não utilize `any`.

## 2. Acessibilidade (WCAG)
*   **Semântica:** Use HTML semântico (`<main>`, `<section>`, `<nav>`, `<button>`). Nunca use um `<div>` com `onClick` se a ação for um botão nativo.
*   **Leitores de Tela:** Forneça atributos `aria-*` apropriados (como `aria-pressed`, `aria-checked`, `aria-label` para ícones).
*   **Contraste e Foco:** Garanta que estados de foco (`:focus`, `:focus-visible`) sejam evidentes e que cores de texto tenham alto contraste.

## 3. Segurança e Performance
*   **Sanitização:** Nunca injete HTML puro (`dangerouslySetInnerHTML`) a menos que seja estritamente necessário e sanitizado.
*   **Data Fetching:** Trate estados de `loading` e `error` em todas as chamadas de API. Evite re-renders desnecessários.
*   **Estilização:** Reaproveite o CSS Vanilla existente sempre que possível, importando os arquivos no React ou migrando para CSS Modules se houver risco de colisão de classes.
*   **Manutenção de CSS:** É terminantemente proibido adicionar regras no final do arquivo para sobrescrever estilos antigos. Você deve usar a ferramenta de busca para localizar o seletor original no arquivo e alterar as propriedades diretamente nele. O CSS deve permanecer organizado por seções lógicas. Se for um componente 100% novo, insira-o junto ao grupo de componentes semelhantes, nunca largado de forma isolada no rodapé do documento.

## 4. Fidelidade Visual Absoluta ⚠️ REGRA ESTRITA
*   **Nunca modifique classes CSS, cores, margens, espaçamentos ou a estrutura visual do código legado a menos que explicitamente solicitado.** O design original (`src/styles/style.css`) é a fonte da verdade.
*   Ao componentizar HTML legado em React, use **exatamente as mesmas classes CSS** que existiam no HTML original. Não crie classes novas onde já existem classes legadas equivalentes.
*   Sua função ao migrar é **injetar estado React** no layout que já existia — não redesenhar, não simplificar, não "melhorar" visualmente por conta própria.
*   Se o layout legado usa `.servico-card`, `.card-content`, `.card-title`, `.card-badge`, use essas mesmas classes no JSX. Nunca as substitua por `.procedimento-card__nome` ou equivalentes inventados.
*   Em caso de dúvida entre fidelidade ao design e uma melhoria não solicitada, **sempre escolha fidelidade**.

## 5. Consistência de Componentes
*   **Border-radius uniforme:** Todos os botões de uma mesma família visual (`.btn`, `.btn-card`, `.fab-cta`) devem compartilhar o mesmo valor de `border-radius`. Nunca crie variações sem motivo semântico.
*   **Design Responsivo Uniforme:** Em mobile (`max-width: 768px`), grupos de botões horizontais devem virar colunas (`flex-direction: column`). Cada botão no grupo deve receber `flex: 1` para largura uniforme.
*   **Conforto Visual (WCAG):** Evite fundos 100% brancos (`#ffffff`) em seções de leitura. Prefira a variável `--color-light` (`#fdfaf6`) ou tons bege/off-white da paleta. Títulos em fundos claros devem usar `--color-dark` para garantir ratio ≥ 4.5:1 (WCAG AA).
*   **Logos sem fundo:** Imagens de logo nunca devem ter `background-color`. Use `background: transparent` explícito se necessário. Remova `border-radius` ou formatos ovais da `<img>` da logo.
*   **Botões em flex-wrap sem esticar:** Em grupos de botões com `flex-wrap: wrap`, não use `flex: 1` solto sem definir um `max-width`. Prefira `width: 200px; max-width: 100%` no desktop e `width: 100%; max-width: 300px` no mobile, combinado com `align-items: center` no container.

## 6. React Router v6 — Rotas Aninhadas e Contexto ⚠️ REGRA ESTRITA

*   **NUNCA passe estado ou funções via `props` para componentes que são renderizados como rotas filhas de um `<Outlet/>`.**
*   O mecanismo correto é:
    1.  **Componente pai (ex: `EspacoShell`):** declare o estado, monte o objeto de contexto e injete via `<Outlet context={seuEstado satisfies SuaTipagem} />`.
    2.  **Componentes filhos (ex: `AnamneseScreen`, `AgendamentoScreen`):** recupere o contexto com `const ctx = useOutletContext<SuaTipagem>()`. Esses componentes **não aceitam props externas** de rota.
*   **As rotas filhas são declaradas no `App.tsx`** (ou no arquivo de rotas de alto nível), como `<Route>` aninhados dentro do pai — nunca dentro do próprio componente pai com um `<Routes>` interno.
*   Exemplo correto:
    ```tsx
    // App.tsx — rotas declaradas aqui, aninhadas
    <Route path="/:espacoSlug" element={<EspacoShell />}>
      <Route index element={<VitrineScreen />} />
      <Route path="anamnese" element={<AnamneseScreen />} />
    </Route>

    // EspacoShell.tsx — injeta contexto via Outlet
    <Outlet context={outletContext satisfies EspacoOutletContext} />

    // AnamneseScreen.tsx — consome sem nenhuma prop
    const { setDadosClienteTemporario } = useOutletContext<EspacoOutletContext>();
    ```

## 7. Ferramentas de Build — Vite vs Webpack ⚠️ REGRA ESTRITA

*   **NUNCA utilize a propriedade `historyApiFallback` dentro do `vite.config.ts`.** Essa é uma configuração exclusiva do Webpack Dev Server e não existe no tipo `ServerOptions` do Vite — causa o erro `ts(2769)`.
*   O Vite gerencia o fallback de rotas SPA (Single Page Application) **nativamente** no ambiente de desenvolvimento. Nenhuma configuração extra é necessária.
*   Em produção, o fallback deve ser configurado no servidor de hospedagem (ex: Cloudflare Pages `_redirects`, Nginx `try_files`, etc.) — nunca no `vite.config.ts`.

## 8. Arquitetura de Dados (TypeScript) ⚠️ REGRA ESTRITA

*   **Sincronização de Schema (DB -> Front-end):** SEMPRE que o esquema do banco de dados ou da API for alterado, é OBRIGATÓRIO auditar e atualizar imediatamente as interfaces TypeScript no Front-end e revisar as chamadas de propriedades nos componentes de renderização antes de avançar. Nunca assuma que propriedades antigas continuarão funcionando.
*   **Programação Defensiva:** Sempre utilize fallback para valores numéricos vindo de API ao utilizar funções de formatação (exemplo: `Number(valor || 0).toFixed(2)`) para evitar o erro `Uncaught TypeError: Cannot read properties of undefined (reading 'toFixed')`.