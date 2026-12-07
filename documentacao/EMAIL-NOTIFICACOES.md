# Ativar/desativar envio por e-mail: guia rápido

O botão de DOWNLOAD no painel continua disponível em todos os casos.

**Para receber também a lista atualizada no e-mail automaticamente:**
- No Supabase, execute `supabase/sql/03-configurar-notificacoes-email.sql` com `v_ativo := true`.
- Preencha `v_destino` com o e-mail real da cliente e `v_evento` com o ID do convite.
- Escolha `v_excel := true` para anexar o Excel formatado (.xlsx), ou `false` para receber apenas um resumo.
- Configure uma vez os secrets `RESEND_API_KEY` e `RSVP_EMAIL_FROM` com um domínio remetente verificado no Resend.

**Para parar de enviar:** execute o mesmo SQL com `v_ativo := false`.

O `true/false` fica no **SQL do Supabase**, não no `config.js` público. Isso impede que terceiros mudem o destinatário ou habilitem notificações pelo navegador.

A função cria o aviso após salvar um registro novo ou após uma alteração efetiva. Erros do serviço de e-mail não cancelam a confirmação. O envio ocorre como tarefa em segundo plano, então pode levar algum tempo após o clique. Consulte os logs da função `rsvp` em caso de falha.

O relatório Excel inclui nome, resposta, acompanhantes, total de pessoas, registro e atualização. Antes de ativar, confirme a autorização da cliente e as condições de privacidade e preço do provedor.
