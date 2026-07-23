# DevClub — site institucional

Site institucional multipágina da DevClub, construído como uma SPA em React e Vite. O projeto combina conteúdo corporativo, temas claro e escuro, formulário acessível e uma experiência 3D decorativa chamada **Living Core**.

## Principais recursos

- Rotas institucionais com navegação client-side e página 404.
- Living Core persistente com React Three Fiber e Three.js.
- Transformações visuais específicas para cada rota.
- Perfis adaptativos de qualidade para desktop, mobile e dispositivos limitados.
- Fallback CSS quando WebGL não está disponível.
- Temas claro e escuro, com preferência do sistema e persistência local.
- Suporte a `prefers-reduced-motion`.
- Formulário com validação, mensagens acessíveis e prevenção de envio duplicado.
- Auditoria WCAG 2.2 A/AA com Playwright e axe-core.

## Tecnologias

- React 19
- Vite 8
- Three.js
- React Three Fiber
- Playwright
- axe-core
- ESLint

## Pré-requisitos

- Node.js `^20.19.0` ou `>=22.12.0`
- npm

O projeto utiliza `package-lock.json`; use npm para preservar a resolução atual das dependências.

## Instalação

```bash
npm ci
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

Por padrão, o Vite informa a URL local no terminal, normalmente `http://localhost:5173`.

## Comandos disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Gera a aplicação de produção em `dist/`. |
| `npm run preview` | Serve localmente o conteúdo produzido pelo build. |
| `npm run lint` | Executa o ESLint no projeto. |
| `npm run test:living-core` | Valida rotas, Canvas, fallback, responsividade e performance do Living Core. |
| `npm run test:theme` | Testa temas, fundo animado, movimento reduzido, contraste e reflow. |
| `npm run test:a11y-report` | Testa a consistência do gerador de relatórios WCAG. |
| `npm run audit:a11y` | Executa a auditoria completa WCAG 2.2 A/AA. |

O projeto é JavaScript/JSX e não possui um comando separado de verificação de tipos.

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/` | Página inicial |
| `/sobre` | Apresentação institucional |
| `/solucoes` | Capacidades e soluções |
| `/equipe` | Equipe e cultura |
| `/projetos` | Cenários e projetos |
| `/contato` | Contato e formulário |
| Qualquer outra rota | Página 404 |

Cada rota pode ser acessada diretamente e possui título e descrição próprios.

## Estrutura do projeto

```text
.
├── .agents/skills/              # Skills locais de implementação e auditoria
├── public/                      # Ativos públicos
├── reports/accessibility/       # Relatórios, resultados brutos e evidências
├── scripts/                     # Validações do tema e do Living Core
├── src/
│   ├── components/              # Fundo animado e formulário
│   ├── config/                  # Configurações públicas da aplicação
│   ├── content/                 # Conteúdo institucional centralizado
│   ├── living-core/             # Experiência 3D, fallback e navegação
│   ├── App.jsx                  # Rotas e composição das páginas
│   ├── App.css                  # Sistema visual principal
│   ├── index.css                # Estilos globais e superfícies
│   └── main.jsx                 # Entrada da aplicação
├── index.html
├── package.json
└── vite.config.js
```

## Conteúdo institucional

Textos, metadados, soluções, cenários de projeto, navegação e perfis provisórios estão centralizados em:

```text
src/content/siteContent.js
```

Antes da publicação definitiva, revise os marcadores e substitua somente por informações confirmadas pela DevClub. O projeto não deve publicar clientes, métricas, pessoas, contatos ou resultados não validados.

## Formulário de contato

Configure `VITE_CONTACT_ENDPOINT` para habilitar o envio direto:

```bash
VITE_CONTACT_ENDPOINT=https://api.exemplo.com/contato
```

Também é possível criar um arquivo `.env.local`:

```dotenv
VITE_CONTACT_ENDPOINT=https://api.exemplo.com/contato
```

O endpoint deve:

- aceitar `POST` com JSON;
- validar novamente todos os campos no servidor;
- retornar sucesso somente depois de confirmar o recebimento;
- configurar CORS para o domínio publicado;
- aplicar proteção contra abuso e limites de requisição.

Payload enviado:

```json
{
  "name": "Nome da pessoa",
  "email": "pessoa@exemplo.com",
  "phone": "(00) 00000-0000",
  "topic": "produto",
  "message": "Contexto enviado pelo formulário."
}
```

Variáveis `VITE_*` são incorporadas ao frontend e nunca devem conter segredos.

Sem um endpoint válido, o formulário não simula envio. Ele prepara uma mensagem revisável para cópia e apresenta o Instagram oficial como canal alternativo.

## Living Core

O Living Core é uma camada estritamente decorativa, posicionada atrás da interface e removida da árvore de acessibilidade. A implementação mantém um único Canvas persistente entre as rotas.

Comportamentos principais:

- entrada especial apenas na primeira visita da sessão;
- movimento orgânico contínuo com resposta sutil a scroll e pointer fino;
- composição e densidade reduzidas em mobile;
- pausa quando o documento fica oculto;
- degradação automática de qualidade;
- fallback estático para WebGL indisponível ou hardware limitado;
- versão estática quando o usuário prefere movimento reduzido.

Parâmetros úteis para QA:

```text
?livingCoreFallback=1
?livingCoreQuality=high
?livingCoreQuality=standard
?livingCoreQuality=mobile
?livingCoreQuality=low
```

Exemplo:

```text
http://localhost:5173/?livingCoreQuality=low
```

## Acessibilidade

O projeto inclui:

- link para pular ao conteúdo;
- navegação e carrossel operáveis por teclado;
- gerenciamento de foco durante trocas de rota;
- indicadores de foco visíveis;
- menu móvel com `aria-expanded` e fechamento por `Escape`;
- labels persistentes e erros associados aos campos;
- `aria-invalid`, `aria-describedby` e regiões de status;
- suporte a zoom, reflow e movimento reduzido;
- conteúdo decorativo oculto da árvore de acessibilidade.

Execute a auditoria completa:

```bash
AUDIT_OUTPUT_SUFFIX=local \
VITE_CONTACT_ENDPOINT=http://127.0.0.1:4173/__audit-contact \
npm run audit:a11y
```

O endpoint local acima é utilizado somente durante a auditoria e é interceptado pelo Playwright para testar falha, loading, bloqueio de duplicidade e sucesso. Ele não deve ser usado em produção.

Deixe a porta `4173` livre para que o script possa iniciar o servidor com essa configuração.

Os resultados são salvos em:

```text
reports/accessibility/
├── raw/
├── evidence/
└── wcag-audit-YYYY-MM-DD.md
```

Resultados automatizados não constituem certificação legal nem substituem testes com tecnologias assistivas reais.

## Build e publicação

Gere a versão de produção:

```bash
npm run build
```

Valide o build localmente:

```bash
npm run preview
```

Como a aplicação usa rotas client-side, a hospedagem deve redirecionar rotas desconhecidas para `index.html`. Isso é necessário para que acessos diretos a `/sobre`, `/solucoes`, `/equipe`, `/projetos` e `/contato` funcionem corretamente.

Antes de publicar:

1. Execute lint, testes, auditoria e build.
2. Revise o conteúdo provisório.
3. Configure o endpoint oficial do formulário.
4. Confirme o fallback de SPA na hospedagem.
5. Teste as rotas, temas e formulário no domínio final.

## Licença

Nenhuma licença de uso ou redistribuição foi definida neste repositório.
