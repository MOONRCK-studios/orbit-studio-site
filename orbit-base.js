/* Icônes au trait pour les boutons, cartes et menus (le contenu des projets n'est pas touché). */
(function(){
const r=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>`, p=d=>`<path d="${d}"/>`, c=(x,y,z)=>`<circle cx="${x}" cy="${y}" r="${z}"/>`;
const plus=p('M12 5v14M5 12h14'), grille=r(3,3,7,7)+r(14,3,7,7)+r(3,14,7,7)+r(14,14,7,7);
const I={'＋':plus,'+':plus,'⌕':c(11,11,7)+p('m20 20-4-4'),'▦':grille,'⊞':grille,'⟳':p('M20 11a8 8 0 1 0-2 6M20 4v7h-7'),
'▤':r(5,3,14,18)+p('M9 8h6M9 12h6M9 16h4'),'↗':p('M7 17 17 7M8 7h9v9'),'✧':p('M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z'),'▥':p('M5 20v-8M12 20V4M19 20v-5'),
'♧':c(9,8,4)+p('M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M19 15a7 7 0 0 1 3 6'),'⚙':p('M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1')+c(15,6,2)+c(9,12,2)+c(17,18,2),
'◇':p('M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01'),'⌑':p('M5 8h14l-1 13H6zM9 10V6a3 3 0 0 1 6 0v4'),'⌂':p('m3 11 9-8 9 8M5 10v11h14V10'),
'✳':p('m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16'),'▶':p('M7 4l13 8-13 8z'),'▷':p('M7 4l13 8-13 8z'),'✦':r(3,4,18,9)+p('M5 17h14M8 21h8'),
'≡':p('M4 6h16M4 12h16M4 18h10'),'▣':r(3,7,18,10)+p('M8 12h8'),'▧':r(3,3,18,18)+c(9,9,2)+p('m21 15-5-5L5 21'),'▱':r(3,3,18,6)+r(3,13,18,8),
'T':p('M5 6V4h14v2M12 4v16M9 20h6'),'↶':p('M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3'),'↷':p('m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3'),
'⬇':p('M12 3v12m-5-5 5 5 5-5M4 21h16'),'⋯':p('M5 12h.01M12 12h.01M19 12h.01'),'↑':p('M12 19V5m-6 6 6-6 6 6'),'↓':p('M12 5v14m-6-6 6 6 6-6'),'✓':p('m5 12 5 5 9-10'),'☰':p('M4 7h16M4 12h16M4 17h16'),'✱':p('m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16'),'⌘':p('m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16')};
const svg=k=>`<svg class="oi" viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const hors='#builderCanvas,textarea,script,style,pre,code,kbd,svg,iframe,.oi-w';
function passer(){
 const w=document.createTreeWalker(document.body,4), l=[];let n;while(n=w.nextNode())l.push(n);
 for(const t of l){
  const e=t.parentElement, brut=t.nodeValue.trim(), k=brut[0];
  if(!e||!I[k]||e.closest(hors))continue;
  if(e.tagName==='OPTION'){if(k!=='T')t.nodeValue=brut.slice(1).trim();continue}
  const seul=brut===k&&(e.matches('span,div')&&e.childNodes.length===1||e.matches('button'));
  const prefixe=brut[1]===' '&&k!=='T'&&e.closest('button,summary,[onclick^="selectFile"]');
  if(!seul&&!prefixe)continue;
  if(k==='T'&&!e.closest('[data-builder-type]'))continue;
  const s=document.createElement('span');s.className='oi-w';s.innerHTML=svg(k);
  t.replaceWith(s,document.createTextNode(seul?'':' '+brut.slice(1).trim()));
 }
 document.querySelectorAll('input[placeholder^="⌕"]').forEach(i=>i.placeholder=i.placeholder.slice(1).trim());
}
const st=document.createElement('style');st.textContent='.oi{display:inline-block;vertical-align:-.18em}';document.head.append(st);
let prevu=false;new MutationObserver(()=>{if(!prevu){prevu=true;requestAnimationFrame(()=>{prevu=false;passer()})}}).observe(document.body,{childList:true,subtree:true,characterData:true});
passer();
})();
;

/* Limites par formule. Désactivées tant que app_settings.limits_enabled vaut false dans Supabase.
   Aperçu pour tester : ajoutez ?apercu=Free, Premium ou Ultimate à l'adresse. */
