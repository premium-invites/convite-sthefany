-- PREMIUM INVITES STUDIO v1.6 — NOVO EVENTO RSVP
-- Edite os 5 valores do bloco VALUES abaixo antes de executar.
-- Use o MESMO evento_id do config.js. Um evento exclusivo por cliente.
-- Os acompanhantes contam além da pessoa principal (0 a 20).
insert into public.rsvp_eventos
 (evento_id,ativo,permitir_alterar,permitir_acompanhantes,max_acompanhantes)
values
 ('cliente-exemplo-2027',true,true,true,20)
on conflict (evento_id) do update set
 ativo=excluded.ativo,
 permitir_alterar=excluded.permitir_alterar,
 permitir_acompanhantes=excluded.permitir_acompanhantes,
 max_acompanhantes=excluded.max_acompanhantes;

-- Sempre começar com NOTIFICAÇÕES DESATIVADAS. Ative em 03 após definir e-mail/Resend.
insert into public.rsvp_email_config(evento_id,ativo,nome_evento,anexar_lista_excel)
values ('cliente-exemplo-2027',false,'Nome da Cliente',true)
on conflict (evento_id) do nothing;

-- Não é necessário cadastrar um e-mail para acessar o painel por link privado.
-- Execute 04-gerar-link-privado-painel.sql quando quiser fornecer o link à cliente.
