# RSVP v1.6 — Segurança, privacidade e limites

## Convidados
- A cada navegador/evento é criado um token aleatório de 256 bits guardado localmente. O banco salva somente SHA-256(eventoId + ':' + token).
- Um mesmo navegador não consegue registrar dois nomes com o mesmo token e pode alterar apenas a presença e os acompanhantes do próprio registro.
- Usar outro navegador, dispositivo ou limpar o armazenamento cria novo token; **não é garantia absoluta de uma pessoa/uma inscrição**. Para evento com lista fechada, é necessário validar códigos de convite individuais.
- O banco valida `max_acompanhantes` entre 0 e 20; a contagem de pessoas de uma inscrição é de 1 a 21 se presente, e 0 se ausente.

## Painel privado
- O painel recebe uma URL contendo chave hexadecimal de 64 caracteres. A Edge Function verifica SHA-256 da chave; o banco guarda **somente o hash**.
- Quando há um link privado cadastrado, a ação `listar` exige sua chave válida, sem aceitar atalhos por login alternativo. Quem conhecer a URL inteira consegue ler a lista: não publicar, encaminhar apenas para a cliente, e revogar se houver vazamento.
- O `config.js` não contém a chave privada. Os dados RSVP não estão disponíveis por RLS público.

## Notificações de e-mail
- A configuração `ativo` e o destinatário estão na tabela `public.rsvp_email_config` protegida por RLS. Ninguém pode habilitar e-mails via `config.js` público.
- Secrets de envio `RESEND_API_KEY` e `RSVP_EMAIL_FROM` ficam no Supabase Edge Functions; o remetente exige domínio verificado no provedor.
- Uma nova inscrição ou alteração efetiva tenta enviar e-mail à cliente (quando habilitado), opcionalmente com a lista atualizada em Excel (.xlsx). O provedor pode ter custos, limites de taxa e falhas: confira logs. As confirmações não falham por erros no e-mail.
- Excel, CSV e e-mail contêm dados pessoais. Tenha autorização adequada, evite encaminhar listas e estabeleça retenção/exclusão.
- O anexo automático tem limite de 5.000 inscrições; acima disso, a mensagem avisa para usar o painel.

## Banco e funções
- RLS ativo para todas as tabelas RSVP (incluindo links e notificações), sem políticas SELECT/UPDATE para `anon`.
- O serviço secreto é usado só na Edge Function. O visitante pode usar apenas a chave publicável. Não publique service_role, `sb_secret_*`, Resend API key nem o link privado.
- Limites de requisições por hash de IP reduzem spam, mas não substituem bloqueio de abuso avançado.
- A Edge Function é compartilhada entre os eventos; `evento_id` separa as listas.
