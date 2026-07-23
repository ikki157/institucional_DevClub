# Checklist de QA institucional

Usar esta checklist antes de concluir. Marcar somente verificações realmente executadas e registrar bloqueios.

## Sumário

- [Conteúdo e confiança](#conteúdo-e-confiança)
- [Rotas e navegação](#rotas-e-navegação)
- [Layout responsivo](#layout-responsivo)
- [Acessibilidade](#acessibilidade)
- [Formulários](#formulários)
- [SEO e metadados](#seo-e-metadados)
- [Qualidade técnica](#qualidade-técnica)
- [Inspeção visual](#inspeção-visual)
- [Entrega](#entrega)

## Conteúdo e confiança

- [ ] Nome, oferta e público estão claros no primeiro bloco.
- [ ] CTA principal tem texto e destino reais.
- [ ] Não existem contatos, números, clientes, depoimentos ou certificações inventados.
- [ ] Placeholders e conteúdo conceitual estão identificados.
- [ ] Navegação e headings usam terminologia consistente.
- [ ] Não há texto de preenchimento, promessa vaga ou seção redundante.

## Rotas e navegação

- [ ] Todas as rotas públicas abrem por navegação e acesso direto.
- [ ] Atualizar a página preserva a rota.
- [ ] A página 404 orienta a recuperação.
- [ ] Logo, cabeçalho, rodapé, CTAs e âncoras têm destinos corretos.
- [ ] Não existem `href="#"`, links vazios ou controles sem ação.
- [ ] O item atual da navegação é perceptível visual e programaticamente.

## Layout responsivo

Verificar ao menos:

- [ ] mobile estreito, entre 320 e 360 CSS px;
- [ ] tablet ou largura intermediária;
- [ ] desktop largo;
- [ ] menu móvel aberto;
- [ ] conteúdo longo e rodapé;
- [ ] orientação paisagem quando relevante.

Confirmar:

- [ ] ausência de rolagem horizontal não essencial;
- [ ] ausência de texto cortado ou sobreposto;
- [ ] controles e CTAs continuam alcançáveis;
- [ ] imagens e arte não encobrem conteúdo;
- [ ] a ordem visual continua coerente com a leitura.

## Acessibilidade

- [ ] Existe um `h1` e uma hierarquia lógica por página.
- [ ] Landmarks e listas preservam HTML válido.
- [ ] Links, botões e campos têm nomes compreensíveis.
- [ ] Toda ação pode ser operada por teclado.
- [ ] A ordem de foco é lógica e o foco permanece visível.
- [ ] Menu, carrossel, acordeão ou diálogo expõem função e estado.
- [ ] Imagens informativas têm alternativa; arte decorativa está oculta.
- [ ] Texto normal, texto grande, controles e foco têm contraste suficiente.
- [ ] Contraste foi revisado também sobre vidro, imagem e gradiente.
- [ ] Movimento reduzido mantém todo conteúdo essencial disponível.
- [ ] Alvos interativos têm tamanho ou espaçamento adequado.

Quando houver um skill de auditoria WCAG no repositório, executá-lo e revisar manualmente seus resultados; não tratar automação como certificação.

## Formulários

- [ ] Labels e instruções permanecem visíveis.
- [ ] Obrigatoriedade e formato são explicados.
- [ ] Envio vazio e valores inválidos geram mensagens específicas.
- [ ] Erros combinam texto, estado visual e atributos acessíveis.
- [ ] Foco chega ao erro ou resumo apropriado.
- [ ] Dados permanecem preenchidos após falha recuperável.
- [ ] Loading bloqueia duplicidade e comunica progresso.
- [ ] Sucesso aparece somente após confirmação real.
- [ ] Falha de rede/servidor é compreensível e não expõe detalhes internos.
- [ ] O endpoint e o tratamento de dados foram autorizados.

## SEO e metadados

- [ ] Cada rota possui título e descrição específicos.
- [ ] O idioma do documento está correto.
- [ ] Canonical e URL social correspondem ao ambiente, quando configurados.
- [ ] Open Graph, ícones e dados estruturados usam ativos e dados reais.
- [ ] Sitemap e robots refletem as rotas e o ambiente, quando aplicáveis.

## Qualidade técnica

- [ ] Lint passou.
- [ ] Verificação de tipos passou, quando existente.
- [ ] Testes passaram, quando existentes.
- [ ] Build de produção passou.
- [ ] Console do navegador não apresenta erro introduzido.
- [ ] Requisições essenciais não falham.
- [ ] Não foram adicionados segredos, dados pessoais ou dependências desnecessárias.
- [ ] O bundle e os ativos permanecem proporcionais ao projeto.

## Inspeção visual

- [ ] Topo, meio e final de cada página principal foram inspecionados.
- [ ] Estados hover, foco, ativo, loading, erro e sucesso foram verificados quando aplicáveis.
- [ ] Tipografia, espaçamento, bordas, raios e cores formam um sistema coerente.
- [ ] Não existem artefatos de animação, flash de conteúdo ou seções invisíveis.
- [ ] Capturas ou evidências foram registradas quando úteis.

## Entrega

- [ ] Arquivos alterados e validações executadas estão documentados.
- [ ] Suposições e conteúdo pendente estão explícitos.
- [ ] Integrações não testadas são descritas como pendentes.
- [ ] A instrução para executar ou visualizar o projeto está correta.
- [ ] Nenhuma validação parcial é apresentada como conclusão completa.
