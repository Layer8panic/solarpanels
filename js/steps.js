// ===================== IL PERCORSO GUIDATO =====================
// Segue gli 11 punti della relazione. Ogni fase: verifiche rapide, scheda della fase, calcoli svolti dall'alunno
// (formula, dati con la fonte, conto), letture in tabella, domande di controllo, spiegazione personale.
const ZIDX={Nord:0,Centro:1,Sud:2};
const provOpts=()=>{const it=(a,b)=>a.localeCompare(b,'it'),o=p=>`<option value="${xesc(p)}" ${S.prov===p?'selected':''}>${p}</option>`;
  const sic=Object.keys(REGIONI.Sicilia.p).filter(p=>p!=='Agrigento').sort(it);
  return `<optgroup label="Sicilia">${o('Agrigento')}${sic.map(o).join('')}</optgroup>`+Object.keys(REGIONI).filter(r=>r!=='Sicilia').sort(it).map(r=>`<optgroup label="${xesc(r)}">${Object.keys(REGIONI[r].p).sort(it).map(o).join('')}</optgroup>`).join('')};
const STEPS=[
{id:'copertina',grp:'Inizio',t:'Dati dell’alunno',
 tutor:D=>({msg:'Il percorso guida il progetto fase per fase fino alla relazione Word in <b>11 punti</b>. Per ogni dato è indicata la fonte e per ogni calcolo il procedimento.<br>Per iniziare inserisci <b>nome e cognome</b> per la copertina.',dove:'Classe e docente sono già inseriti e si possono modificare.',perche:'Nome e cognome rendono unica la relazione: impaginazione, frasi e disegni cambiano da un alunno all’altro, mentre numeri e formule restano corretti.'}),
 form:D=>`<img class="logo-img" alt="I.I.S.S. Archimede" src="./assets/logo.png" style="margin-bottom:12px"><div class="g2">${txt('nome','Nome')}${txt('cognome','Cognome')}</div><div class="g2">${txt('classe','Classe')}${txt('docente','Docente di riferimento')}</div>`,
 need:['nome','cognome'],
 figs:[{n:'L’impianto da progettare',f:D=>figImpianto(D,{mini:true})}]},

{id:'consegna',grp:'Dati dell’esercizio',t:'La consegna',
 tutor:D=>({msg:'La relazione si apre con la <b>consegna</b>, cioè il testo dell’esercizio dato dal docente. Se ce l’hai, trascrivila. Se non ce l’hai, scrivi tu una breve <b>presentazione del progetto</b>: ti guido frase per frase.',
  dove:'Il testo dell’esercizio che ti ha dato il docente, sul quaderno, sul libro o su Classroom.',perche:'Chi legge la relazione deve capire subito che cosa si progetta e con quali dati.'}),
 form:D=>consHTML(D),need:['consegna']},

{id:'casa',grp:'Dati dell’esercizio',t:'L’edificio e la località',
 tutor:D=>({msg:'Inserisci <b>superficie abitata</b>, <b>tipo di edificio</b>, <b>piani</b> e <b>provincia</b>: sono scritti nella consegna.',
  dove:'Tutti questi dati sono scritti nella consegna. Esempio di consegna: “Villetta unifamiliare di 180 m² in provincia di Agrigento, tetto a falda inclinata di 35° esposto a sud”.',
  perche:`Dalla provincia si ricava la <b>zona climatica</b> (Italia Nord, Centro o Sud): più il clima è soleggiato, meno superficie di pannelli serve.${S.prov?` ${xesc(S.prov)} → <b>Italia ${D.zona}</b>.`:''}`}),
 form:D=>`<div class="g2"><div>${numf('A','Superficie abitata','m²',20,5000,1,'area dei pavimenti della casa, in metri quadrati: è scritta nella consegna')}${sel('edificio','Tipo di edificio',[['villetta','Villetta unifamiliare'],['palazzina','Palazzina (impianto medio-grande)']])}<div class="sug">una villetta ha un impianto “di piccole dimensioni”, una palazzina “medio-grande”</div>${numf('piani','Piani dell’edificio','',1,6,1,'servono a stimare la lunghezza dei tubi e l’altezza dell’impianto')}</div>
  <div><div class="ctrl"><label>Provincia</label><select data-k="prov" class="${isNull(S.prov)?'miss':''}"><option value="">Scegli…</option>${provOpts()}</select><div class="sug">la località in cui si trova l’edificio</div></div>${S.prov?`<div class="note">Zona climatica: <b>Italia ${D.zona}</b> (${xesc(D.reg)})</div>`:''}</div></div>`,
 need:['A','prov'],
 gives:D=>[['Superficie',f0(D.A)+' m²'],['Zona',`Italia ${D.zona}`]],
 figs:[{n:'Le tre zone d’Italia',f:D=>figLat(D)}]},

{id:'tetto',grp:'Dati dell’esercizio',t:'Il tetto',
 tutor:D=>({msg:'I pannelli si appoggiano sulla <b>falda</b>, cioè su una delle parti inclinate del tetto. Servono due informazioni: verso dove è rivolta (<b>esposizione</b>) e quanto è inclinata (<b>inclinazione</b>).',dove:'Sono scritte nella consegna, ad esempio “tetto a falda inclinata di 35° esposto a sud”.',
  perche:'I pannelli prendono la stessa inclinazione e la stessa esposizione della falda. In Italia l’esposizione migliore è verso Sud, perché a mezzogiorno il sole si trova a Sud.'}),
 form:D=>`<div class="g2"><div>${sel('dir','Esposizione della falda',Object.keys(DIR_AZ).map(k=>[k,k]))}<div class="sug">direzione verso cui guarda la falda su cui vanno i pannelli (punto cardinale)</div></div><div>${numf('tilt','Inclinazione della falda','°',5,70,1,'angolo in gradi tra la falda e il piano orizzontale (il pavimento)')}</div></div>`,
 need:['tilt'],
 gives:D=>[['Esposizione',S.dir],['Inclinazione',D.tilt+'°']],
 figs:[{n:'L’edificio in 3D',f:D=>sceneHouse(D,{cut:false,dims:true,L:true})},{n:'Il sole sulla falda',f:D=>figSun3(D,true)}]},

{id:'pannello',grp:'Dati dell’esercizio',t:'Il pannello',
 tutor:D=>({msg:'Scegli il pannello. Dalla scheda tecnica servono <b>quattro dati</b>, evidenziati qui sotto.',
  dove:'Scheda tecnica del pannello: superficie, litri di liquido contenuti, perdita di carico alla portata di prova, dimensioni.',
  perche:'La superficie serve per il numero di pannelli, i litri per il vaso di espansione, la perdita di carico per la pompa.'}),
 form:D=>`${optf('pan','Modello',[['rps254','Riello RPS 25/4','scheda tecnica allegata'],['custom','Un altro pannello','dati dalla sua scheda']])}
  ${S.pan==='custom'?`<div class="g3">${[['n','Nome',''],['Ar','Superficie','m²'],['vol','Liquido contenuto','l'],['Gp','Portata di prova','l/h'],['Hp','Perdita a quella portata','mm c.a.'],['maxV','Massimo in fila',''],['lung','Lunghezza','mm'],['larg','Larghezza','mm']].map(([k,l,u])=>`<div class="ctrl"><label>${l} <span class="u">${u}</span></label><input type="text" ${k==='n'?'maxlength="40"':'inputmode="decimal"'} data-cp="${k}" class="${S.bad['cp_'+k]?'err':''}" value="${xesc(S.bad['cp_'+k]?S.bad['cp_'+k].raw:String(S.cp[k]).replace('.',k==='n'?'.':','))}" autocomplete="off"><div class="ferr" id="e_cp_${k}">${S.bad['cp_'+k]?'⚠ '+S.bad['cp_'+k].err:''}</div></div>`).join('')}</div>`:''}
  <div class="four">${[['Superficie',f2(D.P.Ar)+' m²'],['Liquido contenuto',f1(D.P.vol)+' l'],['Perdita di carico',`${f0(D.P.Hp)} mm c.a. con ${f0(D.P.Gp)} l/h`],['Dimensioni',`${f0(D.P.lung)} × ${f0(D.P.larg)} mm`]].map(([a,b],i)=>`<div><span>${i+1}</span><small>${a}</small><b>${b}</b></div>`).join('')}</div>`,
 gives:D=>[['Pannello',D.P.n],['Superficie',f2(D.P.Ar)+' m²']],
 figs:[{n:'Scheda tecnica',f:D=>figPanelSheet(D)},{n:'Com’è fatto',f:D=>figPanelType('piano',true)}]},

// ---------- PUNTO 1 ----------
{id:'numero',grp:'1 · Numero di pannelli',block:D=>D.N>40?`Servirebbero ${D.N} pannelli: troppi per un edificio. Controlla la superficie inserita (${f0(D.A)} m²).`:'',t:'Quanti pannelli servono',need:['A','prov'],
 tutor:D=>({msg:'Si usa la <b>tabella dei coefficienti</b>: indica quanti m² di pannello servono ogni 10 m² di superficie abitata. I calcoli si svolgono a mano; per ogni dato è indicata la fonte.',
  dove:'Tabella “Edifici ad uso abitativo, superfici nette dei pannelli piani”. Riga = zona, colonna = dimensione dell’impianto.',
  perche:'Più sole c’è, meno superficie serve: i valori del Sud sono i più bassi.'}),
 uses:D=>[['Superficie',f0(D.A)+' m²'],['Zona','Italia '+D.zona],['Un pannello',f2(D.Aref)+' m²']],
 tasks:[
  {id:'n1',kind:'cell',table:'coef',q:D=>`Tocca nella tabella la cella della riga <b>Italia ${D.zona}</b> e della colonna adatta all’edificio.`,help:D=>`L’edificio è ${D.size==='small'?'una villetta: impianto di piccole dimensioni':'una palazzina: impianto medio-grande'}; la riga è “Italia ${D.zona}”.`,why:D=>`La riga è la zona della località (${xesc(D.loc)} → Italia ${D.zona}); la colonna dipende dalla dimensione dell’impianto.`,target:D=>({r:ZIDX[D.zona],c:D.size==='small'?0:1}),show:D=>`Da ${f2(D.zr[0])} a ${f2(D.zr[1])} m² ogni 10 m² abitati.`},
  {id:'n2',kind:'pick',key:'coef',q:D=>`La cella indica un intervallo: <b>${f2(D.zr[0])} ÷ ${f2(D.zr[1])}</b>. Quale valore adotti?`,opts:D=>[[D.zr[0],f2(D.zr[0]),'il più basso'],[r1((D.zr[0]+D.zr[1])/2*10)/10,f2(r1((D.zr[0]+D.zr[1])/2*10)/10),'intermedio'],[D.zr[1],f2(D.zr[1]),'il più alto']],help:()=>'Il valore più basso limita il rischio di surriscaldamento d’estate; il più alto dà un contributo maggiore d’inverno. Tutti i valori sono corretti.',why:()=>'La tabella fornisce un intervallo e la scelta spetta al progettista: con il valore più basso d’estate l’impianto lavora senza surriscaldarsi e d’inverno integra la caldaia.'},
  {id:'n3',kind:'num',unit:'m²',q:()=>'Calcola la <b>superficie di pannelli S</b> necessaria.',
   sym:'S = {c} × {A} / 10',alt:[['S = {A} / ({c} × 10)','Con più sole (c più piccolo) verrebbero più pannelli: la relazione è invertita.'],['S = {c} × {A} × 10','Il coefficiente vale per ogni 10 m²: la superficie va divisa per 10, non moltiplicata.']],
   slots:D=>({c:[D.coef,2,'coefficiente','la scelta del passo precedente'],A:[D.A,1,'superficie abitata','la consegna dell’esercizio']}),
   exp:D=>D.Sreq,tol:0.01,abs:0.02,mid:D=>`Prima ${f2(D.coef)} × ${f0(D.A)} = ${f2(D.coef*D.A)}, poi si divide per 10.`,traps:D=>[[D.coef*D.A,'Manca la divisione per 10.'],[D.coef*D.A*10,'Il risultato è stato moltiplicato per 10: va diviso.']],
   why:D=>`Il coefficiente vale per ogni 10 m²: ${f0(D.A)} / 10 indica quanti “blocchi da 10 m²” ci sono, moltiplicati per ${f2(D.coef)} m².`,show:D=>`S = ${f2(D.coef)} × ${f0(D.A)} / 10 = ${f2(D.Sreq)} m²`},
  {id:'n4',kind:'num',unit:'pannelli',abs:0.01,q:()=>'Calcola il <b>numero di pannelli N</b> (numero intero).',
   sym:'N = {S} / {Ap}',alt:[['N = {S} × {Ap}','Il prodotto di due superfici non dà un numero di pannelli: si cerca quante volte un pannello sta in S.'],['N = {Ap} / {S}','La relazione è invertita: verrebbe meno di un pannello.']],
   slots:D=>({S:[D.Sreq,2,'superficie necessaria','il passo precedente'],Ap:[D.Aref,2,'superficie di un pannello','la scheda tecnica']}),
   exp:D=>D.N,mid:D=>`${f2(D.Sreq)} / ${f2(D.Aref)} = ${f2(D.Nraw)}: ora si arrotonda.`,traps:D=>[[D.Nraw,'Questo è il quoziente: va arrotondato per eccesso, i pannelli sono interi.'],[Math.floor(D.Nraw),'Arrotondando per difetto la superficie installata non basta.']],
   why:D=>`Ogni pannello copre ${f2(D.Aref)} m². I pannelli sono interi e si arrotonda sempre per eccesso, altrimenti la superficie non è sufficiente.`,show:D=>`N = ${f2(D.Sreq)} / ${f2(D.Aref)} = ${f2(D.Nraw)} → ${D.N} pannelli`}],
 paper:D=>['Scrivere A (dalla consegna), la zona climatica e Ap (scheda tecnica).','Nella tabella dei coefficienti: riga della zona, colonna dell’impianto. Scegliere c nell’intervallo.',`S = c × A / 10. Con i dati del progetto: S = ${f2(D.coef)} × ${f0(D.A)} / 10.`,'N = S / Ap, arrotondato per eccesso.','Controllo: N × Ap deve risultare di poco superiore a S.'],
 mine:{q:'Descrivi con parole tue come hai trovato il numero di pannelli: quale tabella hai usato e perché hai arrotondato in quel modo.',start:'Per trovare il numero di pannelli ho usato '},
 gives:D=>[['Superficie necessaria',f2(D.Sreq)+' m²'],['Pannelli',D.N],['Superficie installata',f2(D.Snet)+' m²']],
 figs:[{n:'Tabella dei coefficienti',f:D=>figCoef(D,!done('n3'))},{n:'Dai m² ai pannelli',f:D=>done('n4')?figTiles(D.Sreq,D.N,D.Aref):figCoef(D,true)},{n:'I pannelli sul tetto',f:D=>sceneHouse(D,{cut:false,dims:false,L:true})}]},

// ---------- PUNTO 2 (tubi) ----------
{id:'tubi',grp:'2 · Tubi e isolamento',block:D=>D.pipeOver?`La portata (${f0(D.G)} l/h) supera quella dei tubi della Tab. 7A: controlla la superficie inserita.`:'',t:'Il tubo · Tab. 7A',need:['A','prov','Lone'],
 tutor:D=>({msg:'Si scelgono il <b>materiale</b> e il <b>diametro</b> del tubo che collega i pannelli al serbatoio: prima la portata, poi la ricerca nella <b>Tab. 7A</b>.',
  dove:'Tab. 7A “Tubi in acciaio, acqua a 50 °C, perdite di carico continue”: a sinistra la perdita r (mm c.a. per metro), in alto i diametri De/Di, nelle celle la portata in l/h.',
  perche:'Metodo delle perdite di carico costanti: si impone la perdita per metro (12 mm c.a./m) e si cerca il tubo più piccolo che, con quella perdita, porta tutta la portata.'}),
 form:D=>numf('Lone','Distanza tra pannelli e centrale termica (solo andata)','m',1,100,0.5,`stima per ${S.piani||2} piani: ${D.LoneSug} m`),
 uses:D=>[['Un pannello',f2(D.Aref)+' m²'],['Pannelli',D.N]],
 tasks:[
  {id:'g1',kind:'num',unit:'l/h',q:()=>'Calcola la <b>portata di un pannello Gp</b>.',sym:'Gp = 40 × {Ap}',alt:[['Gp = {Ap} / 40','La regola è 40 litri all’ora per ogni m²: si moltiplica.'],['Gp = 400 × {Ap}','400 sono le kcal/h di un m² di pannello, non i litri all’ora.']],
   slots:D=>({Ap:[D.Aref,2,'superficie di un pannello','la scheda tecnica']}),exp:D=>D.Gp,tol:0.01,abs:0.2,traps:D=>[[400*D.Aref,'È stato usato 400: sono kcal/h; la portata specifica è 40 l/h per m².']],
   why:()=>'Un m² di pannello fornisce circa 400 kcal/h; con un salto termico di 10 °C servono 400 / 10 = 40 l/h per m².',show:D=>`Gp = 40 × ${f2(D.Aref)} = ${f0(D.Gp)} l/h`},
  {id:'g2',kind:'num',unit:'l/h',q:()=>'Calcola la <b>portata totale G</b> nel tubo principale.',sym:'G = {Gp} × {N}',alt:[['G = {Gp} / {N}','Ogni pannello richiede la sua portata: con più pannelli la portata cresce.'],['G = {Gp} + {N}','Non si sommano litri e pannelli.']],
   slots:D=>({Gp:[D.Gp,1,'portata di un pannello','il passo precedente'],N:[D.N,0,'numero di pannelli','la fase “Quanti pannelli servono”']}),exp:D=>D.G,tol:0.01,abs:0.5,
   why:D=>`Nel tubo principale passa la portata di tutti i ${D.N} pannelli.`,show:D=>`G = ${f0(D.Gp)} × ${D.N} = ${f0(D.G)} l/h`},
  {id:'u1',kind:'pick',key:'pipeMat',q:()=>'Di che materiale è il tubo?',opts:()=>[['zinc','Acciaio zincato'],['nero','Acciaio non zincato'],['multi','Plastica multistrato']],correct:()=>'nero',help:()=>'D’estate il liquido dei pannelli supera i 100 °C.',bad:()=>S.pipeMat==='zinc'?'Non è questa: oltre 60 °C lo zinco si stacca dal tubo (dezincatura).':'Non è questa: la plastica non regge le temperature del circuito solare.',why:()=>'Il circuito solare supera spesso i 60 °C e d’estate i 100 °C: serve acciaio non zincato.'},
  {id:'u2',kind:'cell',table:'t7a',click:'row',q:()=>'Nella <b>prima colonna</b> (r) tocca la riga <b>12</b>.',help:()=>'I valori della prima colonna crescono a passi: 2, 4, 6, 8, 10, 12…',why:()=>'12 mm c.a. per metro è la perdita imposta: valori più alti danno tubi più piccoli ma una pompa più grande, valori più bassi il contrario.',target:D=>({r:PIPE_R.indexOf(D.rimp),c:-1}),show:()=>'Riga r = 12 mm c.a./m'},
  {id:'u3',kind:'cell',thr:D=>D.G,table:'t7a',rowOn:D=>PIPE_R.indexOf(D.rimp),q:D=>`Sulla riga 12, verso destra, tocca la <b>prima cella con un valore uguale o superiore a ${f0(D.G)}</b>.`,help:D=>`I valori crescono da sinistra a destra: il primo che raggiunge ${f0(D.G)} indica il tubo.`,why:()=>'Ogni colonna è un tubo, dal più piccolo al più grande: il primo che porta la portata richiesta è il più piccolo adatto, quindi il più economico.',target:D=>({r:PIPE_R.indexOf(D.rimp),c:D.pipeIdx}),show:D=>`${D.pipeP.g[PIPE_R.indexOf(D.rimp)].toLocaleString('it-IT')} l/h ≥ ${f0(D.G)} l/h: colonna De ${f1(D.pipeP.de)}.`},
  {id:'u4',kind:'read',readAt:D=>[-1,D.pipeIdx],rowOn:D=>PIPE_R.indexOf(D.rimp),colOn:D=>D.pipeIdx,table:'t7a',q:()=>'In cima a quella colonna tocca i <b>diametri De e Di</b>.',help:()=>'Sono i numeri nell’intestazione della colonna evidenziata.',why:()=>'De serve per l’isolante (Legge 10 e Tab. 9); Di serve per i litri contenuti nel tubo (vaso di espansione).',show:D=>`De = ${f1(D.pipeP.de)} mm · Di = ${f1(D.pipeP.di)} mm`},
  {id:'u5',kind:'num',unit:'m',q:()=>'Calcola la <b>lunghezza totale Lt</b> del tubo.',sym:'Lt = 2 × {L}',alt:[['Lt = {L}','Manca il tubo di ritorno.'],['Lt = {L} / 2','Il ritorno si aggiunge, non si toglie.']],
   slots:D=>({L:[D.Lone,1,'distanza di sola andata','il campo qui sopra']}),exp:D=>D.Ltot,tol:0.005,abs:0.05,why:()=>'Il liquido va ai pannelli e ritorna: andata più ritorno.',show:D=>`Lt = 2 × ${f1(D.Lone)} = ${f1(D.Ltot)} m`},
  {id:'u6',kind:'pick',key:'_u6',q:()=>'Domanda di controllo: perché si sceglie il <b>primo</b> tubo sufficiente e non uno più grande?',opts:()=>[['a','Perché è già sufficiente: uno più grande costa di più e contiene più liquido'],['b','Perché un tubo più grande perde più pressione'],['c','Perché la tabella non contiene tubi più grandi']],correct:()=>'a',bad:()=>'Non è questa: un tubo più grande perde meno pressione, ma non serve e costa di più.',help:()=>'Considera costo e litri contenuti nel circuito.'}],
 paper:D=>['Gp = 40 × Ap; G = Gp × N (l/h).','Tab. 7A: riga r = 12, verso destra fino al primo valore ≥ G; in cima alla colonna leggere De e Di.','Lt = 2 × L (andata e ritorno).'],
 mine:{q:'Descrivi con parole tue come hai scelto materiale e diametro del tubo.',start:'Per scegliere il tubo ho '},
 gives:D=>[['Portata',`Gp ${f0(D.Gp)} l/h · G ${f0(D.G)} l/h`],['Materiale','acciaio non zincato'],['Tubo',`De ${f1(D.pipeP.de)} / Di ${f1(D.pipeP.di)} mm`],['Lunghezza',`${f1(D.Ltot)} m`]],
 figs:[{n:'Tab. 7A',f:D=>figTab7A(D,!done('u4'))},{n:'Il tubo scelto',f:D=>done('u4')?figTube3D(D,true,true):figTab7A(D,true)}]},

// ---------- PUNTO 2 (isolamento) ----------
{id:'isola',grp:'2 · Tubi e isolamento',t:'L’isolante · Legge 10 e Tab. 9',need:['A','prov','Lone'],
 tutor:D=>({msg:`Il tubo si riveste con una guaina isolante. Con la tabella della <b>Legge 10</b> si trova lo spessore, con la <b>Tab. 9</b> la superficie esterna. Tubo: <b>De ${f1(D.pipeP.de)} mm</b>.`,
  dove:'Legge 10 (DPR 412/93, all. B): righe = λ dell’isolante, colonne = diametro esterno. Tab. 9: righe = diametro esterno, colonne = spessore.',
  perche:'λ (lambda) indica quanto calore passa attraverso l’isolante: più è piccolo, meglio isola e minore è lo spessore necessario.'}),
 uses:D=>[['Tubo',`De ${f1(D.pipeP.de)} mm`],['Lunghezza',f1(D.Ltot)+' m']],
 tasks:[
  {id:'i1',kind:'pick',key:'insMat',q:()=>'Scegli l’isolante (il λ è sulla sua scheda):',opts:()=>Object.entries(INS_MAT).map(([k,m])=>[k,m.n,`λ = ${f3(m.l)} W/mK`]),help:()=>'Ogni isolante va bene: cambia solo la riga della tabella.',why:()=>'Il λ dell’isolante individua la riga della tabella della Legge 10.'},
  {id:'i2',kind:'cell',table:'dpr',click:'row',q:D=>`Legge 10: tocca la riga di <b>λ = ${f3(D.lam)}</b>; se non c’è, la riga <b>immediatamente superiore</b>.`,help:D=>`Le righe procedono a passi di 0,002: se ${f3(D.lam)} cade tra due righe si prende la superiore.`,why:D=>`${Math.abs(INS_L[D.lamRow]-D.lam)>1e-6?`${f3(D.lam)} cade tra due righe: si prende la superiore (${f3(INS_L[D.lamRow])}), che chiede più spessore ed è a favore di sicurezza.`:'Il valore è presente in tabella.'}`,target:D=>({r:D.lamRow,c:-1}),show:D=>`Riga λ = ${f3(INS_L[D.lamRow])}`},
  {id:'i3',kind:'cell',table:'dpr',rowOn:D=>D.lamRow,q:D=>`Sulla stessa riga tocca la colonna che contiene <b>De ${f1(D.pipeP.de)} mm</b>.`,help:D=>`Le colonne sono intervalli di diametro: quella giusta è “${INS_C[D.insCol]}”.`,why:()=>'Ogni colonna è un intervallo di diametri esterni.',target:D=>({r:D.lamRow,c:D.insCol}),show:D=>`Spessore minimo: ${D.insTab} mm`},
  {id:'i4',kind:'cell',table:'tab9',click:'row',q:D=>`Tab. 9: tocca la riga <b>De ${f1(D.pipeP.de)}</b>.`,help:()=>'La prima colonna elenca i diametri esterni.',why:()=>'La Tab. 9 fornisce la superficie esterna di 1 m di tubo isolato: serve per la guaina e il lamierino di protezione.',target:D=>({r:D.tab9Row,c:-1}),show:D=>`Riga De ${f1(D.pipeP.de)}`},
  {id:'i5',kind:'cell',table:'tab9',rowOn:D=>D.tab9Row,q:D=>`Sulla stessa riga tocca la colonna dello spessore <b>${D.insComm} mm</b>${D.insComm!==D.insTab?` (il primo spessore superiore a ${D.insTab} mm)`:''}.`,help:()=>'In alto sono indicati gli spessori dell’isolante.',why:D=>`Il valore è la circonferenza esterna: π × (De + 2 × s) = 3,14 × (${f1(D.pipeP.de)} + 2 × ${D.insComm}) / 1000.`,target:D=>({r:D.tab9Row,c:D.tab9Col}),show:D=>`${f3(D.Sext)} m² per metro di tubo isolato`},
  {id:'i6',kind:'num',unit:'m²',q:()=>'Calcola la <b>superficie di rivestimento</b> per tutto il tubo.',sym:'Sr = {Se} × {Lt}',alt:[['Sr = {Se} / {Lt}','Il valore della tabella vale per 1 m: per più metri si moltiplica.'],['Sr = {Se} × {L}','Va isolato anche il ritorno: si usa la lunghezza totale.']],
   slots:D=>({Se:[D.Sext,3,'superficie per metro','la Tab. 9'],Lt:[D.Ltot,1,'lunghezza totale','la fase “Il tubo”'],L:[D.Lone,1,'distanza di sola andata','la consegna dell’esercizio']}),exp:D=>D.Sext*D.Ltot,tol:0.02,abs:0.02,why:()=>'Superficie per metro moltiplicata per i metri di tubo.',show:D=>`Sr = ${f3(D.Sext)} × ${f1(D.Ltot)} = ${f2(D.Sext*D.Ltot)} m²`},
  {id:'i7',kind:'pick',key:'_i7',q:()=>'Domanda di controllo: un isolante con λ <b>più piccolo</b>…',opts:()=>[['a','isola meglio e può essere più sottile'],['b','isola peggio e va messo più spesso'],['c','non cambia lo spessore']],correct:()=>'a',bad:()=>'Non è questa: λ misura quanto calore passa; meno ne passa, meglio isola.',help:()=>'Nella tabella, scendendo verso λ maggiori, gli spessori crescono.'}],
 paper:D=>['Scrivere λ dell’isolante e De del tubo.','Legge 10: riga di λ (se manca, la superiore); colonna dell’intervallo che contiene De. Leggere lo spessore.','Tab. 9: riga De, colonna dello spessore (o il primo superiore). Leggere i m² per metro e moltiplicare per Lt.','Disegno: tubo, isolante e lamierino come tre cerchi concentrici, con le quote De e s.'],
 mine:{q:'Descrivi con parole tue come hai trovato lo spessore dell’isolante e a cosa serve la Tab. 9.',start:'Per l’isolamento ho '},
 gives:D=>[['Isolante',`${D.im.n} λ ${f3(D.lam)}`],['Spessore',D.insComm+' mm'],['Superficie esterna',f3(D.Sext)+' m²/m']],
 figs:[{n:'Legge 10',f:D=>figDPR(D,!done('i3'))},{n:'Tab. 9',f:D=>figTab9(D,!done('i5'))},{n:'Tubo e guaina',f:D=>figTube3D(D,true)},{n:'Disegno guidato',draw:'line3d'}]},

// ---------- PUNTO 3 ----------
{id:'gelo',grp:'3 · Antigelo',t:'Il fluido vettore',need:['prov'],
 tutor:D=>({msg:'Il <b>fluido vettore</b> è il liquido che porta il calore dai pannelli al serbatoio. D’inverno, di notte, non deve gelare: si mescola l’acqua con il <b>glicole</b>, un antigelo.',
  dove:`La temperatura da cui proteggere il circuito dipende dalla zona climatica: Italia Sud −8 °C, Centro −15 °C, Nord −20 °C. Qui: <b>Italia ${D.zona} → ${sg(D.Tprot)} °C</b>.`,
  perche:'Il glicole rende il liquido più denso e viscoso, quindi la pompa fa più fatica. Per questo la tabella indica anche un fattore di maggiorazione delle perdite, che si usa per la pompa.'}),
 uses:D=>[['Zona',`Italia ${D.zona}`],['Da proteggere fino a',sg(D.Tprot)+' °C']],
 tasks:[
  {id:'a1',kind:'pick',key:'gtype',q:()=>'Quale glicole usi?',opts:()=>[['etilico','Glicole etilico'],['propilenico','Glicole propilenico','non tossico']],help:()=>'Il propilenico non è tossico: si sceglie quando si vuole la massima sicurezza per l’acqua di casa.',why:()=>'Entrambi abbassano la temperatura a cui il liquido gela; il propilenico non è tossico ma costa di più.'},
  {id:'a2',kind:'pick',key:'_a2',q:()=>'Fino a quale temperatura va protetto il circuito in questa zona?',opts:D=>[['a',`${sg(D.Tprot)} °C`],['b',`${sg(D.Tprot+10)} °C`],['c','0 °C']].map(x=>x),correct:()=>'a',bad:D=>`Non è questa: per l’Italia ${D.zona} si protegge fino a ${sg(D.Tprot)} °C (Sud −8, Centro −15, Nord −20).`,help:D=>`Guarda la zona climatica trovata all’inizio: Italia ${D.zona}.`},
  {id:'a3',kind:'cell',table:'gly',click:'row',q:D=>`Nella tabella tocca la <b>prima concentrazione</b> che protegge fino a <b>${sg(D.Tprot)} °C</b> o meno.`,help:()=>'Si scende finché la temperatura indicata è uguale o più bassa di quella richiesta.',why:()=>'Si sceglie la prima che basta: più glicole costa di più e fa lavorare di più la pompa.',target:D=>({r:GLICOLE[D.gtype].pts.findIndex(([p])=>p===D.gMin),c:-1}),show:D=>`${D.gpct}% in volume: protegge fino a ${sg(D.Tg)} °C`},
  {id:'a4',kind:'read',table:'gly',readAt:D=>[GLICOLE[D.gtype].pts.findIndex(([p])=>p===D.gMin),1],rowOn:D=>GLICOLE[D.gtype].pts.findIndex(([p])=>p===D.gMin),q:()=>'Sulla stessa riga tocca il <b>fattore di maggiorazione</b> delle perdite.',help:()=>'È nell’ultima colonna della riga evidenziata.',why:()=>'Nel calcolo della pompa le perdite del circuito si moltiplicano per questo fattore.',show:D=>`Fattore = ${f2(D.fg)}`},
  {id:'a5',kind:'pick',key:'_a5',q:()=>'Domanda di controllo: perché non si aumenta il glicole “per sicurezza”?',opts:()=>[['a','Perché il liquido diventa più denso: la pompa lavora di più e il calore passa peggio'],['b','Perché il glicole gela prima dell’acqua'],['c','Perché il glicole rovina i tubi d’acciaio']],correct:()=>'a',bad:()=>'Non è questa: pensa al fattore di maggiorazione delle perdite.',help:()=>'Più glicole, fattore più alto.'}],
 paper:D=>['Scrivere la zona climatica e la temperatura da cui proteggere il circuito (Sud −8 °C, Centro −15 °C, Nord −20 °C).','Nella tabella del glicole scendere fino alla prima riga con temperatura uguale o più bassa; leggere percentuale e fattore di maggiorazione.'],
 mine:{q:'Spiega con parole tue perché serve l’antigelo e come hai scelto la concentrazione.',start:'Nel circuito dei pannelli ho previsto '},
 gives:D=>[['Fluido',`acqua + ${GLICOLE[D.gtype].n} ${D.gpct}%`],['Protezione',sg(D.Tg)+' °C'],['Fattore perdite',f2(D.fg)]],
 figs:[{n:'Curva del glicole',f:D=>figGlycol(D,!done('a3'))}]},

// ---------- PUNTO 4 ----------
{id:'pompa',grp:'4 · Pompa',t:'La pompa di circolazione',need:['A','prov','Lone'],
 tutor:D=>({msg:`Per scegliere la pompa servono la <b>portata</b> (${f0(D.G)} l/h) e la <b>prevalenza</b>, cioè la pressione necessaria per vincere le resistenze del circuito. Le perdite si calcolano una alla volta e poi si sommano.`,
  dove:`Pannello: perdita della scheda (${f0(D.P.Hp)} mm c.a. con ${f0(D.P.Gp)} l/h). Tubi: 12 mm c.a. per metro (Tab. 7A). Glicole: fattore ${f2(D.fg)}. Scambiatore: valore della sua scheda; se non è disponibile si assumono 500 mm c.a.`,
  perche:'mm c.a. = millimetri di colonna d’acqua: 1000 mm c.a. = 1 m c.a. ≈ 0,1 bar.'}),
 form:D=>numf('Hsc','Perdita dello scambiatore (dalla sua scheda)','mm c.a.',0,5000,10,'se manca si assumono 500 mm c.a.'),
 uses:D=>[['Portata G',f0(D.G)+' l/h'],['Pannelli in serie',D.N],['Tubo',f1(D.Ltot)+' m'],['Fattore glicole',f2(D.fg)]],
 tasks:[
  {id:'h2',kind:'num',unit:'mm c.a.',tol:0.02,abs:1,q:()=>'Calcola la <b>perdita di un pannello</b> alla portata di progetto.',sym:'Hp1 = {Hp} × ({G} / {Gs})²',alt:[['Hp1 = {Hp} × {G} / {Gs}','La perdita cresce con il quadrato della portata.'],['Hp1 = {Hp} × ({Gs} / {G})²','La frazione è invertita: sopra va la portata reale, sotto quella di prova.']],
   slots:D=>({Hp:[D.P.Hp,0,'perdita di prova','la scheda tecnica'],G:[D.G,0,'portata nella stringa','la fase “Il tubo”'],Gs:[D.P.Gp,0,'portata di prova','la scheda tecnica']}),exp:D=>D.Hp1,mid:D=>`Prima la frazione ${f0(D.G)} / ${f0(D.P.Gp)} = ${f2(D.G/D.P.Gp)}, poi al quadrato: ${f2((D.G/D.P.Gp)**2)}.`,
   why:D=>`In una stringa in serie in ogni pannello passa tutta la portata (${f0(D.G)} l/h). La scheda dà la perdita alla portata di prova; la perdita varia con il quadrato della portata.`,show:D=>`Hp1 = ${f0(D.P.Hp)} × (${f0(D.G)} / ${f0(D.P.Gp)})² = ${f0(D.Hp1)} mm c.a.`},
  {id:'h3',kind:'num',unit:'mm c.a.',tol:0.02,abs:2,q:()=>'Calcola la <b>perdita della stringa</b> di pannelli.',sym:'Hs = {Hp1} × {N}',alt:[['Hs = {Hp1}','In serie il liquido attraversa tutti i pannelli: le perdite si sommano.'],['Hs = {Hp1} / {N}','In serie le perdite si sommano, non si dividono.']],
   slots:D=>({Hp1:[D.Hp1,0,'perdita di un pannello','il passo precedente'],N:[D.N,0,'pannelli in serie','la fase “Quanti pannelli servono”']}),exp:D=>D.Hfield,why:()=>'I pannelli sono uno dopo l’altro: le perdite si sommano.',show:D=>`Hs = ${f0(D.Hp1)} × ${D.N} = ${f0(D.Hfield)} mm c.a.`},
  {id:'h4',kind:'num',unit:'mm c.a.',q:()=>'Calcola la <b>perdita nei tubi</b>.',sym:'Hc = {r} × {Lt}',alt:[['Hc = {r} × {L}','Il circuito comprende andata e ritorno: si usa Lt.'],['Hc = {r} + {Lt}','r è la perdita per metro: va moltiplicata per i metri.']],
   slots:D=>({r:[D.r,0,'perdita per metro','la Tab. 7A'],Lt:[D.Ltot,1,'lunghezza totale','la fase “Il tubo”'],L:[D.Lone,1,'distanza di sola andata','la consegna dell’esercizio']}),exp:D=>D.Hcont,tol:0.01,abs:0.5,why:()=>'Perdita imposta per metro moltiplicata per i metri di tubo.',show:D=>`Hc = ${D.r} × ${f1(D.Ltot)} = ${f0(D.Hcont)} mm c.a.`},
  {id:'h5',kind:'num',unit:'mm c.a.',tol:0.03,abs:3,q:()=>'Calcola la <b>prevalenza H</b> della pompa.',sym:'H = ({Hs} + {Hc}) × {fg} + {Hx}',alt:[['H = {Hs} + {Hc} + {Hx}','Manca il fattore del glicole.'],['H = ({Hs} + {Hc} + {Hx}) × {fg}','Il fattore del glicole si applica solo alla parentesi: lo scambiatore ha già il suo valore di scheda.']],
   slots:D=>({Hs:[D.Hfield,0,'perdita della stringa','il calcolo della stringa'],Hc:[D.Hcont,0,'perdita nei tubi','il calcolo dei tubi'],fg:[D.fg,2,'fattore del glicole','la fase “Il fluido vettore”'],Hx:[D.Hsc,0,'perdita dello scambiatore','il campo qui sopra (o 500)']}),exp:D=>D.Htot,
   mid:D=>`Parentesi: ${f0(D.Hsum)}; × ${f2(D.fg)} = ${f0(D.Hsum*D.fg)}; + ${f0(D.Hsc)}.`,traps:D=>[[D.Hsum+D.Hsc,'Manca il fattore del glicole.'],[(D.Hsum+D.Hsc)*D.fg,'Il fattore del glicole va applicato solo alla parentesi.']],why:()=>'Si sommano stringa e tubi, si moltiplica per il fattore del glicole e si aggiunge la perdita dello scambiatore.',show:D=>`H = ${f0(D.Htot)} mm c.a. = ${f2(D.Htot/1000)} m c.a.`},
  {id:'h6',kind:'num',unit:'m c.a.',abs:0.02,q:()=>'Converti la prevalenza in <b>m c.a.</b>, l’unità dei cataloghi.',sym:'H = {Hmm} / 1000',alt:[['H = {Hmm} / 100','In un metro ci sono 1000 millimetri.'],['H = {Hmm} × 1000','Passando da mm a m il numero diminuisce.']],
   slots:D=>({Hmm:[D.Htot,0,'prevalenza in mm c.a.','il passo precedente']}),exp:D=>D.Htot/1000,why:()=>'1 m = 1000 mm.',show:D=>`H = ${f2(D.Htot/1000)} m c.a.`},
  {id:'h7',kind:'pick',key:'_h7',q:()=>'Domanda di controllo: quali <b>due grandezze</b> servono per scegliere la pompa sul catalogo?',opts:()=>[['a','Portata e prevalenza'],['b','Numero di pannelli e superficie'],['c','Diametro del tubo e spessore dell’isolante']],correct:()=>'a',bad:()=>'Non è questa: la pompa deve spostare una portata vincendo una prevalenza.',help:()=>'Sono gli assi del grafico della pompa.'}],
 paper:D=>['Hp1 = Hp × (G / G di prova)²: perdita di un pannello.','Hs = Hp1 × N (pannelli in serie).','Hc = r × Lt.','H = (Hs + Hc) × fattore glicole + perdita scambiatore; convertire in m c.a. (÷ 1000).','Sul catalogo: punto di lavoro con portata in m³/h (G / 1000) e prevalenza in m c.a.'],
 mine:{q:'Descrivi con parole tue da quali perdite è composta la prevalenza e come sceglieresti la pompa.',start:'La pompa deve vincere '},
 gives:D=>[['Portata pompa',`${f0(D.G)} l/h = ${f3(D.G/1000)} m³/h`],['Prevalenza',f2(D.Htot/1000)+' m c.a.']],
 figs:[{n:'Schema di stringa',f:D=>figString(D,true)},{n:'Le perdite sommate',f:D=>figLosses(D)},{n:'Scelta della pompa',f:D=>figPump3(D)}]},

// ---------- PUNTO 5 ----------
{id:'scamb',grp:'5 · Scambiatore',t:'Lo scambiatore di calore',need:['A','prov'],
 tutor:D=>({msg:'Lo scambiatore a piastre trasferisce il calore dal liquido dei pannelli all’acqua del serbatoio senza mescolarli. Si calcola la sua <b>potenza</b>.',
  dove:'Per pannelli piani vetrati il manuale indica q = 400 kcal/h per ogni m² di pannello.',
  perche:'Lo scambiatore deve trasferire tutto il calore raccolto nelle condizioni migliori: si usa la superficie di tutti i pannelli installati.'}),
 uses:D=>[['Superficie installata',`${D.N} × ${f2(D.Aref)} = ${f2(D.Snet)} m²`]],
 tasks:[
  {id:'q1',kind:'num',unit:'kcal/h',q:()=>'Calcola la <b>potenza Q</b> dello scambiatore.',sym:'Q = 400 × {S}',alt:[['Q = 40 × {S}','40 sono i litri all’ora per m²: la potenza specifica è 400 kcal/h.'],['Q = 400 × {Sn}','Si usa la superficie dei pannelli installati, non quella calcolata prima dell’arrotondamento.']],
   slots:D=>({S:[D.Snet,2,'superficie installata','N × Ap'],Sn:[D.Sreq,2,'superficie calcolata','la fase “Quanti pannelli servono”']}),exp:D=>D.Q,tol:0.01,abs:2,traps:D=>[[400*D.Sreq,'È stata usata la superficie prima dell’arrotondamento: serve quella installata.']],why:()=>'400 kcal/h per ogni m² di tutti i pannelli installati.',show:D=>`Q = 400 × ${f2(D.Snet)} = ${f0(D.Q)} kcal/h`},
  {id:'q2',kind:'num',unit:'kW',q:()=>'Converti la potenza in <b>kW</b>.',sym:'Q = {Qk} / 860',alt:[['Q = {Qk} × 860','Il kW è un’unità più grande della kcal/h: il numero deve diminuire.'],['Q = {Qk} / 1000','1 kW = 860 kcal/h, non 1000.']],
   slots:D=>({Qk:[D.Q,0,'potenza in kcal/h','il passo precedente']}),exp:D=>D.QkW,tol:0.01,abs:0.02,traps:D=>[[D.Q/1000,'È stato diviso per 1000: 1 kW = 860 kcal/h.']],why:()=>'I cataloghi degli scambiatori usano i kW.',show:D=>`${f0(D.Q)} / 860 = ${f2(D.QkW)} kW`},
  {id:'q3',kind:'pick',key:'_q3',q:()=>'Domanda di controllo: nello scambiatore i due fluidi…',opts:()=>[['a','scorrono vicini in controcorrente e si scambiano solo calore'],['b','si mescolano e poi si separano'],['c','scorrono nello stesso tubo']],correct:()=>'a',bad:()=>'Non è questa: il glicole non deve mai arrivare all’acqua del serbatoio.',help:()=>'Il fluido solare contiene glicole.'}],
 paper:D=>['S installata = N × Ap.','Q = 400 × S (kcal/h); in kW: Q / 860.','Disegno: piastre con le frecce in controcorrente e le temperature 50 → 40 °C e 35 → 45 °C.'],
 mine:{q:'Descrivi con parole tue a cosa serve lo scambiatore e come ne hai calcolato la potenza.',start:'Lo scambiatore serve a '},
 gives:D=>[['Potenza',`${f0(D.Q)} kcal/h = ${f2(D.QkW)} kW`],['Temperature','solare 50 → 40 °C · serbatoio 35 → 45 °C']],
 figs:[{n:'Scambiatore a piastre',f:D=>figHX(D,true)}]},

// ---------- PUNTI 6 e 7 ----------
{id:'vaso',grp:'6-7 · Vaso e valvola',block:D=>D.Pf<=D.Pi?`La pressione iniziale (${f1(D.Pi)} bar) non è inferiore a quella finale (${f1(D.Pf)} bar): scegli la valvola da 6 bar o controlla l’altezza.`:'',t:'Vaso di espansione e valvola',need:['A','prov','Lone','Vsc'],
 tutor:D=>({msg:'Scaldandosi il liquido si dilata: il <b>vaso di espansione</b> accoglie il volume in più, la <b>valvola di sicurezza</b> scarica se la pressione supera la taratura. Il calcolo si svolge per parti.',
  dove:'Litri nei pannelli: scheda tecnica. Litri nei tubi: Di dalla Tab. 7A e lunghezza totale. Litri nello scambiatore: sua scheda (di solito 24 ÷ 30 l). Altezza: dal vaso al punto più alto dell’impianto.',
  perche:'Vu = volume utile: dilatazione del liquido più il liquido dei pannelli, che a impianto fermo può vaporizzare. Pi = pressione di precarica. Pf = pressione massima prima dell’apertura della valvola.'}),
 form:D=>`<div class="g2">${numf('Hst','Altezza dal vaso al punto più alto (se diversa dalla stima)','m',1,40,0.5,`stima per ${S.piani||2} piani: ${f1(D.HstSug)} m`)}${numf('Vsc','Litri contenuti nello scambiatore','l',0,200,0.5,`dalla scheda dello scambiatore (tipico ${D.VscSug} l)`)}</div>`,
 uses:D=>[['Pannelli',`${D.N} × ${f1(D.P.vol)} l`],['Tubo',`Di ${f1(D.pipeP.di)} mm · ${f1(D.Ltot)} m`],['Altezza',`${f1(D.Hst)} m`]],
 tasks:[
  {id:'v0',kind:'pick',key:'Pvs',q:()=>'Taratura della valvola di sicurezza:',opts:()=>[[5,'5 bar'],[6,'6 bar']],help:()=>'Negli impianti solari si usano 5 o 6 bar.',why:()=>'La valvola apre e scarica oltre la taratura, per proteggere i pannelli.'},
  {id:'v1',kind:'num',unit:'l',q:()=>'a) Litri nei <b>pannelli</b>.',sym:'VP = {N} × {vp}',alt:[['VP = {N} + {vp}','Ogni pannello contiene vp litri: si moltiplica.'],['VP = {vp}','È il contenuto di un solo pannello.']],
   slots:D=>({N:[D.N,0,'numero di pannelli','la fase dei pannelli'],vp:[D.P.vol,1,'litri in un pannello','la scheda tecnica']}),exp:D=>D.VP,tol:0.01,abs:0.05,why:()=>'Contenuto di un pannello per il numero di pannelli.',show:D=>`VP = ${f1(D.VP)} l`},
  {id:'v2',kind:'num',unit:'l',tol:0.05,abs:0.3,q:()=>'b) Litri nei <b>tubi</b>: area del cerchio per la lunghezza, con il diametro in metri.',sym:'Vt = 3,14 × {Di}² / 4 × {Lt} × 1000',alt:[['Vt = 3,14 × {Di} / 4 × {Lt} × 1000','L’area del cerchio usa il diametro al quadrato.'],['Vt = 3,14 × {Di}² × {Lt} × 1000','Manca /4: l’area è π × D² / 4.']],
   slots:D=>({Di:[D.pipeP.di/1000,4,'diametro interno in metri','la Tab. 7A (mm / 1000)'],Lt:[D.Ltot,1,'lunghezza totale','la fase “Il tubo”']}),exp:D=>D.Vt,mid:D=>`Di² = ${fmt((D.pipeP.di/1000)**2,6)}; × 3,14 / 4 = ${fmt(Math.PI*(D.pipeP.di/1000)**2/4,6)} m²; × ${f1(D.Ltot)} = ${fmt(D.Vt/1000,4)} m³; × 1000 = litri.`,traps:D=>[[D.Vt/1000,'Il risultato è in m³: moltiplicare per 1000 per avere litri.']],why:()=>'Il tubo è un cilindro: area interna per lunghezza dà m³, per 1000 litri.',show:D=>`Vt = ${f1(D.Vt)} l`},
  {id:'v3',kind:'num',unit:'l',tol:0.03,abs:0.3,q:()=>'c) <b>Contenuto totale</b> del circuito.',sym:'Vc = {VP} + {Vt} + {Vs}',alt:[['Vc = {VP} + {Vt}','Manca il liquido dello scambiatore.'],['Vc = {VP} × {Vt} × {Vs}','I volumi si sommano.']],
   slots:D=>({VP:[D.VP,1,'litri nei pannelli','il passo a'],Vt:[D.Vt,1,'litri nei tubi','il passo b'],Vs:[D.Vsc,1,'litri nello scambiatore','il campo qui sopra']}),exp:D=>D.Vc,why:()=>'Tutto il liquido del circuito solare.',show:D=>`Vc = ${f1(D.Vc)} l`},
  {id:'v4',kind:'num',unit:'l',tol:0.03,abs:0.2,q:()=>'d) <b>Volume utile</b>: dilatazione del 7%, più il liquido dei pannelli, più il 10% di sicurezza.',sym:'Vu = ({Vc} × 0,07 + {VP}) × 1,1',alt:[['Vu = {Vc} × 0,07 × 1,1','Manca VP: in stagnazione il liquido dei pannelli vaporizza e finisce nel vaso.'],['Vu = ({Vc} + {VP}) × 0,07 × 1,1','VP si somma per intero, non al 7%.']],
   slots:D=>({Vc:[D.Vc,1,'contenuto totale','il passo c'],VP:[D.VP,1,'litri nei pannelli','il passo a']}),exp:D=>D.Vu,mid:D=>`${f1(D.Vc)} × 0,07 = ${f2(D.Vc*0.07)}; + ${f1(D.VP)} = ${f2(D.Vc*0.07+D.VP)}; × 1,1.`,why:()=>'0,07 = dilatazione della miscela; VP perché a impianto fermo il liquido dei pannelli può vaporizzare; 1,1 = margine di sicurezza.',show:D=>`Vu = ${f1(D.Vu)} l`},
  {id:'v5',kind:'num',unit:'bar',abs:0.06,q:()=>'e) <b>Pressione di precarica</b> Pi.',sym:'Pi = {H} / 10,2 + 0,5',alt:[['Pi = {H} × 10,2 + 0,5','10,2 m d’acqua corrispondono a 1 bar: i metri si dividono.'],['Pi = {H} / 10,2','Manca il mezzo bar che garantisce pressione nel punto più alto.']],
   slots:D=>({H:[D.Hst,1,'altezza dal vaso al punto più alto','il campo qui sopra']}),exp:D=>D.Pi,why:()=>'Pressione statica dell’altezza di liquido più 0,5 bar.',show:D=>`Pi = ${f1(D.Hst)} / 10,2 + 0,5 ≈ ${f1(D.Pi)} bar`},
  {id:'v6',kind:'num',unit:'bar',abs:0.01,q:()=>'f) <b>Pressione finale</b> Pf.',sym:'Pf = {Pv} − 0,5',alt:[['Pf = {Pv} + 0,5','Il vaso lavora sotto la taratura, altrimenti la valvola scarica.'],['Pf = {Pv}','Serve mezzo bar di margine prima dell’apertura della valvola.']],
   slots:D=>({Pv:[D.Pvs,0,'taratura della valvola','la scelta della taratura']}),exp:D=>D.Pf,why:()=>'Mezzo bar di margine sotto la taratura.',show:D=>`Pf = ${f1(D.Pvs)} − 0,5 = ${f1(D.Pf)} bar`},
  {id:'v7',kind:'num',unit:'l',tol:0.05,abs:0.4,q:()=>'g) <b>Volume nominale</b> del vaso.',sym:'Vn = {Vu} × ({Pf} + 1) / ({Pf} − {Pi})',alt:[['Vn = {Vu} × ({Pf} − {Pi}) / ({Pf} + 1)','La frazione è invertita: il vaso deve risultare più grande del volume utile.'],['Vn = {Vu} × {Pf} / ({Pf} − {Pi})','Il +1 trasforma la pressione relativa in assoluta.']],
   slots:D=>({Vu:[D.Vu,1,'volume utile','il passo d'],Pf:[D.Pf,1,'pressione finale','il passo f'],Pi:[D.Pi,1,'pressione di precarica','il passo e']}),exp:D=>D.Vn,mid:D=>`(${f1(D.Pf)} + 1) / (${f1(D.Pf)} − ${f1(D.Pi)}) = ${f2((D.Pf+1)/(D.Pf-D.Pi))}; poi × ${f1(D.Vu)}.`,why:()=>'Formula del vaso chiuso con pressioni assolute.',show:D=>`Vn = ${f1(D.Vn)} l`},
  {id:'v8',kind:'list',list:()=>VASI_COMM.slice(0,8),thr:D=>D.Vn,unit:'l',q:D=>`Tocca tra i vasi in commercio il primo <b>uguale o superiore</b> a ${f1(D.Vn)} l.`,why:()=>'I vasi si vendono in taglie fisse: si prende la taglia immediatamente superiore, mai inferiore.',show:D=>`Vaso da ${D.vaso} l`},
  {id:'v9',kind:'pick',key:'_v9',q:()=>'Domanda di controllo: dove scarica la valvola di sicurezza?',opts:()=>[['a','In una tanica di raccolta'],['b','Nello scarico del lavandino'],['c','All’esterno, sul tetto']],correct:()=>'a',bad:()=>'Non è questa: il liquido contiene glicole e non va disperso.',help:()=>'Il liquido contiene antigelo.'}],
 paper:D=>['Tabella: VP, Vt, Vs, Vc, Vu, Pi, Pf, Vn.','VP = N × litri di un pannello; Vt = π × Di² / 4 × Lt × 1000 (Di in metri).','Vc = VP + Vt + Vs; Vu = (Vc × 0,07 + VP) × 1,1.','Pi = H / 10,2 + 0,5; Pf = taratura − 0,5.','Vn = Vu × (Pf + 1) / (Pf − Pi); taglia commerciale immediatamente superiore.'],
 mine:{q:'Descrivi con parole tue perché nel volume utile si aggiunge tutto il liquido dei pannelli e come hai scelto il vaso.',start:'Il vaso di espansione serve a '},
 gives:D=>[['Vaso di espansione',`${D.vaso} l, precarica ${f1(D.Pi)} bar`],['Valvola di sicurezza',`${f0(D.Pvs)} bar, scarico in tanica`]],
 figs:[{n:'Il vaso al lavoro',f:D=>figVaso3(D,120,true)},{n:'Valvola di sicurezza',f:D=>figValve(D,true)}]},

// ---------- PUNTO 8 ----------
{id:'serb',grp:'8 · Serbatoio',t:'Il serbatoio di accumulo',need:['A','prov'],
 tutor:D=>({msg:'Il serbatoio conserva l’acqua scaldata dal sole. Formula: <b>V = (50 ÷ 60) × S</b>, con V in litri e S in m² di pannelli.',
  dove:'Regola del manuale: da 50 a 60 litri per ogni m² di pannello. Le taglie sono quelle dei cataloghi.',
  perche:'Troppo piccolo si surriscalda; troppo grande non arriva in temperatura.'}),
 uses:D=>[['Superficie installata',f2(D.Snet)+' m²']],
 tasks:[
  {id:'s0',kind:'pick',key:'kV',q:()=>'Quanti litri per m² adotti?',opts:()=>[[50,'50 l/m²'],[55,'55 l/m²'],[60,'60 l/m²']],help:()=>'Più litri danno più riserva nelle giornate nuvolose ma richiedono più tempo per scaldarsi.',why:()=>'La regola indica da 50 a 60 litri per m²: la scelta spetta al progettista.'},
  {id:'s1',kind:'num',unit:'litri',tol:0.02,abs:1,q:()=>'Calcola il <b>volume</b> del serbatoio.',sym:'V = {k} × {S}',alt:[['V = {k} × {N}','La regola vale per m² di pannello, non per pannello.'],['V = {k} / {S}','Più superficie significa più calore da accumulare: si moltiplica.']],
   slots:D=>({k:[D.kV,0,'litri per m²','la scelta dei litri per m²'],S:[D.Snet,2,'superficie installata','la fase dei pannelli'],N:[D.N,0,'numero di pannelli','la fase dei pannelli']}),exp:D=>D.Vcalc,why:()=>'Litri per m² moltiplicati per i m² di pannelli.',show:D=>`V = ${D.kV} × ${f2(D.Snet)} = ${f0(D.Vcalc)} l`},
  {id:'s2',kind:'list',list:()=>SERBATOI_COMM.slice(0,9),thr:D=>D.Vcalc,unit:'l',q:D=>`Tocca tra le taglie in commercio il primo serbatoio <b>uguale o superiore</b> a ${f0(D.Vcalc)} l.`,why:()=>'Si prende la taglia di catalogo immediatamente superiore.',show:D=>`Serbatoio da ${D.Vtank} l`},
  {id:'s3',kind:'pick',key:'tank',q:()=>'Che tipo di serbatoio?',opts:()=>[['ss','Semplice serpentino','solo il circuito solare'],['ds','Doppio serpentino','solare + caldaia'],['tit','Tank in tank','riscaldamento + ACS']],help:()=>'Il serpentino è il tubo a spirale in cui passa il liquido dei pannelli.',why:()=>'Il numero di serpentini dipende da quante fonti scaldano l’acqua del serbatoio.'},
  {id:'s4',kind:'pick',key:'_s4',q:()=>'Domanda di controllo: dove si colloca la sonda S2 del serbatoio?',opts:()=>[['a','In basso, vicino al serpentino solare'],['b','In alto, all’uscita dell’acqua calda'],['c','Sul tubo dell’acqua fredda, fuori dal serbatoio']],correct:()=>'a',bad:()=>'Non è questa: la centralina deve conoscere la temperatura dove arriva il calore del sole.',help:()=>'La pompa parte quando il pannello è più caldo dell’acqua vicino al serpentino.'}],
 paper:D=>['V = (50 ÷ 60) × S installata.','Taglia commerciale uguale o superiore.','Disegno: cilindro verticale, serpentino in basso, sonda S2 vicino al serpentino, acqua fredda in basso, calda in alto.'],
 mine:{q:'Descrivi con parole tue come hai dimensionato il serbatoio e quale tipo hai scelto.',start:'Per il serbatoio ho '},
 gives:D=>[['Serbatoio',`${D.Vtank} l`],['Tipo',D.tankName]],
 figs:[{n:'Il serbatoio',f:D=>figTank3(D,true)}]},

// ---------- PUNTI 9, 10, 11 ----------
{id:'schemi',grp:'9-11 · Schemi',t:'Centrale termica e surriscaldamento',
 tutor:D=>({msg:'Ultimi tre punti: schemi della centrale termica, regolazione e surriscaldamento. Studia gli schemi e prova a disegnare la centrale con il disegno guidato.',
  dove:'Il termoregolatore differenziale si tara tra 5 e 8 °C.',
  perche:'Due sonde: una sui pannelli, una nel serbatoio. Se i pannelli sono più caldi del serbatoio di almeno ΔT, la pompa parte; altrimenti resta ferma.'}),
 tasks:[{id:'c1',kind:'pick',key:'dton',q:()=>'Con quale differenza di temperatura ΔT parte la pompa?',opts:()=>[[5,'5 °C'],[6,'6 °C'],[7,'7 °C'],[8,'8 °C']],help:()=>'Valori troppo bassi accendono e spengono la pompa di continuo; troppo alti sprecano energia solare.',why:()=>'Il differenziale si sceglie tra 5 e 8 °C.'},
  {id:'c2',kind:'pick',key:'_c2',q:D=>`Domanda di controllo: il pannello è a 52 °C e il fondo del serbatoio a ${52-D.dton-2} °C. La pompa…`,opts:()=>[['a','parte'],['b','resta ferma']],correct:()=>'a',bad:D=>`Non è questa: la differenza è ${D.dton+2} °C, superiore al ΔT di ${D.dton} °C.`,help:()=>'Calcola la differenza e confrontala con ΔT.'},
  {id:'c3',kind:'pick',key:'_c3',q:()=>'Domanda di controllo: il serbatoio raggiunge la <b>temperatura massima</b> mentre c’è ancora sole. Cosa succede?',opts:()=>[['a','La pompa si ferma e i pannelli vanno in stagnazione: intervengono vaso e valvola'],['b','La pompa aumenta la velocità'],['c','Il serbatoio si svuota automaticamente']],correct:()=>'a',bad:()=>'Non è questa: è il surriscaldamento (punto 11).',help:()=>'Pensa al punto 11 della relazione.'}],
 paper:D=>['Disegnare a matita su foglio a quadretti: prima il serbatoio, poi i tubi, poi i componenti, infine sonde e scritte.','Mandata (calda) in rosso, ritorno (fredda) in blu.','Pompa, vaso e valvola sul ritorno verso i pannelli.','Sonde S1 e S2 collegate alla centralina con linee tratteggiate.'],
 mine:{q:'Descrivi con parole tue come funziona la regolazione dell’impianto e cosa accade in caso di surriscaldamento.',start:'La centralina confronta '},
 gives:D=>[['Regolazione',`ΔT ${D.dton} °C`]],
 figs:[{n:'9 · Centrale solare',f:D=>figCentraleSol(D,{L:true,on:true})},{n:'Disegno guidato',draw:'centrale'},{n:'10 · Impianto combinato',f:D=>figCentraleComb(D,{L:true,T1:55,T2:30})},{n:'11 · Tutto l’impianto',f:D=>figImpianto(D,{L:true})}]},

{id:'relazione',grp:'Fine',t:'La relazione Word',report:true,
 tutor:D=>({msg:'Controlla l’elenco delle fasi e scarica la relazione in 11 punti, con i dati, i calcoli, le spiegazioni personali e i disegni del progetto.'})}
];
const GROUPS=[...new Set(STEPS.map(s=>s.grp))];
const NEED_NAMES={consegna:'la consegna o la presentazione del progetto',piani:'I piani',Hst:'L’altezza dell’impianto',Hsc:'La perdita dello scambiatore',nome:'il nome',cognome:'il cognome',A:'la superficie abitata',prov:'la provincia',tilt:'l’inclinazione della falda',Lone:'la distanza tra pannelli e centrale termica',Vsc:'i litri dello scambiatore'};
const NEED_STEP={consegna:'consegna',nome:'copertina',cognome:'copertina',A:'casa',prov:'casa',tilt:'tetto',Lone:'tubi',Vsc:'vaso'};

