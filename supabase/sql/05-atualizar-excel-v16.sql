-- MASTER v1.6 | Executar UMA VEZ no Supabase já configurado com v1.5.
-- Novos projetos já terão a coluna no SQL 01.
BEGIN;
ALTER TABLE public.rsvp_email_config ADD COLUMN IF NOT EXISTS anexar_lista_excel boolean NOT NULL DEFAULT true;
UPDATE public.rsvp_email_config SET anexar_lista_excel=anexar_lista_csv;
COMMIT;
-- Depois publique a Edge Function atualizada da pasta supabase/functions/rsvp.
