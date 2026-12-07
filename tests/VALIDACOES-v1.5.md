# Verificações manuais
- `node --check config.js`; `node --check rsvp.js`.
- Extraia os blocos `<script>` inline de index/painel (sem tags Jekyll no JS) e verifique sintaxe.
- Compile/transpile sintaticamente `supabase/functions/rsvp/index.ts` com TypeScript.
- Execute SQL 01 uma vez no Supabase, configure 02, publique a Edge Function com Verify JWT desligado, habilite privacidade 04.
- Teste cadastro 0,1,20 acompanhantes; alteração e bloqueio de duplicação.
- No e-mail: com ativo=false não chega nada; com true e secrets configuradas, chega aviso e CSV após nova confirmação e mudança efetiva.
- Teste uma requisição sem link privado e confirme HTTP 403 em `listar`.
- Em álbum real, NÃO use políticas de TESTE anônimas em produção.
