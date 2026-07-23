# Padrões de engenharia

Aplicar estas regras ao criar, migrar ou aprimorar um site institucional. Preservar as convenções existentes quando forem mais específicas.

## Estrutura e alterações

- Ler instruções do repositório antes de editar.
- Identificar o gerenciador de pacotes pelo lockfile e não introduzir outro.
- Manter alterações existentes do usuário.
- Fazer mudanças pequenas e localizadas em correções; redesenhar somente quando autorizado.
- Não substituir configuração funcional sem uma razão demonstrável.
- Não adicionar dependência quando a plataforma, CSS ou stack atual resolverem o problema com clareza.

## HTML e semântica

- Usar `header`, `nav`, `main`, `section`, `article`, `aside` e `footer` conforme a função.
- Renderizar um `h1` principal por página e preservar hierarquia lógica.
- Usar `button` para ações e `a` para navegação.
- Manter listas com filhos `li` válidos.
- Ocultar arte puramente decorativa da árvore de acessibilidade.
- Fornecer texto alternativo equivalente para imagens informativas.
- Evitar ARIA quando HTML nativo já expressar nome, função e estado.

## React

- Componentizar por responsabilidade, reutilização ou isolamento de estado.
- Evitar wrappers que invalidem a semântica do elemento pai.
- Usar chaves estáveis derivadas dos dados.
- Manter efeitos com cleanup para listeners, observers, timers e requisições.
- Não armazenar em estado valores que possam ser derivados durante a renderização.
- Preservar navegação por teclado em componentes interativos.
- Ao implementar navegação client-side, atualizar título, estado atual e foco de forma previsível.

## TypeScript

- Modelar conteúdo e props com tipos explícitos e estreitos.
- Evitar `any`, casts amplos e supressões de erro.
- Representar estados assíncronos com uniões claras quando isso reduzir estados impossíveis.
- Validar dados externos na fronteira da aplicação.

## CSS

- Reutilizar tokens existentes para cor, espaço, tipografia, raio e movimento.
- Localizar e alterar a regra de origem; não acumular sobrescritas sem necessidade.
- Começar pelo fluxo normal e adicionar posicionamento absoluto somente quando seguro.
- Evitar alturas fixas em blocos com texto variável.
- Usar `min()`, `max()`, `clamp()` e grids flexíveis quando melhorarem reflow.
- Manter foco visível e não remover `outline` sem substituto equivalente.
- Respeitar `prefers-reduced-motion`.
- Testar contraste efetivo em transparências, imagens e gradientes.

## React Router e rotas

- Garantir que cada rota funcione por acesso direto e atualização.
- Fornecer uma rota 404 clara.
- Marcar o link atual programaticamente quando aplicável.
- Não usar links vazios, `href="#"` ou botões que imitam navegação.
- Atualizar metadados por página quando a aplicação for client-side.

## Formulários

- Associar labels persistentes aos campos.
- Usar `autocomplete`, tipos e modos de entrada adequados.
- Identificar obrigatoriedade antes do envio.
- Combinar mensagem específica, estado visual, `aria-invalid` e `aria-describedby`.
- Mover foco ao primeiro erro ou ao resumo conforme o fluxo.
- Preservar dados após falha recuperável.
- Bloquear envio duplicado e anunciar loading.
- Exibir sucesso somente após confirmação do servidor.
- Não registrar nem expor dados pessoais em console, URL ou mensagens internas.
- Não renderizar um formulário de produção sem endpoint autorizado.

## SEO e metadados

- Escrever `title` e meta description específicos e honestos.
- Definir idioma do documento e viewport.
- Incluir canonical, Open Graph, sitemap, robots e dados estruturados somente com URL e informações confirmadas.
- Não duplicar metadados contraditórios entre HTML e runtime.
- Preservar headings descritivos e conteúdo rastreável sem depender de animação.

## Performance

- Definir dimensões de imagens para evitar mudança de layout.
- Preferir formatos e tamanhos adequados ao uso.
- Carregar abaixo da dobra sob demanda quando isso não ocultar conteúdo essencial.
- Evitar bibliotecas, fontes e efeitos que ampliem o bundle sem benefício mensurável.
- Manter animações em propriedades de composição quando possível.

## Segurança e privacidade

- Nunca embutir segredos no frontend.
- Tratar variáveis `VITE_*` como públicas.
- Validar e higienizar dados no servidor, mesmo quando o cliente também valida.
- Adicionar analytics, cookies ou pixels somente quando autorizados e documentados.
- Não inventar políticas jurídicas; registrar a necessidade de revisão responsável.

## Validação

Executar scripts existentes de lint, tipos, testes e build. Corrigir apenas falhas relacionadas ao trabalho ou relatar claramente problemas preexistentes. Testar a aplicação renderizada, console, rotas, responsividade, teclado e formulários.

