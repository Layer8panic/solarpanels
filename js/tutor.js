// ===================== TUTOR IN TEMPO REALE =====================
// Segue l'alunno: dice cosa fare ora, commenta ogni risposta giusta o sbagliata, spiega gli errori e propone aiuti.
const TUT={feed:[],seen:{},done:null,step:-1,idleT:0,open:false};
function tutorSay(kind,html){html=String(html||'').trim();if(!html)return;const key=kind+'|'+html;if(TUT.feed[0]&&TUT.feed[0].key===key)return;
  TUT.feed.unshift({kind,html,key,id:Date.now()+Math.random()});TUT.feed=TUT.feed.slice(0,10);renderTutor(true)}
const TUT_TIP={fopt:'Leggi la legenda: ogni lettera è un dato. Chiediti quale operazione ha senso (moltiplicare, dividere, sommare) e controlla che l’unità di misura del risultato torni.',
 slot:'Sotto ogni casella c’è scritto dove si trova quel dato. In basso trovi anche i numeri che hai già calcolato: toccane uno per inserirlo.',
 res:'Rifai il conto un pezzo alla volta e scrivi i passaggi sul quaderno: prima parentesi e potenze, poi moltiplicazioni e divisioni, infine somme.',
 cell:'Prima di toccare, leggi l’intestazione della riga (a sinistra) e della colonna (in alto): devono corrispondere a quello che cerchi.',
 chip:'In commercio si prende sempre la prima misura uguale o più grande del valore calcolato.',
 pick:'Rileggi la domanda e pensa a cosa succede davvero nell’impianto. Puoi toccare “Suggerimento”.',
 prova:'Scrivi prima la formula con le lettere, poi sostituisci i numeri nuovi uno alla volta.'};
function curTaskObj(){const st=STEPS[S.step];if(!st.tasks||otherMissing(st).length)return null;return st.tasks.find(t=>!taskOk(t))||null}
function tutorNow(){const st=STEPS[S.step];
  if(st.report){const todo=STEPS.filter(s=>!s.report&&!stepDone(s));return todo.length?`Mancano ${todo.length} fasi: torna a “${todo[0].t}”.`:'Carica le foto dei due disegni fatti a mano, poi scarica la relazione e la scheda di allenamento.'}
  const om=otherMissing(st);if(om.length)return `Prima servono: ${om.map(k=>NEED_NAMES[k]).join(', ')}. Torna alla fase indicata.`;
  const own=ownMissing(st);if(own.length)return `Compila i campi evidenziati: ${own.map(k=>NEED_NAMES[k]).join(', ')}. Tocca un campo e ti spiego cosa inserire.`;
  const b=stepBlock(st);if(b)return strip(b.replace(/<div[\s\S]*$/,''));
  const t=curTaskObj();
  if(t){const s=S.tk[t.id]||{},q=strip(safe(()=>t.q(D),''));
    if(t.kind==='num'){const g=s.stg||0;return q+' '+(g===0?'Primo passo: scegli la formula giusta tra quelle proposte.':g===1?'Secondo passo: scrivi nelle caselle i numeri al posto delle lettere.':'Terzo passo: fai il conto e scrivi il risultato.')}
    if(t.kind==='cell'||t.kind==='read')return q+' Tocca direttamente la cella nella tabella.';
    if(t.kind==='list')return q;if(t.kind==='prova')return 'Prova con numeri nuovi: scrivi la formula sul quaderno e calcola il risultato con i dati mostrati.';
    return q}
  if(st.mine){const e=mineErr(st);if(e)return 'Fase completata: puoi premere “Avanti”. Ti consiglio prima di scrivere la spiegazione personale; se ti serve, usa “Aiutami a scrivere”.'}
  if(st.tasks||st.form)return 'Fase completata. Ripassa il procedimento sul quaderno, poi premi “Avanti”.';
  return 'Leggi la scheda e premi “Avanti”.'}
function renderTutor(anim){const el=$('#nav');if(!el)return;const st=STEPS[S.step],nd=st.tasks?st.tasks.filter(taskOk).length:0,nt=st.tasks?st.tasks.length:0;
  el.classList.add('tutp');
  el.innerHTML=`<div class="tuthead"><div class="av">${AV}</div><div><b>Il tutor</b><small>Fase ${S.step+1} di ${STEPS.length} · ${st.t}</small></div></div>
  ${nt?`<div class="tbar"><i style="width:${nd/nt*100}%"></i></div>`:''}
  <div class="tnow"><span>Cosa fare ora</span>${tutorNow()}</div>
  <div class="tbtns"><button class="btn sm" data-tut="help">${ic('bulb')} Non ho capito</button><button class="btn sm ghost" data-tut="fasi">${ic('menu')} Tutte le fasi</button></div>
  <div class="tfeed">${TUT.feed.map((m,i)=>`<div class="tm ${m.kind} ${anim&&i===0?'new':''}">${m.html}</div>`).join('')||'<div class="tm info">Ogni volta che inserisci un dato o rispondi, qui ti spiego cosa è successo e cosa fare dopo.</div>'}</div>`;
  const mi=$('#tmini');if(mi){const m=TUT.feed[0];mi.innerHTML=`<div class="av">${AV}</div><div class="tx"><b>Cosa fare ora</b><span>${m&&Date.now()-m.id<8000?m.html:tutorNow()}</span></div>`;mi.className='tmini '+(m&&Date.now()-m.id<8000?m.kind:'')+(anim?' pulse':'')}}
