// Execute na pasta raiz: node tests/test-static.mjs
// Testa estrutura/sintaxe, sem fazer chamadas ao Supabase nem modificar arquivos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const file=(name)=>readFileSync(resolve(root,name),'utf8');
const cfg=file('config.js'),h=file('index.html'),rsvp=file('rsvp.js'),panel=file('painel-confirmacoes.html');
const scope={window:{}};
vm.runInNewContext(cfg,scope,{filename:'config.js'});
assert.equal(scope.window.CONFIG.confirmacao.usarListaSupabase,false);
assert.equal(scope.window.CONFIG.confirmacao.bloquearNovoCadastro,true);
assert.equal(scope.window.CONFIG.principal.estiloBotoes,'invisivel');
assert.equal(scope.window.CONFIG.artes.musica, 'assets/musica.mp3');
assert.match(h,/id="musicPrompt"/);
assert.match(h,/webkit-playsinline/);
assert.match(h,/music\.play\(\)/);
assert.match(h,/video\.play\(\)/);
assert.match(h,/function enter\(\)/);
assert.match(h,/startMusic\(\); \/\/ pedido de áudio no PRIMEIRO toque da carta/);
assert.match(h,/window\.PremiumRSVP\.open\(\)/);
assert.match(h,/C\.confirmacao\?\.usarListaSupabase/);
assert.match(h,/openWhatsApp\(C\.whatsapp\)/);
assert.match(h,/id="editorUI"/);
assert.match(h,/\?editor=1/);
assert.match(h,/property="og:image"/);
assert.match(h,/preview-whatsapp\.jpg/);
assert.match(h,/href="rsvp\.css"/);
assert.match(h,/src="rsvp\.js"/);
for(const [name,script] of [
  ['index.html', [...h.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n')],
  ['rsvp.js',rsvp],
  ['painel-confirmacoes.html',[...panel.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n')],
]) {
  new Function(script);
  console.log(`OK sintaxe: ${name}`);
}
assert.match(rsvp,/localStorage\.setItem/);
assert.match(rsvp,/crypto\.getRandomValues/);
assert.match(rsvp,/request\(existing \? 'alterar' : 'registrar'/);
assert.match(panel,/function exportCSV\(/);
assert.match(panel,/async function exportXLSX\(/);
assert.match(panel,/painelToken/);
assert.match(panel,/exportCSV/);
assert.match(panel,/Acompanhantes/);
assert.match(rsvp,/Quantos acompanhantes você levará/);
assert.match(rsvp,/n = 0; n <= limit/);
assert.equal(scope.window.CONFIG.confirmacao.maxAcompanhantes,20);
assert.equal(scope.window.CONFIG.confirmacao.permitirAcompanhantes,true);
assert.match(file('supabase/functions/rsvp/index.ts'),/notifyEmail/);
assert.match(file('supabase/functions/rsvp/index.ts'),/authorizePrivatePanel/);
assert.match(file('supabase/sql/03-configurar-notificacoes-email.sql'),/v_ativo boolean := false/);
assert.match(file('supabase/sql/04-gerar-link-privado-painel.sql'),/gen_random_bytes/);
for(const name of [
  'supabase/functions/rsvp/index.ts',
  'supabase/sql/01-estrutura-rsvp.sql',
  'supabase/sql/02-configurar-evento-exemplo.sql',
]) assert.ok(file(name).length>400,`Arquivo ausente: ${name}`);
console.log('OK: estrutura, integração e opções do RSVP.');
console.log('OBS: este teste não é um deploy nem valida acesso real ao Supabase.');