// ===================== VERIFICHE RAPIDE: all'inizio di ogni fase =====================
const LAMPO={
 casa:[['Perché serve sapere in quale zona d’Italia si trova l’edificio?',['Per sapere quanto sole c’è e quindi quanti pannelli servono','Per scegliere il colore dei pannelli','Per sapere quanti piani ha l’edificio'],'La zona cambia il coefficiente della tabella: più sole, meno pannelli.'],
  ['Da dove si prendono superficie abitata e provincia?',['Dalla consegna dell’esercizio','Dalla scheda tecnica del pannello','Dalla Tab. 7A'],'Sono i dati di partenza scritti nella consegna.']],
 tetto:[['Qual è l’esposizione più favorevole per i pannelli in Italia?',['Sud','Nord','È indifferente'],'Nel nostro emisfero il sole a mezzogiorno è a Sud.']],
 pannello:[['Quale di questi dati NON si legge sulla scheda tecnica del pannello?',['La superficie abitata','La superficie del pannello','I litri di liquido contenuti'],'La superficie abitata è scritta nella consegna, non sulla scheda del pannello.']],
 numero:[['Quale grandezza si determina in questa fase?',['Il numero di pannelli','I litri d’acqua necessari','Il diametro dei tubi'],'Prima la superficie di pannelli necessaria, poi il numero di pannelli.'],
  ['Quale tabella serve?',['La tabella dei coefficienti per impianti combinati','La Tab. 7A dei tubi','La tabella del glicole'],'Il coefficiente indica i m² di pannello ogni 10 m² abitati.']],
 tubi:[['Per scegliere il tubo nella Tab. 7A quale valore si cerca?',['La portata G','Il numero di pannelli','La temperatura di progetto'],'Nelle celle della Tab. 7A ci sono le portate.'],
  ['Su quale riga della Tab. 7A si lavora?',['r = 12 mm c.a. per metro','La prima riga in alto','La riga del diametro'],'Si impone una perdita di 12 mm c.a. per metro.']],
 isola:[['Quali due dati servono per lo spessore dell’isolante?',['λ dell’isolante e diametro esterno del tubo','Portata e numero di pannelli','Temperatura e glicole'],'Nella tabella della Legge 10 le righe sono λ e le colonne i diametri.']],
 gelo:[['Cosa si decide in questa fase?',['Tipo e quantità di glicole','Il numero di pannelli','Il volume del serbatoio'],'Il glicole abbassa la temperatura di congelamento del liquido.']],
 pompa:[['La prevalenza della pompa è…',['la somma delle perdite di carico del circuito','la portata dei pannelli','la potenza dello scambiatore'],'La pompa deve vincere tubi, pannelli e scambiatore.']],
 scamb:[['Lo scambiatore si dimensiona in base a…',['la superficie dei pannelli installati','la lunghezza del tubo','il volume del vaso'],'Ogni m² di pannello fornisce circa 400 kcal/h.']],
 vaso:[['A cosa serve il vaso di espansione?',['Ad accogliere l’aumento di volume del liquido riscaldato','A conservare l’acqua calda','A filtrare l’acqua'],'Senza vaso la pressione salirebbe fino all’apertura della valvola.'],
  ['Quale volume si calcola per primo?',['Il contenuto del circuito','Il volume del serbatoio','La portata della pompa'],'Si parte dal contenuto: pannelli, tubi, scambiatore.']],
 serb:[['Il serbatoio si dimensiona con…',['litri per m² di pannello','litri per pannello','litri per persona'],'La regola è 50 ÷ 60 litri per m² di pannello.']],
 schemi:[['Chi comanda l’accensione della pompa solare?',['La centralina differenziale','Il termostato ambiente','La valvola di sicurezza'],'Confronta la temperatura del pannello con quella del serbatoio.']]};
