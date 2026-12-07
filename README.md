# PREMIUM INVITES STUDIO — MASTER v1.6

Template reutilizável de convite interativo hospedado no **GitHub Pages**, com Supabase compartilhado entre os convites.

**Funcionalidades**: convite com carta/vídeo/música, editor `?editor=1`, botões Liquid Glass ou invisíveis, confirmação por WhatsApp ou RSVP Supabase, até 20 acompanhantes por convidado, painel privado por URL exclusiva, downloads Excel/CSV, envio opcional de e-mail com Excel (.xlsx) formatado e álbum digital V6 para **testes**.

## Comece aqui

Leia **`documentacao/CONFIGURAR-NOVO-CONVITE.md`**. Os dados de cada cliente ficam em `config.js`, os dados do álbum em `album/config.js`, o acesso ao RSVP no SQL 02, o e-mail opcional no SQL 03 e o link privado no SQL 04.

**O Master NÃO inclui artes específicas**: substitua os arquivos em `assets/`. O álbum já contém uma moldura modelo (`album/assets/moldura.png`), que deve ser trocada.

## Avisos

- O e-mail automático fica **desativado por padrão**. Para ligá-lo, é necessário um domínio remetente verificado, o serviço Resend e as secrets `RESEND_API_KEY` e `RSVP_EMAIL_FROM`.
- O Excel (.xlsx) enviado por e-mail é gerado da lista real após cada nova confirmação ou alteração. O painel segue permitindo baixar `.xlsx` e `.csv`.
- O link de painel é uma credencial: não o inclua no site público.
- O álbum V6 herdado permite uploads anônimos **somente para testes**; uma versão de produção precisa de controle de acesso, de abusos e moderação. `modoTeste: false` não torna o sistema seguro.
- Um mesmo projeto Supabase pode ser reutilizado, mas **cada cliente deve ter seu próprio `eventoId`**.

**A partir da v1.6**, o anexo automático é um `.xlsx` formatado, não um CSV. A opção `v_excel` em `supabase/sql/03-configurar-notificacoes-email.sql` controla anexos sem interromper o aviso por e-mail. Para projetos já instalados, rode o SQL 05 apenas uma vez e publique a versão nova da função.
