-- PREMIUM INVITES — MASTER 1.6.2 — CONFIGURAR UM ALBUM V6
-- Projeto existente; nao apaga fotos, nao cria tabelas e nao altera defaults.
-- Fluxo anonimo V6 existente. RLS e a privacidade dos originais sao preservadas.
-- EDITE SOMENTE v_evento: copie exatamente eventoId de album/config.js.
-- Pode repetir: as QUATRO politicas sao criadas ou atualizadas.
DO $album_premium$
DECLARE
  v_evento text := 'sthefany-29-01-2027'; -- EDITE SOMENTE AQUI
  v_nome text;
  v_seq text;
  v_cmd text;
  v_rule record;
BEGIN
  IF v_evento IS NULL OR v_evento !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(v_evento)>35 THEN
    RAISE EXCEPTION 'eventoId invalido: use ate 35 letras minusculas, numeros e hifens, sem espacos nem acentos.';
  END IF;
  IF v_evento='cliente-exemplo-2027' THEN
    RAISE EXCEPTION 'Preencha v_evento com o eventoId real de album/config.js antes de executar.';
  END IF;
  IF to_regclass('public.fotos') IS NULL THEN RAISE EXCEPTION 'Tabela public.fotos nao encontrada: confira o projeto.'; END IF;
  IF NOT EXISTS(SELECT 1 FROM storage.buckets WHERE id='fotos-eventos' AND public)
     OR NOT EXISTS(SELECT 1 FROM storage.buckets WHERE id='originais-eventos' AND NOT public) THEN
    RAISE EXCEPTION 'Esperados: fotos-eventos publico e originais-eventos privado. Confira o projeto.';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='fotos' AND column_name='arquivo_original') THEN
    RAISE EXCEPTION 'A tabela fotos precisa da coluna arquivo_original do album V6.';
  END IF;

  -- Os buckets e as politicas precisam aceitar os MESMOS tipos.
  -- NULL ja significa sem restricao de MIME; nao modifica essa configuracao.
  UPDATE storage.buckets
     SET allowed_mime_types=CASE WHEN allowed_mime_types IS NULL THEN NULL ELSE
       ARRAY(SELECT DISTINCT t FROM unnest(allowed_mime_types||ARRAY['image/webp','image/jpeg','image/png']) t ORDER BY t) END
   WHERE id='fotos-eventos';
  UPDATE storage.buckets
     SET allowed_mime_types=CASE WHEN allowed_mime_types IS NULL THEN NULL ELSE
       ARRAY(SELECT DISTINCT t FROM unnest(allowed_mime_types||ARRAY['image/jpeg','image/png','image/webp','image/heic','image/heif']) t ORDER BY t) END
   WHERE id='originais-eventos';

  ALTER TABLE public.fotos ENABLE ROW LEVEL SECURITY;
  GRANT USAGE ON SCHEMA public TO anon;
  GRANT SELECT,INSERT ON public.fotos TO anon;
  v_seq:=pg_get_serial_sequence('public.fotos','id');
  IF v_seq IS NOT NULL THEN EXECUTE format('GRANT USAGE ON SEQUENCE %s TO anon',v_seq); END IF;
  v_nome:=replace(v_evento,'-','_');

  FOR v_rule IN
    SELECT * FROM (VALUES
      ('public','fotos','SELECT','ler_fotos_'||v_nome||'_teste',
        format('evento_id = %L',v_evento)),
      ('public','fotos','INSERT','enviar_fotos_'||v_nome||'_teste',
        format('evento_id = %L AND arquivo ~ %L AND arquivo_original ~ %L AND length(trim(nome_convidado)) BETWEEN 1 AND 50',
          v_evento,'^'||v_evento||'/framed/[^/]+[.](webp|jpg|jpeg|png)$','^'||v_evento||'/original/[^/]+[.](jpg|jpeg|png|webp|heic|heif)$')),
      ('storage','objects','INSERT','upload_molduradas_'||v_nome||'_teste',
        format('bucket_id = ''fotos-eventos'' AND name ~ %L','^'||v_evento||'/(framed|thumbs)/[^/]+[.](webp|jpg|jpeg|png)$')),
      ('storage','objects','INSERT','upload_originais_'||v_nome||'_teste',
        format('bucket_id = ''originais-eventos'' AND name ~ %L','^'||v_evento||'/original/[^/]+[.](jpg|jpeg|png|webp|heic|heif)$'))
    ) AS policies(schema_name,table_name,command,policy_name,expression)
  LOOP
    SELECT cmd INTO v_cmd FROM pg_policies WHERE schemaname=v_rule.schema_name AND tablename=v_rule.table_name AND policyname=v_rule.policy_name;
    IF FOUND THEN
      IF v_cmd<>v_rule.command THEN RAISE EXCEPTION 'Politica % possui comando inesperado: %',v_rule.policy_name,v_cmd; END IF;
      EXECUTE format('ALTER POLICY %I ON %I.%I TO anon %s (%s)',v_rule.policy_name,v_rule.schema_name,v_rule.table_name,
        CASE WHEN v_rule.command='SELECT' THEN 'USING' ELSE 'WITH CHECK' END,v_rule.expression);
    ELSE
      EXECUTE format('CREATE POLICY %I ON %I.%I FOR %s TO anon %s (%s)',v_rule.policy_name,v_rule.schema_name,v_rule.table_name,v_rule.command,
        CASE WHEN v_rule.command='SELECT' THEN 'USING' ELSE 'WITH CHECK' END,v_rule.expression);
    END IF;
  END LOOP;
  RAISE NOTICE 'Album % configurado: original privado; WebP/JPG/JPEG/PNG nas versoes publicadas. Nao e preciso criar pastas manualmente.',v_evento;
END
$album_premium$;