for(const st of STEPS){const L=LAMPO[st.id];if(!L)continue;const pre=L.map(([q,o,why],i)=>({id:`L_${st.id}_${i}`,kind:'pick',lampo:true,key:`_L${st.id}${i}`,q:()=>`Verifica rapida: ${q[0].toLowerCase()+q.slice(1)}`,opts:()=>o.map((t,j)=>['abc'[j],t]),correct:()=>'a',bad:()=>'Non è questa. '+why,ok:()=>why}));st.tasks=[...pre,...(st.tasks||[])]}

// ===================== SCHEDA DELLA FASE =====================
const METODO=['Leggere la richiesta della fase e individuare la grandezza da determinare.','Elencare i dati disponibili, ciascuno con la sua unità di misura.','Individuare i dati mancanti e dove si trovano: consegna dell’esercizio, scheda tecnica, tabella o fase precedente.','Scegliere la formula o la tabella e motivare la scelta.','Eseguire il calcolo e controllare unità di misura e ordine di grandezza del risultato.','Annotare il risultato e la fase in cui verrà utilizzato.'];
const SCHEDA={
 copertina:{ob:'Impostare la relazione e conoscere il percorso di lavoro.',dati:[['Nome e cognome','copertina'],['Classe e docente','già inseriti, modificabili']],proc:()=>['Inserire nome e cognome.','Scorrere le fasi nel menu: ogni fase usa i risultati delle precedenti e corrisponde a un punto della relazione.'],ris:'Copertina della relazione.',poi:'Tutta la relazione.'},
 casa:{ob:'Raccogliere i dati dell’edificio e della località.',dati:[['Consegna (testo dell’esercizio)','foglio del docente'],['Superficie abitata A (m²)','consegna dell’esercizio'],['Tipo di edificio e piani','consegna dell’esercizio'],['Provincia','consegna dell’esercizio']],proc:()=>['Trascrivere la consegna, se c’è.','Inserire superficie, tipo di edificio e piani.','Scegliere la provincia: l’app ricava la zona climatica (Italia Nord, Centro, Sud).'],ris:'Zona climatica.',poi:'Zona: numero di pannelli e antigelo. Piani: stima della lunghezza dei tubi e dell’altezza dell’impianto.'},
 tetto:{ob:'Definire esposizione e inclinazione dei pannelli.',dati:[['Esposizione della falda','consegna dell’esercizio'],['Inclinazione (°)','consegna dell’esercizio']],proc:D=>['Indicare l’esposizione della falda.',`Inserire l’inclinazione; per un impianto combinato è adatto un valore vicino a latitudine + 10° (circa ${D.ideal}°).`],ris:'Esposizione e inclinazione.',poi:'Disegni dell’impianto e resa dei pannelli.'},
 pannello:{ob:'Leggere i dati del pannello sulla scheda tecnica.',dati:[['Superficie Ap (m²)','scheda tecnica'],['Contenuto di liquido (l)','scheda tecnica'],['Perdita di carico alla portata di prova','scheda tecnica'],['Dimensioni (mm)','scheda tecnica']],proc:()=>['Scegliere il modello.','Per un pannello diverso, copiare i dati dalla sua scheda tecnica.'],ris:'Dati del pannello.',poi:'Ap: pannelli e portata. Contenuto: vaso. Perdita: pompa.'},
 numero:{ob:'Determinare la superficie di captazione S e il numero di pannelli N.',dati:[['Superficie abitata A (m²)','consegna dell’esercizio'],['Coefficiente c','tabella dei coefficienti'],['Superficie di un pannello Ap (m²)','scheda tecnica']],ris:'S in m² e N pannelli.',poi:'Portata, scambiatore, vaso, serbatoio.'},
 tubi:{ob:'Determinare la portata e scegliere materiale e diametro del tubo.',dati:[['Ap (m²) e N','fasi precedenti'],['Portata specifica 40 l/h per m²','manuale'],['r = 12 mm c.a./m','valore di progetto'],['Distanza pannelli–centrale L (m)','consegna dell’esercizio, oppure stima']],ris:'G (l/h), De e Di (mm), Lt (m).',poi:'Isolamento, pompa, vaso.'},
 isola:{ob:'Determinare spessore e superficie dell’isolante.',dati:[['λ dell’isolante (W/mK)','scheda dell’isolante'],['De (mm)','Tab. 7A'],['Lt (m)','fase “Il tubo”']],ris:'Spessore s (mm), superficie per metro e totale (m²).',poi:'Punto 2 della relazione e disegno della linea.'},
 gelo:{ob:'Scegliere tipo e concentrazione del glicole.',dati:[['Zona climatica','fase “L’edificio e la località”'],['Temperatura di protezione: Sud −8 °C, Centro −15 °C, Nord −20 °C','manuale'],['Tabella del glicole','manuale o scheda del fluido']],ris:'Concentrazione %, protezione °C, fattore delle perdite.',poi:'Prevalenza della pompa.'},
 pompa:{ob:'Determinare portata e prevalenza della pompa.',dati:[['G (l/h)','fase “Il tubo”'],['Perdita del pannello alla portata di prova','scheda tecnica'],['r e Lt','Tab. 7A e fase “Il tubo”'],['Fattore del glicole','fase “Il fluido vettore”'],['Perdita dello scambiatore','sua scheda (500 mm c.a. se manca)']],ris:'Portata (m³/h) e prevalenza (m c.a.).',poi:'Scelta della pompa sul catalogo.'},
 scamb:{ob:'Determinare la potenza dello scambiatore.',dati:[['S installata (m²)','N × Ap'],['400 kcal/h per m²','manuale'],['1 kW = 860 kcal/h','']],ris:'Q in kcal/h e kW.',poi:'Punto 5 della relazione.'},
 vaso:{ob:'Dimensionare vaso di espansione e valvola di sicurezza.',dati:[['Litri nei pannelli','scheda tecnica × N'],['Di (mm) e Lt (m)','Tab. 7A'],['Litri nello scambiatore','sua scheda'],['Altezza H (m)','consegna dell’esercizio, oppure stima'],['Taratura della valvola','5 o 6 bar']],ris:'Vn commerciale (l), Pi (bar), taratura della valvola.',poi:'Punti 6 e 7 della relazione.'},
 serb:{ob:'Dimensionare il serbatoio di accumulo.',dati:[['S installata (m²)','fase dei pannelli'],['50 ÷ 60 l per m²','manuale'],['Taglie commerciali','catalogo']],ris:'Volume commerciale (l) e tipo.',poi:'Punto 8 e schemi.'},
 schemi:{ob:'Descrivere centrale termica, regolazione e surriscaldamento.',dati:[['Componenti dimensionati','fasi precedenti'],['ΔT di accensione','5 ÷ 8 °C']],ris:'Schemi e logica di regolazione.',poi:'Punti 9, 10 e 11.'},
 relazione:{ob:'Generare e controllare la relazione finale.',dati:[['Risultati di tutte le fasi','riepilogo del progetto']],proc:()=>['Verificare che ogni numero abbia formula, fonte e unità di misura.','Scaricare la relazione Word.','Scaricare la scheda di allenamento e ripetere i calcoli a mano.'],ris:'Relazione in 11 punti.',poi:''}};
