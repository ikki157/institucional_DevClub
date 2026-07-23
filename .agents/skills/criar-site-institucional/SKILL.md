---
name: criar-site-institucional
description: Criar, redesenhar, migrar, componentizar ou aprimorar sites institucionais profissionais para empresas, organizações, escritórios, clínicas, projetos e serviços. Usar quando o trabalho envolver página institucional, presença digital corporativa, landing page institucional, site de apresentação, homepage empresarial ou conversão de HTML legado para React/TypeScript, incluindo arquitetura de conteúdo, direção visual, responsividade, acessibilidade, SEO técnico, performance e validação final.
---

# Criar site institucional profissional

## Objetivo

Entregar uma presença institucional confiável, distinta e pronta para uso. Tratar conteúdo, identidade, experiência e engenharia como um único sistema. Não produzir apenas uma composição visual: implementar o fluxo completo no projeto e validá-lo.

## Antes de implementar

1. Inspecionar instruções do repositório, estrutura, stack, scripts, rotas, estilos, componentes e alterações existentes.
2. Identificar se o pedido trata de:
   - projeto novo;
   - evolução de projeto existente;
   - reprodução de referência visual;
   - migração de HTML/CSS legado;
   - correção pontual sem autorização para redesenho.
3. Extrair do pedido e dos arquivos disponíveis:
   - organização, público e objetivo principal;
   - oferta, diferenciais e ação desejada;
   - conteúdo obrigatório e páginas necessárias;
   - marca, paleta, tipografia, logotipo e imagens;
   - restrições técnicas, legais e de hospedagem.
4. Perguntar apenas quando uma ausência mudar materialmente o resultado. Quando for seguro avançar, declarar uma suposição breve e usar conteúdo substituível.
5. Nunca inventar endereço, telefone, depoimentos, clientes, prêmios, certificações, métricas, registros profissionais, preços ou alegações comerciais. Marcar dados ausentes com placeholders claros no código ou manter a seção fora do site.

Se existir `.openai/hosting.json`, seguir também o skill de Sites aplicável ao projeto.

## Definir o resultado

Antes de editar código, formular internamente uma frase de direção, por exemplo: “institucional técnico e confiável, com tom humano, alto contraste e foco em solicitação de orçamento”. Usar essa frase para decidir hierarquia, tipografia, imagens, ritmo, movimento e CTAs.

Escolher uma arquitetura enxuta. Para uma homepage institucional, considerar somente as seções que sustentem a narrativa:

1. cabeçalho e navegação;
2. hero com proposta de valor concreta e CTA;
3. sinais de confiança verificáveis;
4. apresentação da organização;
5. serviços, soluções ou áreas de atuação;
6. diferenciais explicados por benefício;
7. processo, projetos ou resultados reais;
8. FAQ útil;
9. CTA final e rodapé completo.

Não incluir todas as seções por padrão. Remover blocos redundantes, vazios ou baseados em conteúdo não confirmado. Para decisões de conteúdo e visual, consultar [references/institutional-playbook.md](references/institutional-playbook.md).

## Escolher e preservar a tecnologia

- Preservar a stack, convenções e dependências de um projeto existente.
- Não substituir configuração, estrutura ou estilos funcionais sem necessidade demonstrável.
- Para projeto novo simples, preferir HTML semântico, CSS organizado e JavaScript mínimo.
- Usar React + TypeScript quando houver componentização relevante, múltiplas rotas, dados, formulários complexos ou interações reutilizáveis.
- Evitar adicionar biblioteca para resolver algo pequeno que CSS ou a stack atual já resolva.
- Manter alterações do usuário e trabalhar ao redor de mudanças não relacionadas.

## Projetar sem aparência genérica

