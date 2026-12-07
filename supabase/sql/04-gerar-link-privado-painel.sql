-- PREMIUM INVITES v1.6 — LINK EXCLUSIVO PARA PAINEL SEM E-MAIL/SENHA.
-- EDITE APENAS as DUAS linhas em parametros (evento_id e repositorio).
-- ATENÇÃO: executar novamente revoga o link anterior (gera nova chave).
-- Guarde o link retornado e envie SOMENTE à cliente. Não adicione ao site público.
WITH parametros AS (
  SELECT 'cliente-exemplo-2027'::text AS evento_id,        -- EDITE
         'convite-interativo-NOME-REPOSITORIO'::text AS repositorio -- EDITE
), segredo AS (
  SELECT encode(extensions.gen_random_bytes(32),'hex') AS token
), cadastro AS (
  INSERT INTO public.rsvp_links_painel(evento_id,token_hash,ativo,gerado_em)
  SELECT p.evento_id,
    encode(extensions.digest('painel:' || p.evento_id || ':' || s.token,'sha256'),'hex'),
    true,now()
  FROM parametros p CROSS JOIN segredo s
  ON CONFLICT(evento_id) DO UPDATE SET
    token_hash=excluded.token_hash, ativo=true,gerado_em=now()
  RETURNING evento_id
)
SELECT 'https://premium-invites.github.io/' || p.repositorio ||
       '/painel-confirmacoes.html#chave=' || s.token AS link_privado
FROM parametros p CROSS JOIN segredo s CROSS JOIN cadastro c;

-- Para revogar SEM gerar outro link:
-- UPDATE public.rsvp_links_painel SET ativo=false WHERE evento_id='cliente-exemplo-2027';