for(const st of STEPS)if(SCHEDA[st.id])st.scheda=SCHEDA[st.id];

// ===================== ALTRE POSSIBILITÀ: le alternative al metodo usato in classe =====================
const ALT={
 numero:['Il coefficiente si può scegliere in tutto l’intervallo della tabella: il valore più basso limita il surriscaldamento estivo, il più alto aumenta il contributo invernale.','Metodo più preciso: si parte dal fabbisogno di acqua calda (circa 50 litri al giorno per persona) e dal calore per il riscaldamento, poi si usano i dati di irraggiamento della località. Richiede più dati; in classe si usa la tabella dei coefficienti.'],
 tubi:['La perdita imposta può stare tra 10 e 15 mm c.a. per metro: con un valore più alto il tubo risulta più piccolo ma la pompa più potente.','Materiali: oltre all’acciaio non zincato si usano il rame e i tubi flessibili in acciaio inox già isolati. La Tab. 7A vale per l’acciaio: per il rame si usa la tabella dei tubi in rame.'],
 isola:['Vicino ai pannelli le temperature superano i 100 °C: lì si usano isolanti per alte temperature (per esempio gomma EPDM o lana minerale), protetti all’esterno da un lamierino o da una guaina resistente ai raggi UV.','Se il λ dell’isolante non compare in tabella si prende sempre la riga immediatamente superiore.'],
 gelo:['Glicole propilenico al posto dell’etilico: stessa funzione, non tossico, costo maggiore.','Metodo alternativo per la temperatura di protezione: partire dalla temperatura esterna di progetto del comune (norma UNI 5364) e proteggere il circuito circa 10 °C più sotto.'],
 pompa:['Pannelli collegati in parallelo invece che in serie: ogni pannello riceve solo la sua portata e la perdita del campo è quella di un pannello solo; servono però collettori di distribuzione e un bilanciamento.','Se la consegna non indica la perdita dello scambiatore si assumono 500 mm c.a.; se la indica, si usa quel valore.'],
 scamb:['Al posto dello scambiatore a piastre esterno si può usare un serpentino dentro il serbatoio: è più semplice ma scambia meno potenza a parità di ingombro.'],
 vaso:['Valvola di sicurezza tarata a 6 bar invece di 5: aumenta Pf e il vaso risulta più piccolo, ma tutti i componenti devono reggere la pressione più alta.','Se non si conosce l’altezza dell’impianto la si stima: circa 3 m per piano più 2 m per la falda.'],
 serb:['Si possono usare da 50 a 60 litri per m²: più litri danno più riserva nelle giornate nuvolose, meno litri fanno arrivare prima l’acqua in temperatura.','Tipi di serbatoio: semplice serpentino (solo solare), doppio serpentino (solare e caldaia), tank in tank (riscaldamento e acqua calda insieme).'],
 schemi:['Il ΔT di accensione si sceglie tra 5 e 8 °C.','Contro il surriscaldamento esistono anche gli impianti a svuotamento (drain-back): quando il serbatoio è caldo il liquido scende dai pannelli in un recipiente e i pannelli restano vuoti.']};