- Escolher uma direção visual coerente com o setor e o público, não um agregado de tendências.
- Construir hierarquia clara com escala tipográfica, largura de leitura, espaços, contraste e densidade deliberados.
- Usar uma família consistente de containers, grids, botões, campos, bordas, sombras e raios.
- Evitar excesso de cards, gradientes decorativos, glassmorphism, ícones genéricos, texto centralizado em toda a página e animações sem função.
- Fazer o hero explicar rapidamente o que a organização faz, para quem e qual é o próximo passo.
- Tratar mobile como composição própria: reorganizar conteúdo, reduzir ruído e manter CTAs alcançáveis.
- Usar movimento com propósito e respeitar `prefers-reduced-motion`.
- Preferir ativos reais da marca. Quando imagens externas ou geradas forem necessárias, usar ferramentas apropriadas, verificar adequação e não mascarar falta de conteúdo com imagens aleatórias.

## Implementar com qualidade de produção

1. Definir tokens ou reutilizar os existentes para cor, tipografia, espaçamento, largura, raio, sombra e movimento.
2. Implementar estrutura semântica e uma hierarquia de títulos lógica.
3. Componentizar por responsabilidade e repetição real, não por cada elemento visual.
4. Garantir estados de hover, foco, ativo, loading, vazio, sucesso e erro quando aplicáveis.
5. Implementar navegação por teclado, foco visível, labels, mensagens de erro e alternativas textuais.
6. Otimizar imagens, dimensões, carregamento e estabilidade de layout.
7. Adicionar metadados essenciais e dados estruturados somente com informações confirmadas.
8. Fazer formulários enviarem de verdade quando houver integração disponível; caso contrário, deixar a limitação explícita e não simular sucesso.
9. Evitar links, botões e CTAs sem destino. Usar âncoras, rotas, telefone, e-mail ou mensageria apenas quando os dados forem reais.

Aplicar todas as regras detalhadas de [references/engineering-standards.md](references/engineering-standards.md), especialmente ao trabalhar com React, TypeScript, CSS legado, React Router ou Vite.

## Preservar fidelidade em projetos existentes

Quando o pedido for migração, componentização, correção ou implementação sobre design aprovado:

- Tratar o layout existente e seus estilos como fonte da verdade.
- Não redesenhar, renomear classes ou “melhorar” cores e espaçamentos por iniciativa própria.
- Reutilizar exatamente as classes legadas quando houver equivalentes.
- Localizar e editar a regra CSS original; não empilhar sobrescritas no fim do arquivo.
- Inserir componente novo junto ao grupo lógico correspondente.
- Fazer a menor alteração que satisfaça o pedido sem degradar o restante.

Quando o usuário autorizar um redesign, preservar identidade e conteúdo válidos, mas permitir reconstruir o sistema visual de forma coerente.

## SEO, confiança e conteúdo

- Criar um `title` específico e uma meta description honesta por página.
- Usar uma única intenção principal por página e headings descritivos.
- Configurar canonical, Open Graph, sitemap, robots e schema.org apenas quando URL, ambiente e dados forem conhecidos.
- Não usar texto artificialmente inflado para SEO.
- Manter NAP (nome, endereço e telefone) consistente quando esses dados existirem.
- Incluir política de privacidade, consentimento ou aviso de dados quando o site realmente coletar dados e o escopo permitir; não inventar texto jurídico definitivo.
- Escrever em linguagem específica do negócio, com benefícios concretos e CTAs claros. Evitar clichês como “soluções inovadoras” sem explicação.

## Validar antes de concluir

Executar os comandos existentes de lint, tipos, testes e build. Corrigir erros introduzidos pelo trabalho. Não ocultar falhas com desativação de regras ou casts amplos.

Inspecionar visualmente, sempre que as ferramentas permitirem:

- desktop e mobile;
- topo, meio e final das páginas;
- menus, âncoras, rotas e navegação direta;
- foco por teclado e formulários;
- overflow, quebras de texto, imagens, contraste e áreas clicáveis;
- console do navegador e requisições com erro.

Usar [references/qa-checklist.md](references/qa-checklist.md) como critério de aceite. Se alguma validação não puder ser executada, informar exatamente qual ficou pendente.

## Entregar

Concluir com:

- resultado implementado;
- arquivos ou áreas principais alteradas;
- validações executadas e seus resultados;
- suposições, placeholders ou integrações ainda necessárias;
- instrução curta para rodar ou visualizar, se útil.

Não apresentar trabalho incompleto como pronto e não afirmar que uma integração foi validada sem tê-la executado.
