# Instalação RSVP v1.6 — acompanhantes, painel privado e e-mail opcional

**Projeto preparado para reuso.** Cada convite tem seu `eventoId`, mas reaproveita o mesmo projeto Supabase, buckets e uma Edge Function `rsvp` compartilhada.

## 1. Supabase (uma vez por projeto)
1. No SQL Editor, execute `supabase/sql/01-estrutura-rsvp.sql` (idempotente).
2. Publique `supabase/functions/rsvp/index.ts` como Edge Function `rsvp` com **Verify JWT desativado**. A função valida internamente o acesso às listas e usa tokens aleatórios para os convidados. Nunca exponha chaves secretas no navegador.
3. Em Edge Functions → Secrets, confira as credenciais automáticas do Supabase; não copie service_role para o GitHub.

## 2. Em CADA cliente
1. Duplique o Master (não altere o ZIP original) e crie o repositório `convite-interativo-NOME`.
2. Edite `config.js`: nome, data/hora, WhatsApp, mapa, artes, configurações e `confirmacao.eventoId` exclusivo.
3. Ative `confirmacao.usarListaSupabase: true` para usar o formulário; `false` mantém WhatsApp. Em `funcionalidades`, `confirmar: true` mantém o botão.
4. Altere `confirmacao.permitirAcompanhantes` para `true/false` e `maxAcompanhantes` para 0..20. **0 acompanhantes = 1 pessoa no total.**
5. Edite/execute `supabase/sql/02-configurar-evento-exemplo.sql` com o MESMO `eventoId` e os mesmos limites do `config.js`. O banco é a autoridade de segurança.
6. Execute `supabase/sql/04-gerar-link-privado-painel.sql` depois de substituir `evento_id` e o slug do repositório. Copie a URL retornada, incluindo `#chave=...`, e entregue apenas à responsável pelo evento. Rerodar o SQL revoga o link anterior.
7. Publique `index.html`, `config.js`, `rsvp.js`, `rsvp.css`, `painel-confirmacoes.html`, `_config.yml` e as artes em `assets/` no GitHub Pages (Deploy from branch/main/root).
8. No painel, veja as confirmações, acompanhantes, totais e exporte Excel ou CSV. O link funciona como credencial: qualquer pessoa que o obtenha consegue consultar os nomes. Não divulgue no convite público.

## 3. Notificações opcionais por e-mail (ativar quando a cliente solicitar)
Este recurso envia uma mensagem ao registrar ou modificar uma confirmação. **Quando `v_excel = true`, anexa a lista completa atualizada em Excel (.xlsx)**, adequada para abrir no Excel. O mesmo padrão visual também é usado no download do painel.

1. Cadastre-se em um provedor de envio de e-mail como [Resend](https://resend.com/), verifique seu domínio remetente e crie uma API key. Pode haver limites/cobranças do serviço.
2. No Supabase **Edge Functions → Secrets**, crie:
   - `RESEND_API_KEY` = API key privada do provedor;
   - `RSVP_EMAIL_FROM` = remetente do domínio verificado, ex.: `Premium Invites <convites@seudominio.com>`.
3. Abra `supabase/sql/03-configurar-notificacoes-email.sql`. Troque `v_evento`, `v_nome`, `v_destino` e `v_ativo` **true/false**. Deixe `v_excel := true` para receber a lista em anexo.
4. Execute o SQL. Quando `v_ativo=false`, o backend não envia nenhum e-mail. Quando `true`, cada novo registro/alteração **diferente da anterior** gera uma tentativa de envio em segundo plano.
5. Faça uma confirmação fictícia, verifique o recebimento, a caixa de spam e os logs da Edge Function. Sem as secrets, nenhum e-mail é enviado mesmo que `v_ativo=true`. O registro dos convidados continua funcionando caso o provedor de e-mail falhe.

**Privacidade:** o e-mail e a lista de convidados ficam no banco e só são usados pela função do servidor. `config.js` contém apenas a chave publicável do Supabase. A lista por e-mail pode ser encaminhada; confirme que a responsável pelo evento concorda com esse tratamento dos dados.

**Observação:** até 5.000 registros podem compor o Excel automático. Listas maiores continuam acessíveis pelo painel, mas o e-mail é enviado sem Excel (.xlsx). O painel tem seu próprio limite de exportação.

## 4. Verificações
- Enviar "Sim" com 0, 1 e 20 acompanhantes (total 1, 2 e 21).
- Mudar "Sim" para "Não" e conferir total 0; reabrir no mesmo navegador.
- Testar exportação de Excel/CSV no painel e conferir acompanhantes separados de total.
- Verificar que o link privado sem chave ou com chave errada não abre nomes.
- Verificar e-mail com `v_ativo=false` e depois com `true` (somente depois de configurar domínio, secrets e destinatário real).
- Repetir confirmação idêntica: não deve produzir novo e-mail nem registro.