for(const st of STEPS)if(ALT[st.id])st.alt=ALT[st.id];

// ===================== SPIEGAZIONE PERSONALE GUIDATA: domande a cui il testo deve rispondere =====================
const nb=(t,v,dec=0)=>{const a=[fmt(v,dec),String(+(+v).toFixed(dec)),String(+(+v).toFixed(dec)).replace('.',',')];if(dec>0)a.push(fmt(v,dec).replace(/0+$/,'').replace(/,$/,''));return a.some(x=>x&&t.includes(x))};
const has=(t,...w)=>w.some(x=>new RegExp(x,'i').test(t));
const MINEQ={
 numero:[['Quale tabella hai usato?',t=>has(t,'tabell','coefficient')],['Quale coefficiente hai scelto?',(t,D)=>nb(t,D.coef,2)],['Quanta superficie di pannelli serve?',(t,D)=>nb(t,D.Sreq,2)||nb(t,D.Sreq,1)],['Quanti pannelli e perché si arrotonda per eccesso?',(t,D)=>nb(t,D.N)&&has(t,'ecces','in su','arrotond')]],
 tubi:[['Quale materiale e perché?',t=>has(t,'acciaio')&&has(t,'zinc','60')],['Quale portata hai calcolato?',(t,D)=>nb(t,D.G)],['Quale tabella e quale riga hai usato?',t=>has(t,'7A','7 A')&&has(t,'12')],['Quale tubo hai scelto?',(t,D)=>nb(t,D.pipeP.de,1)||nb(t,D.pipeP.de)]],
 isola:[['Quale isolante e quale λ?',(t,D)=>has(t,'λ','lambda','condutt')||nb(t,D.lam,3)],['Quale tabella hai usato per lo spessore?',t=>has(t,'legge 10','legge10','dpr')],['Quale spessore?',(t,D)=>nb(t,D.insComm)],['A cosa serve la Tab. 9?',t=>has(t,'tab. ?9','tabella 9')&&has(t,'superficie')]],
 gelo:[['Perché serve l’antigelo?',t=>has(t,'gel','congel')],['Fino a quale temperatura proteggi il circuito?',(t,D)=>nb(t,Math.abs(D.Tprot))],['Quale concentrazione hai scelto?',(t,D)=>nb(t,D.gpct)],['Cosa cambia per la pompa?',t=>has(t,'fattor','perdit','pompa')]],
 pompa:[['Quali due grandezze servono per la pompa?',t=>has(t,'portat')&&has(t,'prevalen')],['Quali perdite hai sommato?',t=>has(t,'pannell','stringa')&&has(t,'tub')],['Perché moltiplichi per il fattore del glicole?',t=>has(t,'glicol')],['Quale prevalenza hai ottenuto?',(t,D)=>nb(t,D.Htot/1000,2)||nb(t,D.Htot)]],
 scamb:[['A cosa serve lo scambiatore?',t=>has(t,'calor')],['Quale potenza specifica hai usato?',t=>has(t,'400')],['Quale potenza hai trovato in kW?',(t,D)=>nb(t,D.QkW,2)||nb(t,D.QkW,1)]],
 vaso:[['Perché serve il vaso?',t=>has(t,'dilat','espan','volume')],['Perché si aggiunge il liquido dei pannelli?',t=>has(t,'vapor','bolle','stagnaz')],['Quale vaso hai scelto?',(t,D)=>nb(t,D.vaso)],['Dove scarica la valvola?',t=>has(t,'tanic')]],
 serb:[['Quale regola hai usato?',t=>has(t,'50','55','60')&&has(t,'litri|l/m|m²|m2|metro')],['Quale volume hai calcolato?',(t,D)=>nb(t,D.Vcalc)],['Quale serbatoio hai scelto e di che tipo?',(t,D)=>nb(t,D.Vtank)&&has(t,'serpentin','tank')]],
 schemi:[['Cosa confronta la centralina?',t=>has(t,'sond','temperatur')],['Con quale ΔT parte la pompa?',(t,D)=>nb(t,D.dton)],['Cosa succede in caso di surriscaldamento?',t=>has(t,'surriscald','stagnaz')],['Quali componenti proteggono l’impianto?',t=>has(t,'valvol')&&has(t,'vaso')]]};