(function(){
const L={Free:{projects:3,revenues:30,records:50,flows:1,invoices:5},Premium:{projects:25,records:1000,flows:10},Ultimate:{records:10000}};
const noms={projects:'projets',revenues:'lignes de revenus et dépenses',records:'lignes dans la base',flows:'automatisations',invoices:'factures ce mois-ci'};
const apercu=new URLSearchParams(location.search).get('apercu');
let actives=!!L[apercu], formule=L[apercu]?apercu:'Free', vus={};
const photo=()=>{for(const k in noms)vus[k]=new Set((state[k]||[]).map(x=>x.id))};
const mois=()=>new Date().toISOString().slice(0,7);
const enregistrer=window.saveState, dessiner=window.renderAll;
window.saveState=function(){
 let refus=null;
 if(actives)for(const k in L[formule]){
  const l=state[k]||[], neufs=l.filter(x=>!vus[k]?.has(x.id));
  const n=k==='invoices'?l.filter(x=>String(x.createdAt).startsWith(mois())).length:l.length;
  /* on ne retire que l'élément qui vient d'être créé, jamais les données existantes */
  if(neufs.length===1&&l.length===vus[k].size+1&&n>L[formule][k]){
   l.splice(l.indexOf(neufs[0]),1);
   if(k==='invoices')state.invoiceCounter--;
   refus=`Formule ${formule} : limite de ${L[formule][k]} ${noms[k]} atteinte.`;
  }
 }
 enregistrer(); photo();
 if(refus)setTimeout(()=>{dessiner();toast(refus)},50);
};
window.renderAll=function(){dessiner.apply(this,arguments);photo()};
photo();
async function lire(){
 if(apercu||!orbitSupabase)return;
 const {data:r}=await orbitSupabase.from('app_settings').select('limits_enabled').maybeSingle();
 actives=!!r?.limits_enabled; if(!actives)return;
 const {data:u}=await orbitSupabase.from('user_plans').select('plan').maybeSingle();
 formule=u?.plan||'Free';
}
orbitSupabase?.auth.onAuthStateChange(()=>setTimeout(lire,0));
const page=document.getElementById('pricing');
if(page){const n=document.createElement('p');n.className='small';n.textContent='Pendant la phase de test, toutes les fonctions disponibles sont gratuites. Certaines pourront devenir payantes.';page.prepend(n)}
})();
;

/* Analytics : gains et dépenses des 6 derniers mois, à partir des transactions saisies. */
(function(){
const page=document.getElementById('analytics'); if(!page)return;
const carte=document.createElement('div');carte.className='card';carte.style.cssText='margin:16px 0;padding:18px';
page.append(carte);
const eur=v=>v.toLocaleString('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
function dessiner(){
 const cle=t=>String(t.date).split('/').reverse().join('');
 const tr=[...(state.revenues||[])].reverse().sort((a,b)=>cle(a).localeCompare(cle(b)));
 let solde=0;
 const pts=[{v:0,t:'Départ'}].concat(tr.map(t=>{const m=(t.type==='gain'?1:-1)*(Number(t.amount)||0);solde+=m;return{v:solde,t:t.date+' : '+(m>0?'+':'')+eur(m)}}));
 const min=Math.min(...pts.map(p=>p.v)),max=Math.max(...pts.map(p=>p.v),min+1);
 const W=Math.max(300,Math.min(900,(carte.clientWidth||600)-36)),H=220,x0=64;
 const x=i=>x0+(W-x0-8)*i/Math.max(1,pts.length-1),y=v=>200-(v-min)/(max-min)*185;
 const ligne=pts.map((p,i)=>x(i)+','+y(p.v)).join(' ');
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Évolution de votre solde" style="font:12px system-ui;fill:#b0aec6">`;
 for(const v of tr.length?[...new Set([min,0,max])]:[0])s+=`<line x1="${x0}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#ffffff1f"/><text x="${x0-8}" y="${y(v)+4}" text-anchor="end">${eur(v)}</text>`;
 if(tr.length){
  s+=`<polygon fill="#8755ff" opacity=".14" points="${x(0)},${y(min)} ${ligne} ${x(pts.length-1)},${y(min)}"/><polyline fill="none" stroke="#8755ff" stroke-width="3" stroke-linejoin="round" points="${ligne}"/>`;
  pts.forEach((p,i)=>{s+=`<circle cx="${x(i)}" cy="${y(p.v)}" r="6" fill="transparent"><title>${escapeHTML(p.t)} (solde ${eur(p.v)})</title></circle>`});
 }
 carte.innerHTML=`<p class="small" style="margin:0">Solde</p><h3 style="margin:2px 0 12px;font-size:28px">${eur(solde)}</h3>`+s+'</svg>'+(tr.length?'':'<p class="small">Aucune transaction. Ajoutez-en dans Revenus.</p>');
}
const avant=window.renderAll;window.renderAll=function(){avant.apply(this,arguments);dessiner()};
new ResizeObserver(()=>{if(carte.clientWidth)dessiner()}).observe(carte);
dessiner();
})();
