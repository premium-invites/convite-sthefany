# Verificações realizadas antes da entrega

- `config.js`, `rsvp.js` e os scripts inline do convite/painel passaram em verificação de sintaxe JavaScript.
- Edge Function (`index.ts`) passou na transpilação TypeScript e verificação de tipos com declarações locais para `Deno` e para o módulo `supabase-js`.
- Smoke test no Chromium com serviço Supabase **simulado**: botão WhatsApp preservado, primeiro cadastro, retorno ao mesmo formulário e alteração de Sim para Não, sem duplicação do token.
- Smoke test do painel com sessão e lista **simuladas**: exibição de totais e download CSV.
- O arquivo Excel `.xlsx` usa ExcelJS do CDN. Sua geração real ainda exige teste com a biblioteca carregada em ambiente publicado.
- **Não** foi executada migração SQL nem teste de produção contra projeto Supabase real.
- **Não** houve publicação no GitHub Pages.

## Reproduzir testes de sintaxe (com Node.js)

Na raiz extraída do Master:

```sh
node tests/test-static.mjs
```

## Teste de integração necessário após instalação do Supabase

Seguir o checklist da seção 7 de `documentacao/RSVP-INSTALACAO.md`.

Este Master foi gerado a partir de cinco arquivos de engine fornecidos, sem `assets/` e `album/`. Não publicar como se já fosse um convite completo.
