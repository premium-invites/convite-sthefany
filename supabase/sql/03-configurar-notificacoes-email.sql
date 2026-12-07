-- PREMIUM INVITES v1.6 — E-MAIL OPCIONAL POR EVENTO
-- Execute no SQL Editor do Supabase. Pode executar novamente para mudar true/false.
-- Somente o Supabase controla o envio. NÃO coloque o endereço da cliente no config.js.
-- ANTES de ativar, configure os secrets RESEND_API_KEY e RSVP_EMAIL_FROM no Supabase.
DO $configurar_email$
DECLARE
  v_evento text := 'cliente-exemplo-2027'; -- EDITE: mesmo eventoId do config.js
  v_nome text := 'Nome da Cliente';           -- EDITE: nome no assunto do e-mail
  v_ativo boolean := false;                  -- EDITE: true ENVIA / false NÃO ENVIA
  v_destino text := NULL;                    -- EDITE: 'cliente@email.com' em minúsculas
  v_excel boolean := true;                     -- true anexa a lista atualizada Excel (.xlsx); false só resumo
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.rsvp_eventos WHERE evento_id=v_evento) THEN
    RAISE EXCEPTION 'Crie primeiro o evento com o SQL 02.';
  END IF;
  IF v_ativo AND (v_destino IS NULL OR v_destino !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$') THEN
    RAISE EXCEPTION 'Informe o e-mail real da cliente para ativar as notificacoes.';
  END IF;
  INSERT INTO public.rsvp_email_config
    (evento_id,ativo,destinatario,nome_evento,anexar_lista_excel,atualizado_em)
  VALUES (v_evento,v_ativo,lower(btrim(v_destino)),v_nome,v_excel,now())
  ON CONFLICT(evento_id) DO UPDATE SET
    ativo=excluded.ativo,
    destinatario=excluded.destinatario,
    nome_evento=excluded.nome_evento,
    anexar_lista_excel=excluded.anexar_lista_excel,
    atualizado_em=now();
  RAISE NOTICE 'Notificacoes da %: ativo=%; anexo Excel (.xlsx)=%', v_nome,v_ativo,v_excel;
END
$configurar_email$;
