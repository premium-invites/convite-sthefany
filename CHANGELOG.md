# Changelog — Premium Invites Studio

## v1.6 — Exportação profissional global
- Padrão de exportação `.xlsx` formatado no painel privado e nas notificações automáticas de todos os eventos.
- Anexo CSV substituído por Excel verdadeiro no e-mail, legível no iPhone, Excel e Google Sheets.
- Resumo de presença, acompanhantes, total de pessoas, cores elegantes e datas brasileiras.
- Controle privado `anexar_lista_excel` (`true`/`false`) por evento; SQL 05 migra a escolha da v1.5.
- CSV continua disponível somente como exportação técnica alternativa.

## v1.5 — Acompanhantes, painel e notificações
- Novo campo de RSVP: 0 a 20 acompanhantes adicionais (1 a 21 pessoas por confirmação).
- Painel exclusivo por URL com token aleatório e hash salvo no Supabase, sem login por e-mail para a cliente.
- Painel e exportações separados em Acompanhantes / Total de Pessoas.
- E-mail opcional por evento, com campo `v_ativo := true/false` no SQL 03; corpo do e-mail com atualização e Excel (.xlsx) formatado anexo quando habilitado.
- Secrets de envio no Supabase, sem credenciais privadas no frontend; envio em segundo plano para não atrapalhar o convidado.
- SQL 04 para link privado por cliente (rotacionar chave revoga link antigo).
- Master inclui álbum V6 para testes, preview WhatsApp via Jekyll, áudio acionado no primeiro toque e instruções para novos convites.

## v1.4.1
- RSVP com lista, controle de duplicações por navegador e correção de áudio iPhone.
