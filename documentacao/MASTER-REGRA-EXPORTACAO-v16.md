# Regra estrutural de todo convite futuro — Premium Invites Studio v1.6

**Padrão obrigatório:** e-mails automáticos de RSVP anexam um relatório **Excel (.xlsx)** real e formatado. Não usar CSV como anexo padrão. No painel privado, o botão de download principal também gera Excel estilizado.

**Estrutura do relatório:** título Premium Invites, nome da aniversariante, resumo de pessoas confirmadas, acompanhantes, respostas, colunas de nome/status/quantidade, datas legíveis e filtros. Pessoas inclui o titular.

**Configuração por evento:** no SQL 03, `v_ativo` habilita notificação, `v_excel` habilita anexo Excel. `false` em v_excel manda apenas o resumo. O segredo `RESEND_API_KEY` e o remetente `RSVP_EMAIL_FROM` ficam no Supabase, jamais no GitHub.

**Migração:** em um projeto v1.5 execute SQL 05 para criar `anexar_lista_excel` e preservar a escolha anterior. Depois publique todo o arquivo de `supabase/functions/rsvp/index.ts` como Edge Function `rsvp`, com `verify_jwt=false` (autorização validada pelo código).

**Novos convites:** copiar o Master, escolher `eventoId` único, editar dados/arte no `config.js`, cadastrar evento no SQL 02, configurar e-mail no SQL 03, gerar link privado no SQL 04 e testar o arquivo `.xlsx` no celular e no computador.

**Segurança:** link de painel é credencial privada. Não publicar token da lista, e-mails de clientes ou chaves de envio no código do site. Não ativar envio de cliente sem destinatário autorizado.