for(const st of STEPS)if(MINEQ[st.id]&&st.mine)st.mine.ask=MINEQ[st.id];

// ===================== PROVA CON NUMERI NUOVI: la stessa formula con dati diversi, senza aiuti =====================
const PROVA={numero:'n3',tubi:'g1',isola:'i6',pompa:'h2',scamb:'q1',vaso:'v4',serb:'s1'};
function evalSym(sym,vals){let e=sym.slice(sym.indexOf('=')+1).replace(/\{(\w+)\}/g,(m,k)=>'('+vals[k]+')').replace(/×/g,'*').replace(/−/g,'-').replace(/²/g,'**2').replace(/(\d),(\d)/g,'$1.$2');return Function('return '+e)()}
for(const st of STEPS){const id=PROVA[st.id];if(!id)continue;const base=st.tasks.find(t=>t.id===id);if(!base)continue;
  st.extra=({id:'P_'+st.id,kind:'prova',base,unit:base.unit,
   data:D=>{const sl=base.slots(D),R=rngFrom(hashStr(seedStr()+'#prova'+st.id)),keys=slotKeys(base),vals={},out=[];
     for(const k of keys){const [v,dec]=sl[k];let n=v*(0.65+0.7*R());n=dec===0?Math.max(1,Math.round(n)):+n.toFixed(dec);if(n===v)n=+(dec===0?v+1:v*1.1).toFixed(dec);vals[k]=n;out.push([k,sl[k][2],n,dec])}
     return {vals,out,exp:evalSym(symOf(base),vals)}},
   q:()=>'Stessa formula, numeri di un altro impianto. Scrivi la formula sul quaderno, poi il risultato.'})}

