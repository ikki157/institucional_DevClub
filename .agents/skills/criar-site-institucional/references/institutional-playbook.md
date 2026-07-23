# Playbook de sites institucionais

Use este material para tomar decisões de conteúdo, arquitetura e direção visual. Adapte-o ao contexto real; não transforme a lista em um conjunto obrigatório de seções.

## Sumário

- [1. Definir a estratégia](#1-definir-a-estratégia)
- [2. Organizar a narrativa](#2-organizar-a-narrativa)
- [3. Escolher a arquitetura](#3-escolher-a-arquitetura)
- [4. Definir a direção visual](#4-definir-a-direção-visual)
- [5. Escrever conteúdo seguro](#5-escrever-conteúdo-seguro)
- [6. Decidir o que não publicar](#6-decidir-o-que-não-publicar)

## 1. Definir a estratégia

Antes de desenhar, registrar:

- organização e setor;
- público primário e nível de conhecimento;
- problema que o site precisa resolver;
- ação principal esperada;
- diferenciais confirmados;
- restrições de conteúdo, marca, prazo e integração.

Resumir a direção em uma frase operacional, por exemplo: “institucional técnico e próximo, com foco em demonstrar capacidade e iniciar conversas qualificadas”.

## 2. Organizar a narrativa

Construir a página como uma sequência de respostas:

1. O que a organização faz?
2. Para quem?
3. Por que isso importa?
4. Por que confiar?
5. Como funciona?
6. Qual é o próximo passo?

Manter apenas blocos que respondam a uma dessas perguntas. Evitar repetir a mesma promessa no hero, nos diferenciais e no CTA final.

### Hero

- Escrever um título específico, compreensível sem contexto adicional.
- Explicar oferta, público ou resultado em uma frase de apoio.
- Usar um CTA principal com destino real.
- Reservar o CTA secundário para uma alternativa relevante, não para decoração.
- Não usar estatísticas, clientes ou selos sem fonte confirmada.

### Confiança

Priorizar evidências verificáveis:

- projetos e resultados autorizados;
- processo explicado com clareza;
- pessoas e especialidades reais;
- tecnologias ou métodos efetivamente utilizados;
- endereço, registro ou canais oficiais quando fornecidos.

Quando não houver prova pública, omitir o bloco ou identificá-lo como conteúdo pendente no código. Não fabricar logos, depoimentos ou números.

### Serviços e diferenciais

- Nomear serviços pela necessidade atendida.
- Explicar benefício, escopo e limite em texto curto.
- Diferenciar capacidade de promessa: “desenvolvimento de produto” é capacidade; “dobramos sua receita” exige prova.
- Evitar vários cards com textos intercambiáveis.

### Processo, projetos e equipe

- Mostrar etapas somente quando refletem a prática real.
- Identificar exemplos conceituais como conceituais.
- Não representar placeholders de equipe como pessoas reais.
- Para cases, separar contexto, intervenção e resultado confirmado.

### Contato

- Exibir somente canais oficiais.
- Se não houver destino de envio, não simular formulário funcional.
- Informar claramente indisponibilidade ou configuração pendente.
- Pedir apenas dados necessários e explicar estados de erro e sucesso.

## 3. Escolher a arquitetura

Usar página única quando a oferta for simples e o conteúdo couber em uma narrativa curta. Usar múltiplas rotas quando houver intenção própria de busca, conteúdo aprofundado ou públicos distintos.

Arquiteturas comuns:

- `/`: proposta, confiança, capacidades e próximo passo;
- `/sobre`: história e princípios confirmados;
- `/solucoes`: frentes de trabalho e escopo;
- `/projetos`: cases ou exemplos claramente rotulados;
- `/equipe`: pessoas e cultura;
- `/contato`: canais e formulário real.

Adicionar rotas apenas quando houver conteúdo suficiente. Garantir navegação direta, página 404 e títulos de documento específicos.

## 4. Definir a direção visual

Escolher:

- uma lógica tipográfica;
- uma escala de espaçamento;
- largura de leitura e containers;
- paleta funcional com contraste;
- família coerente de superfícies e controles;
- regra de imagem e ilustração;
- comportamento de movimento.

Usar tendências apenas quando reforçarem a identidade. Glassmorphism, gradientes, cursores customizados e animações exigem contraste, fallback e propósito claros.

### Mobile

- Reordenar conteúdo conforme a prioridade, não apenas empilhar colunas.
- Manter título, proposta e CTA visíveis sem competição.
- Preservar alvos de toque, foco, leitura e espaçamento.
- Reduzir arte que encubra texto ou cause overflow.
- Testar menu aberto, conteúdos longos e rodapé.

## 5. Escrever conteúdo seguro

- Preferir frases concretas e curtas.
- Explicar termos técnicos quando o público não for especialista.
- Evitar superlativos sem evidência.
- Não inventar dados corporativos ou jurídicos.
- Marcar no código todo placeholder que depende do cliente.
- Manter a mesma terminologia em navegação, headings e CTAs.

## 6. Decidir o que não publicar

Omitir ou deixar pendente quando faltar confirmação para:

- contatos, endereço e redes sociais;
- nomes, cargos e fotos;
- clientes, depoimentos e resultados;
- certificações, prêmios e registros;
- preços e condições;
- políticas jurídicas definitivas;
- integrações de formulário e analytics.
