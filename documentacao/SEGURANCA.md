# O que falta para os álbuns ficarem seguros para festas reais

A estrutura fornecida preserva o comportamento dos testes V6:

- A aplicação roda no navegador, publicado no GitHub Pages.
- Os visitantes conseguem fazer uploads sem login por políticas `TO anon`.
- `originais-eventos` é um bucket PRIVADO, mas a política atual permite uploads anônimos para pastas específicas.
- `fotos-eventos` é um bucket PÚBLICO e serve fotos com moldura/miniaturas por URL pública.
- A galeria é acessível via permissões `SELECT` anônimas; separar `evento_id` não garante segredo/privacidade.
- Qualquer pessoa que descubra o link e a chave publicável pode tentar automações de envio. QR Code e nome de pasta não são senha.

**Por esses motivos, execute o SQL de TESTE somente com imagens fictícias.**

Para a futura versão de produção, implemente, teste e revise:

1. **Proteção de acesso por evento:** sessão/convite válido ou outro mecanismo de autorização que seja verificado no servidor, sem apenas confiar no `eventoId` vindo do navegador.
2. **Buckets privados:** proteger também fotos decoradas e miniaturas; downloads autorizados ou URLs assinadas de curta duração para o público permitido.
3. **Controle de uploads:** limitação por participante e evento, MIME/assinatura do arquivo, limite de tamanho, filtros de conteúdo e rate limiting.
4. **Moderação:** revisão/denúncia/exclusão protegida por administrador para evitar fotos ofensivas ou inadequadas.
5. **Exclusão e privacidade:** painel autenticado do estúdio para remover registros + três objetos correspondentes; política de retenção e consentimento da família/convidados.
6. **Auditoria:** revisar políticas, logs, orçamento, cota de armazenamento, backups e testes em Android/iPhone.

Não adicione chaves `service_role`, `sb_secret_` ou senhas administrativas no `config.js` nem no `index.html`. A única chave permitida no frontend é a chave publicável. **Não é correto apenas ocultar o aviso de testes e chamar isso de versão definitiva.**