// ===================== NUMERI GIÀ TROVATI E TRUCCHI PER RICORDARE LE FORMULE =====================
const NUMS=[
 ['casa',null,'Superficie abitata A',D=>D.A,0,'m²'],
 ['pannello',null,'Superficie di un pannello Ap',D=>D.Aref,2,'m²'],['pannello',null,'Litri in un pannello',D=>D.P.vol,1,'l'],['pannello',null,'Perdita di prova del pannello',D=>D.P.Hp,0,'mm c.a.'],['pannello',null,'Portata di prova',D=>D.P.Gp,0,'l/h'],
 ['numero','n2','Coefficiente c',D=>D.coef,2,''],['numero','n3','Superficie necessaria S',D=>D.Sreq,2,'m²'],['numero','n4','Numero di pannelli N',D=>D.N,0,''],['numero','n4','Superficie installata',D=>D.Snet,2,'m²'],
 ['tubi','g1','Portata di un pannello Gp',D=>D.Gp,1,'l/h'],['tubi','g2','Portata totale G',D=>D.G,0,'l/h'],['tubi','u2','Perdita per metro r',D=>D.r,0,'mm c.a./m'],['tubi','u4','Diametro esterno De',D=>D.pipeP.de,1,'mm'],['tubi','u4','Diametro interno Di',D=>D.pipeP.di,1,'mm'],['tubi','u4','Di in metri',D=>D.pipeP.di/1000,4,'m'],['tubi',null,'Distanza di andata L',D=>D.Lone,1,'m'],['tubi','u5','Lunghezza totale Lt',D=>D.Ltot,1,'m'],
 ['isola','i1','λ dell’isolante',D=>D.lam,3,'W/mK'],['isola','i3','Spessore minimo',D=>D.insTab,0,'mm'],['isola','i5','Superficie per metro Se',D=>D.Sext,3,'m²/m'],
 ['gelo','a3','Concentrazione glicole',D=>D.gpct,0,'%'],['gelo','a4','Fattore del glicole',D=>D.fg,2,''],
 ['pompa',null,'Perdita dello scambiatore',D=>D.Hsc,0,'mm c.a.'],['pompa','h2','Perdita di un pannello',D=>D.Hp1,0,'mm c.a.'],['pompa','h3','Perdita della stringa',D=>D.Hfield,0,'mm c.a.'],['pompa','h4','Perdita nei tubi',D=>D.Hcont,0,'mm c.a.'],['pompa','h5','Prevalenza',D=>D.Htot,0,'mm c.a.'],
 ['scamb','q1','Potenza Q',D=>D.Q,0,'kcal/h'],['scamb','q2','Potenza in kW',D=>D.QkW,2,'kW'],
 ['vaso',null,'Altezza dell’impianto',D=>D.Hst,1,'m'],['vaso',null,'Litri nello scambiatore',D=>D.Vsc,1,'l'],['vaso','v0','Taratura della valvola',D=>D.Pvs,0,'bar'],['vaso','v1','Litri nei pannelli VP',D=>D.VP,1,'l'],['vaso','v2','Litri nei tubi Vt',D=>D.Vt,1,'l'],['vaso','v3','Contenuto totale Vc',D=>D.Vc,1,'l'],['vaso','v4','Volume utile Vu',D=>D.Vu,1,'l'],['vaso','v5','Precarica Pi',D=>D.Pi,1,'bar'],['vaso','v6','Pressione finale Pf',D=>D.Pf,1,'bar'],
 ['serb','s0','Litri per m²',D=>D.kV,0,'l/m²']];
