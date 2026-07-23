# DevClub — website institucional

Site institucional em React e Vite. Para iniciar localmente:

```bash
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
```

## Conteúdo e integrações

Os textos provisórios, metadados, soluções, cenários de projeto e perfis de equipe estão centralizados em `src/content/siteContent.js`. Substitua os marcadores antes de publicar informações institucionais reais.

O formulário de contato permanece disponível com ou sem endpoint. Configure `VITE_CONTACT_ENDPOINT` com uma URL HTTPS oficial que aceite `POST` JSON para habilitar o envio direto. O payload contém `name`, `email`, `phone`, `topic` e `message`; o backend deve validar novamente esses dados e retornar uma resposta HTTP bem-sucedida somente depois de confirmar o recebimento.

Sem essa variável, o formulário identifica claramente que o envio direto está em configuração. Após validar os campos, ele prepara uma mensagem para cópia e oferece o Instagram oficial como canal alternativo, sem simular envio ou sucesso.

Variáveis `VITE_*` são públicas e não devem conter segredos. Em uma hospedagem estática, configure o fallback de SPA para devolver `index.html` também nas rotas `/sobre`, `/solucoes`, `/equipe`, `/projetos` e `/contato`.