function tutorHelp(){const st=STEPS[S.step],t=curTaskObj();let h='';
  if(t){const s=S.tk[t.id]||{};
    if(t.kind==='num'){h=(s.stg||0)===0?`Ogni lettera della formula è un dato: ${Object.entries(t.slots(D)).map(([k,v])=>`<i>${k}</i> = ${v[2]}`).join(', ')}.`:(s.stg===1?TUT_TIP.slot:TUT_TIP.res);if(t.memo)h+=` Per ricordare la formula: ${t.memo}`;if(s.stg===2&&t.mid)h+=' '+t.mid(D)}
    else if(t.help)h=t.help(D);else if(t.kind==='prova')h=TUT_TIP.prova+(t.base.memo?' Ricorda: '+t.base.memo:'');else h=TUT_TIP[t.kind==='list'?'chip':'cell']||'';
    if(t.why&&t.kind!=='num')h+=' '+t.why(D)}
  else{const g=safe(()=>st.tutor(D),{});h=strip(g.perche||g.msg||'')}
  tutorSay('tip',h||'Leggi la scheda della fase: trovi obiettivo, dati e procedimento.')}
function tutorObserve(){const st=STEPS[S.step];
  if(TUT.step!==S.step){TUT.step=S.step;TUT.done=null;TUT.seen={};const g=safe(()=>st.tutor(D),{});tutorSay('step',`<b>${st.t}.</b> ${strip(g.msg||'')}`)}
  for(const [k,v] of Object.entries(S.bad)){if(TUT.seen['b'+k]!==v.err){TUT.seen['b'+k]=v.err;tutorSay('err',`${NEED_NAMES[k]||'Questo dato'}: ${v.err}`)}}
  for(const k of Object.keys(TUT.seen))if(k.startsWith('b')&&!S.bad[k.slice(1)]&&k!=='b'){if(TUT.seen[k]){tutorSay('ok','Dato corretto, grazie.');TUT.seen[k]=null}}
  if(st.tasks){const ids=st.tasks.filter(taskOk).map(t=>t.id);
    if(TUT.done){for(const id of ids)if(!TUT.done.includes(id)){const t=findTask(id),s=S.tk[id]||{};let a=t.show?safe(()=>t.show(D),''):'';if(t.kind==='pick'){const o=safe(()=>t.opts(D),[]).find(([v])=>String(v)===String(s.v));a=o?o[1]:''}
      tutorSay(s.helped?'tip':'ok',`${s.helped?'Fatto con l’aiuto: ripetilo sul quaderno.':V('ok'+id,['Giusto!','Esatto.','Bene.','Corretto.'])} ${a?xesc(strip(a))+'.':''} ${t.ok?t.ok(D):t.why?safe(()=>t.why(D),''):''}`)}}
    TUT.done=ids;
    const t=curTaskObj();if(t){const s=S.tk[t.id]||{};let m='',k='';
      if(s.fwhy){m=s.fwhy;k='fopt'}else if(s.smsg){m=s.smsg;k='slot'}else if(s.rmsg){m=s.rmsg;k=t.kind==='prova'?'prova':'res'}else if(s.msg){m=s.msg;k=t.kind==='list'?'chip':'cell'}else if(t.kind==='pick'&&s.v!=null&&!taskOk(t)){m=t.bad?safe(()=>t.bad(D),''):'Non è la risposta giusta.';k='pick'}
      const sig=t.id+'|'+m+'|'+(s.tries||0)+'|'+(s.miss||0)+'|'+(s.fw||[]).length;if(m&&TUT.seen.err!==sig){TUT.seen.err=sig;tutorSay('err',`${strip(m).replace(/^✘\s*/,'')} <em>${TUT_TIP[k]||''}</em>`)}}}
  if(st.mine&&tasksDone(st)){const e=mineErr(st),key=e.replace(/\(ora \d+\)/,'');if(key&&TUT.seen.mine!==key&&!/^Scrivi almeno/.test(key)){TUT.seen.mine=key;tutorSay('info',e)}if(!e&&TUT.seen.mine!=='ok'){TUT.seen.mine='ok';tutorSay('ok','La spiegazione è completa: entrerà nella relazione.')}}
  renderTutor(false);tutorIdle()}
function tutorIdle(){clearTimeout(TUT.idleT);TUT.idleT=setTimeout(()=>{if(document.hidden||RUNNING)return;const t=curTaskObj();if(t){tutorSay('tip','Sei fermo da un po’. '+(t.memo?'Per ricordare la formula: '+t.memo:t.help?safe(()=>t.help(D),''):'Tocca “Non ho capito” e ti spiego il passo.'))}},45000)}
function tutorField(el){const c=el.closest('.ctrl');if(!c)return;const lab=c.querySelector('label')?.childNodes[0]?.textContent?.trim()||'',sug=c.querySelector('.sug')?.textContent||c.nextElementSibling?.classList?.contains('sug')&&c.nextElementSibling.textContent||'';
  const k=el.dataset.k||el.dataset.cp;const extra=k==='A'?'Scrivi solo il numero, senza unità.':k==='tilt'?'Scrivi i gradi, per esempio 35.':k==='Lone'?'Se la consegna non la indica, usa la stima proposta.':'';
  if(lab)tutorSay('info',`<b>${xesc(lab)}</b>${sug?': '+xesc(sug):''}${extra?' '+extra:''}`)}