const MEMO={n3:'c vale per ogni 10 m²: si divide la casa in “blocchi” da 10 m² (A / 10) e si moltiplica per c.',n4:'quante volte un pannello sta nella superficie: si divide, poi si arrotonda sempre per eccesso.',
 g1:'40 litri all’ora per ogni m² di pannello.',g2:'ogni pannello vuole la sua acqua: si moltiplica per il numero di pannelli.',u5:'andata più ritorno: il doppio della distanza.',i6:'valore per 1 metro moltiplicato per i metri di tubo.',
 h2:'perdita di prova × (portata vera / portata di prova)²: il rapporto va al quadrato.',h3:'in serie le perdite si sommano: si moltiplica per N.',h4:'perdita per metro × metri di tubo.',h5:'(pannelli + tubi) × fattore del glicole, poi si aggiunge lo scambiatore.',h6:'da millimetri a metri si divide per 1000.',
 q1:'400 kcal/h per ogni m² di pannello installato.',q2:'1 kW = 860 kcal/h: si divide per 860.',v1:'litri di un pannello × numero di pannelli.',v2:'area del cerchio (3,14 × Di² / 4) × lunghezza; × 1000 per avere i litri.',v3:'si sommano pannelli, tubi e scambiatore.',
 v4:'il 7% del totale più tutto il liquido dei pannelli, poi il 10% in più.',v5:'10,2 metri d’acqua fanno 1 bar; poi si aggiunge mezzo bar.',v6:'mezzo bar sotto la taratura della valvola.',v7:'Vu × (Pf + 1) / (Pf − Pi): sopra la pressione assoluta, sotto la differenza di pressione.',s1:'da 50 a 60 litri per ogni m² di pannello.',a2:''};
for(const st of STEPS)for(const t of (st.tasks||[]))if(MEMO[t.id])t.memo=MEMO[t.id];

// ===================== AIUTO A SCRIVERE LA SPIEGAZIONE: frasi da completare =====================
const AVVIO={
 numero:['Per trovare la superficie di pannelli ho usato la tabella ___ per l’Italia ___.','Ho scelto il coefficiente ___ perché ___.','La superficie necessaria è S = ___ × ___ / 10 = ___ m².','Dividendo per la superficie di un pannello ottengo ___; arrotondo per eccesso a ___ pannelli perché ___.'],
 tubi:['Il tubo è in acciaio non zincato perché ___.','La portata è G = ___ × ___ = ___ l/h.','Nella Tab. ___, sulla riga r = ___ mm c.a./m, ho cercato il primo tubo che porta almeno ___ l/h.','Il tubo scelto ha De = ___ mm e Di = ___ mm.'],
 isola:['Ho scelto come isolante ___, con λ = ___ W/mK.','Nella tabella della Legge 10 ho usato la riga λ = ___ e la colonna ___ mm.','Lo spessore dell’isolante è ___ mm.','La Tab. 9 serve a ___: per un metro di tubo isolato la superficie esterna è ___ m².'],
 gelo:['Serve l’antigelo perché d’inverno ___.','Per l’Italia ___ il circuito va protetto fino a ___ °C.','Ho scelto il glicole ___ al ___%.','Il fattore di maggiorazione delle perdite è ___ e lo userò per ___.'],
 pompa:['Per scegliere la pompa servono la portata e la prevalenza.','Ho calcolato la perdita dei pannelli della stringa (___ mm c.a.) e quella dei tubi (___ mm c.a.).','Le ho moltiplicate per il fattore del glicole (___) perché ___.','Aggiungendo lo scambiatore la prevalenza è ___ m c.a.; sceglierei una pompa da ___ m³/h con almeno ___ m c.a.'],
 scamb:['Lo scambiatore serve a passare il calore ___.','Ho usato una potenza specifica di 400 kcal/h per ogni m² di pannello.','La potenza è Q = 400 × ___ = ___ kcal/h, cioè ___ kW.'],
 vaso:['Il vaso di espansione serve perché il liquido scaldandosi ___.','Al volume utile si aggiunge tutto il liquido dei pannelli perché, quando la pompa è ferma al sole, ___.','Il vaso calcolato è ___ l e ho scelto il vaso commerciale da ___ l.','La valvola di sicurezza è tarata a ___ bar e scarica in una tanica perché ___.'],
 serb:['Ho usato la regola di ___ litri per ogni m² di pannello.','Il volume calcolato è V = ___ × ___ = ___ l.','Ho scelto un serbatoio da ___ l a ___ serpentino perché ___.'],
 schemi:['La centralina confronta le temperature misurate dalle sonde ___.','La pompa parte quando la differenza supera ΔT = ___ °C.','In caso di surriscaldamento ___.','L’impianto è protetto da ___ e da ___.']};
for(const st of STEPS)if(AVVIO[st.id]&&st.mine)st.mine.avvio=AVVIO[st.id];

// ===================== CONSEGNA O PRESENTAZIONE DEL PROGETTO =====================
const PRES_ASK=[['Che edificio è e quanto è grande?',(t,D)=>/villett|palazzin|casa|edifici|abitazion/i.test(t)&&(D.A?nb(t,D.A):/\d/.test(t))],['Dove si trova (provincia)?',(t,D)=>S.prov?t.toLowerCase().includes(String(S.prov).toLowerCase()):/provincia|comune|città|\b(a|in|di) [A-ZÀ-Ú][a-zà-ú]{3,}/.test(t)],['Che impianto si deve progettare?',t=>/pannell|solar|collettor/i.test(t)],['Per quali servizi (acqua calda sanitaria e riscaldamento)?',t=>/acqua calda|sanitari|idrosanitar|ACS/i.test(t)&&/riscald/i.test(t)],['Cosa si deve fare (dimensionare l’impianto)?',t=>/dimension|progett|calcol/i.test(t)]];
const PRES_AVVIO=['Il progetto riguarda una ___ di ___ m² nella provincia di ___.','Si deve realizzare un impianto a pannelli solari per un servizio combinato: acqua calda sanitaria e riscaldamento a ___.','Occorre dimensionare l’impianto e disporre i pannelli sul tetto, che è a falda inclinata di ___° ed esposto a ___.'];
function consErr(){const m=S.consMode,t=String(S.consegna||'').trim();if(!m)return 'Indica se hai la consegna del docente oppure se scrivi tu la presentazione.';if(!t)return m==='ho'?'Trascrivi la consegna: aprirà la relazione.':'Scrivi la presentazione: aprirà la relazione.';return ''}
function consTip(){const m=S.consMode,t=String(S.consegna||'').trim(),w=words(t);
  if(!m)return 'Indica se hai la consegna del docente oppure se scrivi tu la presentazione.';
  if(/_{3}/.test(t))return 'Ci sono ancora spazi ___ da completare.';
  if(m==='ho')return w.length<12?'Controlla di aver copiato tutta la consegna, con tutti i dati.':'';
  if(w.length<20)return `Prova ad arrivare almeno a 20 parole (ora ${w.length}).`;
  const miss=PRES_ASK.filter(([q,f])=>!safe(()=>f(t,D),false));return miss.length?'Potresti aggiungere: '+miss[0][0]:''}
function consMsg(){const e=consErr();if(e)return '⚠ '+e;const c=consTip();return c?'Consiglio: '+c+' Puoi comunque andare avanti.':'✔ Va bene: aprirà la relazione.'}
function consHTML(D){const m=S.consMode,t=String(S.consegna||''),e=consErr();
  let h=`<div class="ctrl cons"><label>La consegna dell’esercizio</label><div class="opts"><button class="opt ${m==='ho'?'sel':''}" data-set="consMode" data-val="ho">Ho la consegna<small>la trascrivo</small></button><button class="opt ${m==='no'?'sel':''}" data-set="consMode" data-val="no">Non ho la consegna<small>scrivo la presentazione</small></button></div>`;
  if(m==='ho')h+=`<p class="hint">Copia il testo dell’esercizio così com’è, con tutti i dati: superficie, località, tetto, eventuali lunghezze. Aprirà la relazione.</p>`;
  if(m==='no')h+=`<p class="hint">Scrivi tre o quattro frasi che presentano il progetto. Rispondi a tutte le domande: ognuna diventa verde quando nel testo c’è la risposta.</p><ul class="ask" id="cask">${PRES_ASK.map(([q,f])=>`<li class="${safe(()=>f(t,D),false)?'ok':''}">${ic('check')} ${q}</li>`).join('')}</ul>
    <details class="avvio"><summary>${ic('pencil')} Aiutami a scrivere</summary><ol>${PRES_AVVIO.map(x=>`<li>${xesc(x)}</li>`).join('')}</ol><button class="btn sm" data-pavvio="1">Inserisci le frasi da completare</button></details>`;
  if(m)h+=`<textarea data-k="consegna" data-t="long" rows="4" maxlength="2000" placeholder="${m==='ho'?'Trascrivi qui la consegna':'Il progetto riguarda…'}">${xesc(t)}</textarea><div class="wc"><span id="cerr" class="${e?'':'okt'}">${consMsg()}</span></div>`;
  return h+'</div>'}
