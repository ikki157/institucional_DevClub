# Checklist manual WCAG 2.2 A e AA

Use `Automático`, `Parcial` ou `Manual` para indicar o método. Registre `Aprovado`, `Falha`, `Verificação manual` ou `Não executado`; nunca suponha aprovação.

## Perceptível

### Alternativas e estrutura

- [ ] `Parcial` — Imagens informativas têm `alt` equivalente; imagens decorativas usam `alt=""` ou ficam ocultas da árvore.
- [ ] `Manual` — Arte CSS, ícones e conteúdo visual não omitem informação necessária.
- [ ] `Parcial` — Cada página tem um `h1`, títulos em ordem lógica e landmarks semânticos.
- [ ] `Parcial` — Labels, instruções e relações visuais estão programaticamente associadas.
- [ ] `Manual` — Ordem de leitura permanece significativa sem CSS.

### Cor, contraste e mídia

- [ ] `Automático` — Texto normal atinge 4,5:1 e texto grande atinge 3:1 em fundos sólidos.
- [ ] `Manual` — Texto sobre gradientes, animação, arte e vidro translúcido mantém contraste em todos os estados.
- [ ] `Manual` — Cor não é o único meio para comunicar estado, erro, seleção ou instrução.
- [ ] `Parcial` — Controles, bordas necessárias, ícones e foco atingem contraste não textual de 3:1.
- [ ] `Manual` — Áudio ou vídeo, se houver, possui alternativas, controles e legendas adequadas.

### Reflow e ampliação

- [ ] `Manual` — Texto ampliado a 200% não perde conteúdo ou funcionalidade.
- [ ] `Manual` — Reflow equivalente a 320 CSS px não cria rolagem em duas dimensões, salvo conteúdo essencial.
- [ ] `Manual` — Zoom até 400% mantém controles, mensagens e conteúdo alcançáveis.
- [ ] `Parcial` — Mobile retrato, mobile paisagem, tablet e desktop não têm corte ou sobreposição.
- [ ] `Manual` — Espaçamento de texto do WCAG 1.4.12 não causa perda de conteúdo.

## Operável

### Teclado e foco

- [ ] `Manual` — Toda ação funciona com teclado sem armadilhas.
- [ ] `Manual` — Ordem de foco acompanha a leitura e a intenção visual.
- [ ] `Manual` — O link “Pular para o conteúdo” é o primeiro foco útil e move o foco ao conteúdo.
- [ ] `Manual` — Foco é sempre visível, contrastante e não fica totalmente encoberto.
- [ ] `Manual` — Menu móvel abre pelo teclado, informa `aria-expanded`, fecha com Escape e restaura foco.
- [ ] `Manual` — Carrossel funciona com Tab, Enter/Espaço e setas conforme documentado.
- [ ] `Manual` — Formulários podem ser preenchidos, corrigidos e enviados apenas com teclado.

### Alvos, navegação e tempo

- [ ] `Parcial` — Alvos de ponteiro atendem 24 × 24 CSS px ou possuem espaçamento/exceção válida.
- [ ] `Manual` — Links e botões têm propósito compreensível e comportamento coerente.
- [ ] `Parcial` — Navegação repetida mantém ordem e identificação consistentes.
- [ ] `Manual` — Não existe limite de tempo sem extensão, pausa ou aviso aplicável.
- [ ] `Manual` — Arrastar não é o único modo de operar uma função.

### Movimento

- [ ] `Parcial` — `prefers-reduced-motion` remove ou reduz movimento não essencial.
- [ ] `Manual` — Conteúdo essencial continua visível quando animações são desativadas.
- [ ] `Manual` — Não há flashes acima dos limites seguros.
- [ ] `Manual` — Movimento iniciado automaticamente por mais de cinco segundos pode ser pausado, salvo exceção.
- [ ] `Manual` — Cursor customizado não substitui o nativo em toque ou movimento reduzido.

## Compreensível

### Linguagem e consistência

- [ ] `Automático` — Documento declara `lang="pt-BR"` e mudanças de idioma são marcadas.
- [ ] `Manual` — Rótulos, instruções e navegação usam linguagem consistente e direta.
- [ ] `Manual` — Foco ou entrada de dados não provoca mudança inesperada de contexto.
- [ ] `Manual` — Ajuda e informações repetidas aparecem de modo consistente quando aplicável.

### Formulários e erros

- [ ] `Parcial` — Todo campo possui label persistente, nome acessível e autocomplete adequado.
- [ ] `Manual` — Campos obrigatórios e opcionais são identificados antes da interação.
- [ ] `Manual` — Envio vazio, e-mail/telefone inválidos, seleção ausente e texto curto produzem mensagens específicas.
- [ ] `Parcial` — Erros combinam texto, ícone/estado visual e atributos como `aria-invalid` e `aria-describedby`.
- [ ] `Manual` — Resumo de erros é anunciado e foco vai ao primeiro campo inválido ou ao resumo.
- [ ] `Manual` — Dados permanecem preenchidos após erro recuperável.
- [ ] `Manual` — Envio duplicado é impedido, loading é explicado e sucesso só aparece após confirmação real.
- [ ] `Manual` — Falhas de rede/servidor não expõem detalhes internos.

## Robusto

### Nome, função, valor e status

- [ ] `Automático` — IDs são únicos e ARIA usado é válido.
- [ ] `Parcial` — Links, botões e campos têm nome, função, valor e estados corretos.
- [ ] `Parcial` — Controles iconográficos possuem nome acessível.
- [ ] `Parcial` — `aria-current`, `aria-expanded`, `aria-invalid` e estados desabilitados refletem a interface.
- [ ] `Manual` — Mensagens dinâmicas são anunciadas sem mover foco desnecessariamente.
- [ ] `Manual` — Conteúdo decorativo não polui a árvore de acessibilidade.
- [ ] `Manual` — A árvore de acessibilidade preserva landmarks, títulos, nomes e descrições.
- [ ] `Manual` — Fluxos principais são verificados com leitor de tela real; se não, registrar como pendente.

## Registro de falha manual

Para cada falha, registrar:

1. rota e viewport;
2. controle ou componente;
3. passos exatos;
4. comportamento esperado;
5. comportamento observado;
6. critério WCAG e nível;
7. impacto para pessoas com deficiência;
8. evidência e recomendação.
