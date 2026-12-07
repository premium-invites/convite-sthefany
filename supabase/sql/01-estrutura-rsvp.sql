-- PREMIUM INVITES STUDIO • RSVP v1.6
-- Executar UMA VEZ no SQL Editor do projeto Supabase existente.
-- Não modifica tabelas de álbum (fotos), buckets ou políticas anteriores.

create table if not exists public.rsvp_eventos (
  evento_id text primary key check (evento_id ~ '^[a-z0-9][a-z0-9-]{2,79}$'),
  ativo boolean not null default true,
  permitir_alterar boolean not null default true,
  permitir_acompanhantes boolean not null default false,
  max_acompanhantes integer not null default 0 check (max_acompanhantes between 0 and 20),
  criado_em timestamptz not null default now()
);

create table if not exists public.rsvp_confirmacoes (
  id uuid primary key default gen_random_uuid(),
  evento_id text not null references public.rsvp_eventos(evento_id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  nome text not null check (char_length(btrim(nome)) between 2 and 90),
  presente boolean not null,
  pessoas integer not null check (pessoas between 0 and 21),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint rsvp_pessoas_validas check ((presente and pessoas >= 1) or (not presente and pessoas = 0)),
  constraint rsvp_um_registro_por_token unique(evento_id, token_hash)
);
create index if not exists rsvp_confirmacoes_evento_nome_idx
  on public.rsvp_confirmacoes(evento_id, nome);

-- E-mails que podem visualizar e exportar as confirmações de cada evento.
-- O usuário acessa via Supabase Auth (link de autenticação por e-mail).
create table if not exists public.rsvp_admin_emails (
  evento_id text not null references public.rsvp_eventos(evento_id) on delete cascade,
  email text not null check (email = lower(btrim(email)) and position('@' in email) > 1),
  criado_em timestamptz not null default now(),
  primary key (evento_id, email)
);

-- Limites por evento e hash de IP, sem armazenar o endereço de IP em texto.
create schema if not exists rsvp_privado;
create table if not exists rsvp_privado.rsvp_limites (
  evento_id text not null,
  fingerprint text not null,
  janela_inicio timestamptz not null default now(),
  tentativas integer not null default 0,
  primary key(evento_id, fingerprint)
);

-- Consumo atômico de limite, usado somente pela Edge Function com chave secreta.
-- Função SECURITY DEFINER com EXECUTE revogado para público/anon/authenticated.
create or replace function public.rsvp_consumir_limite(
  p_evento_id text, p_fingerprint text, p_max integer default 30,
  p_janela_segundos integer default 3600
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_tentativas integer;
begin
  if p_evento_id is null or p_evento_id !~ '^[a-z0-9][a-z0-9-]{2,79}$'
     or p_fingerprint is null or p_fingerprint !~ '^[0-9a-f]{64}$'
     or p_max not between 1 and 200 or p_janela_segundos not between 60 and 86400 then
    return false;
  end if;

  insert into rsvp_privado.rsvp_limites as atual
    (evento_id, fingerprint, janela_inicio, tentativas)
    values (p_evento_id, p_fingerprint, now(), 1)
  on conflict (evento_id, fingerprint) do update set
    janela_inicio = case
      when atual.janela_inicio < now() - make_interval(secs => p_janela_segundos)
        then now() else atual.janela_inicio end,
    tentativas = case
      when atual.janela_inicio < now() - make_interval(secs => p_janela_segundos)
        then 1 else atual.tentativas + 1 end
  returning tentativas into v_tentativas;

  return v_tentativas <= p_max;
end;
$$;

-- RLS e privilégio mínimo: visitantes NÃO podem consultar listas diretamente.
alter table public.rsvp_eventos enable row level security;
alter table public.rsvp_confirmacoes enable row level security;
alter table public.rsvp_admin_emails enable row level security;
alter table rsvp_privado.rsvp_limites enable row level security;

revoke all on table public.rsvp_eventos from public, anon, authenticated;
revoke all on table public.rsvp_confirmacoes from public, anon, authenticated;
revoke all on table public.rsvp_admin_emails from public, anon, authenticated;
revoke all on table rsvp_privado.rsvp_limites from public, anon, authenticated;
revoke usage on schema rsvp_privado from public, anon, authenticated;
revoke all on function public.rsvp_consumir_limite(text,text,integer,integer)
  from public, anon, authenticated;

-- Conceder somente as permissões necessárias à chave de servidor.
-- A chave secreta é usada APENAS dentro da função, nunca no site estático.
grant select on table public.rsvp_eventos to service_role;
grant select, insert, update on table public.rsvp_confirmacoes to service_role;
grant select on table public.rsvp_admin_emails to service_role;
grant execute on function public.rsvp_consumir_limite(text,text,integer,integer) to service_role;

-- O acesso público acontece exclusivamente pela Edge Function rsvp,
-- que valida cada ação. NÃO criar policies SELECT/UPDATE para anon.
-- Antes de usar em produção, executar também 02-configurar-evento-exemplo.sql
-- com o ID real do evento e e-mail real da cliente.

-- V1.5: link privado do painel, armazenando apenas HASH do token.
create table if not exists public.rsvp_links_painel (
  evento_id text primary key references public.rsvp_eventos(evento_id) on delete cascade,
  token_hash text not null check(token_hash ~ '^[0-9a-f]{64}$'),
  ativo boolean not null default true,
  gerado_em timestamptz not null default now()
);
alter table public.rsvp_links_painel enable row level security;
revoke all on table public.rsvp_links_painel from public, anon, authenticated;
grant select on table public.rsvp_links_painel to service_role;

-- V1.5: configurações privadas de e-mail por evento.
create table if not exists public.rsvp_email_config (
  evento_id text primary key references public.rsvp_eventos(evento_id) on delete cascade,
  ativo boolean not null default false,
  destinatario text,
  nome_evento text not null default '',
  anexar_lista_excel boolean not null default true,
  anexar_lista_csv boolean not null default true, -- legado v1.5, apenas compatibilidade
  atualizado_em timestamptz not null default now(),
  constraint rsvp_email_destino_valido check (
    destinatario is null or (
      length(destinatario) between 5 and 254
      and destinatario=lower(btrim(destinatario))
      and destinatario ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
    )
  ),
  constraint rsvp_email_ativo_com_destino check (not ativo or destinatario is not null)
);
-- Compatibilidade ao atualizar um banco que já utilizava a v1.5:
alter table public.rsvp_email_config add column if not exists anexar_lista_excel boolean not null default true;
-- Para bancos existentes migrados da v1.5, execute uma única vez o SQL 05.
alter table public.rsvp_email_config enable row level security;
revoke all on table public.rsvp_email_config from public, anon, authenticated;
grant select on table public.rsvp_email_config to service_role;

-- O link e os destinatários NÃO devem ser colocados no config.js público.
-- Nunca crie políticas anônimas para rsvp_links_painel / rsvp_email_config.
