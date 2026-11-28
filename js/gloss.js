// ===================== GLOSSARIO: tocca una parola sottolineata per sapere cosa significa =====================
const GLOSS={
 'falda':'Una delle parti inclinate del tetto. I pannelli si appoggiano sulla falda.',
 'esposizione':'Il punto cardinale verso cui è rivolta la falda (Sud, Est, Ovest…). In Italia la migliore è Sud.',
 'inclinazione':'L’angolo, in gradi, tra la falda e il piano orizzontale.',
 'consegna':'Il testo dell’esercizio dato dal docente, con i dati di partenza del progetto.',
 'zona climatica':'Fascia d’Italia (Nord, Centro, Sud) usata dalla tabella dei coefficienti: indica quanto sole c’è.',
 'superficie abitata':'L’area dei pavimenti della casa, in metri quadrati (m²).',
 'coefficiente':'Numero della tabella che indica quanti m² di pannello servono ogni 10 m² di casa.',
 'portata':'Quantità di liquido che passa in un tubo in un’ora, in litri all’ora (l/h).',
 'prevalenza':'La “spinta” che la pompa deve dare per vincere tutte le perdite del circuito; si misura in metri di colonna d’acqua (m c.a.).',
 'perdita di carico':'La pressione che il liquido perde scorrendo in tubi, curve e componenti, per l’attrito.',
 'mm c.a.':'Millimetri di colonna d’acqua: unità di misura della pressione. 1000 mm c.a. = 1 m c.a. ≈ 0,1 bar.',
 'fluido vettore':'Il liquido (acqua e antigelo) che trasporta il calore dai pannelli al serbatoio.',
 'glicole':'Antigelo che si mescola con l’acqua per non farla gelare d’inverno.',
 'scambiatore':'Apparecchio che passa il calore da un liquido a un altro senza mescolarli.',
 'serpentino':'Tubo a spirale dentro il serbatoio: il liquido caldo dei pannelli lo attraversa e scalda l’acqua intorno.',
 'vaso di espansione':'Recipiente chiuso che accoglie il liquido in più quando si scalda e si dilata.',
 'valvola di sicurezza':'Valvola che si apre e scarica se la pressione supera il valore di taratura.',
 'taratura':'Il valore di pressione al quale la valvola di sicurezza si apre.',
 'stagnazione':'Situazione in cui la pompa è ferma e i pannelli al sole si scaldano moltissimo, fino a far bollire il liquido.',
 'surriscaldamento':'Quando i pannelli raccolgono più calore di quanto serve e temperature e pressioni salgono troppo.',
 'centralina':'Apparecchio elettronico che confronta le temperature delle sonde e accende o spegne la pompa.',
 'sonda':'Sensore che misura la temperatura.',
 'isolante':'Materiale che riveste il tubo e riduce le perdite di calore.',
 'λ':'Lambda: conducibilità termica dell’isolante, in W/mK. Più è piccola, meglio isola.',
 'Tab. 7A':'Tabella dei tubi in acciaio: per ogni perdita r e ogni diametro indica la portata in l/h.',
 'Tab. 9':'Tabella che dà la superficie esterna di 1 metro di tubo già isolato, in m².',
 'Legge 10':'Legge 10/1991 (con il DPR 412/93): stabilisce gli spessori minimi dell’isolante dei tubi.',
 'stringa':'Gruppo di pannelli collegati uno dopo l’altro (in serie).',
 'ACS':'Acqua calda sanitaria: l’acqua calda usata in casa per lavarsi e cucinare.'};
const _GK=Object.keys(GLOSS).sort((a,b)=>b.length-a.length);
const _GRX=new RegExp('(^|[^\\wÀ-ÿ])('+_GK.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?=$|[^\\wÀ-ÿ])','i');
function glossify(root){if(!root)return;const seen=new Set();
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest('svg,button,input,textarea,select,label,.gl,.tt,.board,.slotf,.fopt,.opt,.chipv,summary,h2,h4,.pill,.legend,.shead,.k,.tn,.uses'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  for(const n of nodes){const m=n.nodeValue.match(_GRX);if(!m)continue;const key=_GK.find(k=>k.toLowerCase()===m[2].toLowerCase());if(!key||seen.has(key))continue;seen.add(key);
    const i=m.index+m[1].length,a=n.splitText(i);a.splitText(m[2].length);const sp=document.createElement('span');sp.className='gl';sp.tabIndex=0;sp.dataset.g=key;sp.textContent=a.nodeValue;a.replaceWith(sp)}}
function glossPop(el){document.querySelector('.glpop')?.remove();const d=document.createElement('div');d.className='glpop';d.setAttribute('role','tooltip');
  d.innerHTML=`<b>${xesc(el.dataset.g)}</b>${xesc(GLOSS[el.dataset.g]||'')}`;document.body.appendChild(d);
  const r=el.getBoundingClientRect(),w=Math.min(300,innerWidth-20);d.style.width=w+'px';d.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';
  const top=r.bottom+8;d.style.top=(top+d.offsetHeight>innerHeight-10?r.top-d.offsetHeight-8:top)+'px'}
