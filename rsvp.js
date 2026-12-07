/* Premium Invites Studio v1.8 — RSVP de convidados (sem credenciais secretas).
   O botão "Confirmar" chama PremiumRSVP.open() SOMENTE se usarListaSupabase=true.
   O banco/Edge Function é a autoridade; localStorage serve para reconhecer o navegador.
*/
(function () {
  'use strict';
  const config = () => window.CONFIG?.confirmacao || {};
  const get = (selector, parent = document) => parent.querySelector(selector);
  const state = { token: '', registro: null, busy: false, editando: false, mounted: false };
  let overlay;
  let politica = null;
  const vinculos = ['Esposo','Esposa','Companheiro','Companheira','Filho','Filha','Pai','Mãe','Irmão','Irmã','Tio','Tia','Sobrinho','Sobrinha','Avô','Avó','Primo','Prima','Amigo','Amiga','Outro'];
  const regras = () => politica || config();
  const faixas={crianca:'Criança — 0 a 10 anos',adolescente:'Adolescente — 11 a 17 anos',adulto:'Adulto — 18 anos ou mais'};
  const coleta=()=>regras().coletarFaixaEtaria===true;
  function ageSelect(id,value='') {
    const select=document.createElement('select'); select.id=id; select.className='rsvp-age'; select.required=true;
    for(const [v,label] of [['','Selecione a faixa etária'],...Object.entries(faixas)]){const opt=document.createElement('option');opt.value=v;opt.textContent=label;select.append(opt);}
    select.value=value||'';return select;
  }
  const livre=()=>regras().permitirAcompanhantes===true && regras().semLimiteAcompanhantes===true;
  const limite = () => regras().permitirAcompanhantes ? (livre()?Infinity:Math.max(0,Math.min(20,Math.floor(Number(regras().maxAcompanhantes)||0)))) : 0;

  function settingsOk() {
    const c = config();
    if (!c.usarListaSupabase) return false;
    try {
      const url = new URL(c.supabaseUrl || '');
      return url.protocol === 'https:' && Boolean(c.supabasePublishableKey) &&
        /^[a-z0-9][a-z0-9-]{2,79}$/.test(c.eventoId || '') &&
        /^[a-z0-9-]+$/.test(c.funcao || 'rsvp');
    } catch { return false; }
  }

  function getToken() {
    if (!window.crypto?.getRandomValues) throw Error('Este dispositivo não disponibiliza segurança para o cadastro.');
    const key = `premium_rsvp_v1_${config().eventoId}`;
    let token = '';
    try { token = localStorage.getItem(key) || ''; }
    catch { throw Error('O armazenamento do navegador está bloqueado. Ative-o para confirmar presença.'); }
    if (!/^[a-f0-9]{64}$/.test(token)) {
      const bytes = new Uint8Array(32);
      crypto.getRandomValues(bytes);
      token = Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('');
      try { localStorage.setItem(key, token); }
      catch { throw Error('Não foi possível guardar a confirmação neste navegador.'); }
    }
    return token;
  }

  function mount() {
    if (state.mounted) return;
    const stage = get('#stage');
    if (!stage) throw Error('Área principal do convite não encontrada.');
    document.body.insertAdjacentHTML('beforeend', `
      <div id="rsvpScrim" class="rsvp-scrim" role="dialog" aria-modal="true"
        aria-labelledby="rsvpTitle" hidden>
        <div class="rsvp-card">
          <button type="button" class="rsvp-close" id="rsvpClose" aria-label="Fechar confirmação">×</button>
          <div class="rsvp-heading">
            <span class="rsvp-heart" aria-hidden="true">✧</span>
            <h2 id="rsvpTitle">Confirme sua presença</h2>
            <p>Será um prazer celebrar esse momento com você!</p>
          </div>
          <div id="rsvpMessages" class="rsvp-message" aria-live="polite" hidden></div>
          <div id="rsvpLoading" class="rsvp-loading" hidden>Consultando sua confirmação...</div>
          <form id="rsvpForm" novalidate hidden>
            <label id="rsvpNameLabel" for="rsvpName">Seu nome completo</label>
            <input id="rsvpName" name="guestName" type="text" maxlength="90"
               autocomplete="name" required placeholder="Digite seu nome completo">
            <fieldset class="rsvp-options"><legend>Você poderá comparecer?</legend>
              <label><input type="radio" name="attending" value="yes" checked> Sim, confirmo minha presença!</label>
              <label><input type="radio" name="attending" value="no"> Infelizmente não poderei participar</label>
            </fieldset>
            <div id="rsvpAgeWrap" hidden></div>
            <div id="rsvpPeopleWrap" hidden>
              <label id="rsvpPeopleLabel" for="rsvpPeople">Quantos acompanhantes você levará?</label>
              <p id="rsvpLimitNote" class="rsvp-note"></p>
              <select id="rsvpPeople"></select>
              <div id="rsvpCompanions"></div>
              <div id="rsvpFreeControls" hidden><button type="button" class="rsvp-secondary" id="rsvpAdd">+ Adicionar acompanhante</button></div>
            </div>
            <button class="rsvp-primary" id="rsvpSave" type="submit">Salvar minha resposta</button>
          </form>
          <div id="rsvpSummary" class="rsvp-summary" hidden>
            <p class="rsvp-success">✓ Sua resposta está registrada!</p>
            <p id="rsvpGuestName" class="rsvp-person"></p>
            <p id="rsvpChoice"></p>
            <p id="rsvpCount" class="rsvp-muted"></p>
            <div id="rsvpCompanionSummary" class="rsvp-muted"></div>
            <button type="button" class="rsvp-primary" id="rsvpEdit">Alterar minha resposta</button>
          </div>
          <button type="button" class="rsvp-secondary" id="rsvpRetry" hidden>Tentar novamente</button>
          <p class="rsvp-note">Os dados informados serão usados na organização da lista de convidados,
             acessível à responsável pelo evento. Sua escolha fica vinculada a este navegador;
             se usar outro aparelho ou limpar os dados do site, talvez não reconheça seu cadastro.</p>
        </div>
      </div>`);
    overlay = get('#rsvpScrim');
    get('#rsvpClose', overlay).addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    get('#rsvpForm', overlay).addEventListener('submit', save);
    get('#rsvpEdit', overlay).addEventListener('click', () => {
      if (state.registro && config().permitirAlterarResposta !== false) {
        state.editando = true;
        renderForm(true);
      }
    });
    get('#rsvpRetry', overlay).addEventListener('click', refresh);
    get('#rsvpAdd',overlay).addEventListener('click',()=>{
      if(!livre()||state.busy)return;
      const previous=readCompanions();
      previous.push({nome:'',parentesco:'',faixa_etaria:''});
      get('#rsvpPeople',overlay).value=String(previous.length);
      renderCompanions(previous);
      // Bring the new companion into view without focusing a field or opening the keyboard.
      const card=get('.rsvp-card',overlay);
      const added=get('#rsvpCompanions',overlay).lastElementChild;
      if(card&&added){
        const a=added.getBoundingClientRect(), b=card.getBoundingClientRect();
        if(a.bottom>b.bottom-12||a.top<b.top+12)card.scrollTop+=a.top-b.top-12;
      }
    });
    window.addEventListener('resize',syncViewport,{passive:true});
    window.visualViewport?.addEventListener('resize',syncViewport,{passive:true});
    window.visualViewport?.addEventListener('scroll',syncViewport,{passive:true});
    overlay.addEventListener('change', e => {
      if (e.target.name === 'attending') updatePeopleVisibility();
      if (e.target.id === 'rsvpPeople') renderCompanions();
    });
    state.mounted = true;
  }

  function syncViewport() {
    if(!overlay||overlay.hidden)return;
    const vv=window.visualViewport;
    overlay.style.setProperty('--rsvp-height',(vv?.height||window.innerHeight)+'px');
    overlay.style.setProperty('--rsvp-top',(vv?.offsetTop||0)+'px');
    const card=get('.rsvp-card',overlay), active=document.activeElement;
    if(card&&active&&card.contains(active)&&active.matches('input[type=text],select,textarea')){
      const a=active.getBoundingClientRect(), b=card.getBoundingClientRect();
      if(a.bottom>b.bottom-12)card.scrollTop+=a.bottom-b.bottom+12;
      else if(a.top<b.top+12)card.scrollTop-=b.top+12-a.top;
    }
  }
  function showMessage(message, error = true) {
    const box = get('#rsvpMessages', overlay);
    box.textContent = message || '';
    box.dataset.error = String(error);
    box.hidden = !message;
  }
  function busy(on, caption = 'Consultando sua confirmação...') {
    state.busy = on;
    const loading = get('#rsvpLoading', overlay);
    loading.textContent = caption;
    loading.hidden = !on;
    for (const el of overlay.querySelectorAll('button, input, select')) el.disabled = on;
    if (!on) get('#rsvpClose', overlay).disabled = false;
  }
  async function request(action, extra = {}) {
    const c = config();
    const url = new URL(`/functions/v1/${encodeURIComponent(c.funcao || 'rsvp')}`,
      new URL(c.supabaseUrl).origin).toString();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: c.supabasePublishableKey },
        body: JSON.stringify({ action, eventoId: c.eventoId, token: state.token, ...extra }),
        cache: 'no-store', signal: controller.signal
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(payload.error || `Erro ${response.status} ao consultar a lista.`);
      return payload;
    } catch (err) {
      if (err.name === 'AbortError') throw Error('A solicitação demorou demais. Confira sua conexão.');
      throw err;
    } finally { clearTimeout(timeout); }
  }

  function readCompanions() {
    return Array.from(get('#rsvpCompanions',overlay).children).map(box=>({nome:get('input',box).value.trim().replace(/\s+/g,' '),parentesco:get('select',box).value,...(coleta()?{faixa_etaria:get('.rsvp-age',box)?.value||''}:{})}));
  }
  function renderCompanions(previous=readCompanions()) {
    const wrap=get('#rsvpCompanions',overlay);
    // Garante a posição do botão mesmo após qualquer atualização da lista.
    wrap.after(get('#rsvpFreeControls',overlay));
    wrap.replaceChildren();
    const count=Number(get('#rsvpPeople',overlay).value||0);
    for(let i=0;i<count;i++){
      const box=document.createElement('fieldset');box.className='rsvp-companion';
      const legend=document.createElement('legend');legend.textContent='Acompanhante '+(i+1);
      const nl=document.createElement('label');nl.htmlFor='rsvpCompName'+i;nl.textContent='Nome completo';
      const input=document.createElement('input');input.id=nl.htmlFor;input.type='text';input.maxLength=90;input.required=regras().exigirNomeAcompanhantes!==false;input.value=previous[i]?.nome||'';input.placeholder='Nome do acompanhante';
      const rl=document.createElement('label');rl.htmlFor='rsvpCompRel'+i;rl.textContent='Parentesco ou vínculo';
      const select=document.createElement('select');select.id=rl.htmlFor;select.required=regras().exigirParentescoAcompanhantes!==false;
      for(const v of ['',...vinculos]){const opt=document.createElement('option');opt.value=v;opt.textContent=v||'Selecione o parentesco';select.append(opt);}
      select.value=previous[i]?.parentesco||'';box.append(legend,nl,input,rl,select);
      if(coleta()){
        const al=document.createElement('label');al.htmlFor='rsvpAgeComp'+i;al.textContent='Faixa etária';
        const age=ageSelect(al.htmlFor,previous[i]?.faixa_etaria);al.hidden=age.hidden=!select.value;
        select.addEventListener('change',()=>{al.hidden=age.hidden=!select.value;if(!select.value)age.value='';});
        box.append(al,age);
      }
      if(livre()){
        const remove=document.createElement('button');
        remove.type='button';remove.className='rsvp-secondary rsvp-remove-inline';
        remove.textContent='Remover acompanhante';
        remove.setAttribute('aria-label','Remover acompanhante '+(i+1));
        remove.addEventListener('click',()=>{
          if(state.busy)return;
          const previous=readCompanions();
          previous.splice(i,1);
          get('#rsvpPeople',overlay).value=String(previous.length);
          renderCompanions(previous);
        });
        box.append(remove);
      }
      wrap.append(box);
    }
  }
  function updatePeopleVisibility() {
    const yes = get('input[name="attending"]:checked', overlay)?.value === 'yes';
    get('#rsvpPeopleWrap', overlay).hidden = !yes || limite() <= 0;
    get('#rsvpAgeWrap',overlay).hidden=!yes||!coleta();
  }
  function renderForm(existing) {
    showMessage('');
    get('#rsvpLoading', overlay).hidden = true;
    get('#rsvpRetry', overlay).hidden = true;
    get('#rsvpSummary', overlay).hidden = true;
    const form = get('#rsvpForm', overlay);
    form.hidden = false;
    const name = get('#rsvpName', overlay);
    const label = get('#rsvpNameLabel', overlay);
    const isEdit = Boolean(existing && state.registro);
    name.value = isEdit ? state.registro.nome : '';
    name.hidden = isEdit;
    label.hidden = isEdit;
    get('#rsvpSave', overlay).textContent = isEdit ? 'Salvar alteração' : 'Salvar minha resposta';
    const attending = isEdit ? state.registro.presente : true;
    get(`input[name="attending"][value="${attending ? 'yes' : 'no'}"]`, overlay).checked = true;
    const ageWrap=get('#rsvpAgeWrap',overlay);ageWrap.replaceChildren();
    if(coleta()){const lab=document.createElement('label');lab.htmlFor='rsvpAgeTitular';lab.textContent='Sua faixa etária';ageWrap.append(lab,ageSelect(lab.htmlFor,isEdit?state.registro.faixa_etaria:''));}
    const old=get('#rsvpPeople',overlay), limit=limite();
    const select=document.createElement(livre()?'input':'select');select.id='rsvpPeople';old.replaceWith(select);
    get('#rsvpFreeControls',overlay).hidden=!livre();
    const peopleLabel=get('#rsvpPeopleLabel',overlay);
    peopleLabel.textContent=livre()?'Adicione acompanhantes':'Quantos acompanhantes você levará?';
    if(livre())peopleLabel.removeAttribute('for');else peopleLabel.htmlFor='rsvpPeople';
    const note=get('#rsvpLimitNote',overlay);note.hidden=livre();
    note.textContent=livre()?'':'Você pode levar até '+limit+' acompanhante(s), além de você.';
    if(livre()){select.type='hidden';select.hidden=true;}
    else for(let n=0;n<=limit;n++){const option=document.createElement('option');option.value=String(n);option.textContent=n===0?'Nenhum acompanhante':n+' acompanhante(s)';select.append(option);}
    select.value=String(isEdit&&attending?Math.min(limit,Math.max(0,state.registro.pessoas-1)):0);
    renderCompanions(isEdit?(state.registro.acompanhantes||[]):[]);
    updatePeopleVisibility();
    get('.rsvp-card',overlay).scrollTop=0;
    syncViewport();
  }
  function renderSummary() {
    showMessage('');
    const rec = state.registro;
    if (!rec) return renderForm(false);
    get('#rsvpForm', overlay).hidden = true;
    get('#rsvpLoading', overlay).hidden = true;
    get('#rsvpRetry', overlay).hidden = true;
    get('#rsvpSummary', overlay).hidden = false;
    get('#rsvpGuestName', overlay).textContent = `Olá, ${rec.nome}!`;
    get('#rsvpChoice', overlay).textContent = rec.presente
      ? 'Sua resposta: Vou participar!' : 'Sua resposta: Não poderei participar.';
    const acomp = Math.max(0, Number(rec.pessoas || 1) - 1);
    get('#rsvpCount', overlay).textContent = rec.presente
      ? `${acomp} ${acomp === 1 ? 'acompanhante' : 'acompanhantes'} • Total: ${rec.pessoas} ${rec.pessoas === 1 ? 'pessoa' : 'pessoas'}.` : '';
    const summary=get('#rsvpCompanionSummary',overlay);summary.replaceChildren();
    if(rec.presente&&coleta()){const line=document.createElement('p');line.textContent='Sua faixa etária: '+(faixas[rec.faixa_etaria]||'Não informada');summary.append(line);}
    if(rec.presente) for(let i=0;i<acomp;i++){const item=rec.acompanhantes?.[i];const line=document.createElement('p');line.textContent=(item?.nome||'Nome não informado')+' — '+(item?.parentesco||'Vínculo não informado')+(coleta()?' — '+(faixas[item?.faixa_etaria]||'Não informada'):'');summary.append(line);}
    get('#rsvpEdit', overlay).hidden = config().permitirAlterarResposta === false || politica?.permitirAlterarResposta === false;
  }
  async function refresh() {
    if (state.busy) return;
    get('#rsvpForm', overlay).hidden = true;
    get('#rsvpSummary', overlay).hidden = true;
    get('#rsvpRetry', overlay).hidden = true;
    showMessage('');
    busy(true);
    try {
      const result=await request('consultar');politica=result.politica||null;state.registro=result.registro||null;
      state.editando = false;
      if (state.registro) renderSummary(); else renderForm(false);
    } catch (err) {
      showMessage(err.message || 'Não foi possível consultar a confirmação.');
      get('#rsvpRetry', overlay).hidden = false;
    } finally { busy(false); }
  }
  async function save(event) {
    event.preventDefault();
    if (state.busy) return;
    const existing = Boolean(state.registro);
    const nome = get('#rsvpName', overlay).value.trim().replace(/\s+/g, ' ');
    if (!existing && (nome.length < 2 || nome.length > 90)) {
      showMessage('Informe seu nome completo (2 a 90 caracteres).'); return;
    }
    const presente = get('input[name="attending"]:checked', overlay)?.value === 'yes';
    const acompanhantes=presente&&limite()>0?readCompanions():[];
    if(acompanhantes.some(a=>(regras().exigirNomeAcompanhantes!==false&&a.nome.length<2)||(a.nome&&(a.nome.length<2||a.nome.length>90))||(regras().exigirParentescoAcompanhantes!==false&&!a.parentesco))){showMessage('Preencha o nome e o parentesco de cada acompanhante.');return;}
    const faixa_etaria=presente&&coleta()?get('#rsvpAgeTitular',overlay)?.value:null;
    if(presente&&coleta()&&(!Object.hasOwn(faixas,faixa_etaria)||acompanhantes.some(a=>!Object.hasOwn(faixas,a.faixa_etaria)))){showMessage('Selecione a faixa etária de todos os presentes.');return;}
    const pessoas=presente?1+acompanhantes.length:0;
    showMessage('');
    busy(true, existing ? 'Salvando sua alteração...' : 'Registrando sua resposta...');
    try {
      const result = await request(existing ? 'alterar' : 'registrar', {
        ...(existing ? {} : { nome }), presente, pessoas, acompanhantes, ...(coleta()?{faixa_etaria}:{})
      });
      state.registro = result.registro;
      state.editando = false;
      renderSummary();
    } catch (err) {
      showMessage(err.message || 'Não foi possível salvar sua confirmação.');
    } finally { busy(false); }
  }
  async function open() {
    mount();
    overlay.hidden = false;
    syncViewport();
    get('#rsvpClose', overlay).focus({ preventScroll: true });
    if (!settingsOk()) {
      get('#rsvpForm', overlay).hidden = true;
      get('#rsvpSummary', overlay).hidden = true;
      get('#rsvpLoading', overlay).hidden = true;
      showMessage('Modo lista ainda não configurado no config.js. Informe eventoId, URL e chave pública do Supabase.');
      return;
    }
    try { state.token = getToken(); }
    catch (err) { showMessage(err.message); return; }
    await refresh();
  }
  function close() { if (overlay && !state.busy) overlay.hidden = true; }
  window.PremiumRSVP = Object.freeze({ open, close });
})();
