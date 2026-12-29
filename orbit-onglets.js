/* Équipe : créer, rejoindre avec un code, tâches communes et projets partagés (copies). */
(function(){
const page=document.getElementById('team'); if(!page)return;
[...page.children].forEach((e,i)=>{if(i)e.hidden=true});
const z=document.createElement('div');z.id='tm';page.append(z);
const db=orbitSupabase, E=escapeHTML; let moi=null, courante=null, occupe=false;
const oui=r=>{if(r.error)throw r.error;return r.data};
async function afficher(){
 if(occupe)return; occupe=true;
 try{
  moi=db?(await db.auth.getSession()).data.session?.user:null;
  if(!moi){z.innerHTML='<div class="card">Connectez-vous pour utiliser les équipes.</div>';return}
  const eq=oui(await db.from('teams').select('id,name,owner'));
  const t=eq.find(x=>x.id===courante)||eq[0]; courante=t?.id;
  let h='';
  if(t){
   const [m,it,code]=await Promise.all([db.from('team_members').select('user_id,pseudo').eq('team_id',t.id),
    db.from('team_items').select('id,kind,title,done,author').eq('team_id',t.id).order('created_at'),
    db.from('team_codes').select('code').eq('team_id',t.id).maybeSingle()]);
   const membres=oui(m), items=oui(it), chef=t.owner===moi.id, nom=id=>E(membres.find(x=>x.user_id===id)?.pseudo||'Ancien membre');
   const retirer=x=>chef||x.author===moi.id?`<button class="btn" data-a="del" data-id="${x.id}">Supprimer</button>`:'';
   h+=`<div class="card"><div class="l"><select data-a="choix" aria-label="Équipe">${eq.map(x=>`<option value="${x.id}" ${x.id===t.id?'selected':''}>${E(x.name)}</option>`).join('')}</select></div>`
   +(chef&&code.data?`<div class="l"><span class="t">Code d’invitation : <b>${E(code.data.code)}</b></span><button class="btn" data-a="copier" data-code="${E(code.data.code)}">Copier</button></div>`:'')
   +membres.map(x=>`<div class="l"><span class="t">${E(x.pseudo)}${x.user_id===t.owner?' · responsable':''}</span>${chef&&x.user_id!==moi.id?`<button class="btn" data-a="exclure" data-id="${x.user_id}">Retirer</button>`:''}</div>`).join('')
   +`<button class="btn" data-a="${chef?'dissoudre':'quitter'}">${chef?'Supprimer l’équipe':'Quitter l’équipe'}</button></div>`;
   h+='<div class="card"><h3>Tâches</h3>'+items.filter(x=>x.kind==='task').map(x=>`<div class="l"><input type="checkbox" style="flex:0;min-width:0" data-a="fait" data-id="${x.id}" ${x.done?'checked':''} aria-label="Terminée"><span class="t ${x.done?'fait':''}">${E(x.title)} <small>(${nom(x.author)})</small></span>${retirer(x)}</div>`).join('')
   +'<form class="l" data-f="tache"><input name="v" placeholder="Nouvelle tâche" maxlength="120" required><button class="btn primary">Ajouter</button></form></div>';
   h+='<div class="card"><h3>Projets partagés</h3>'+items.filter(x=>x.kind==='project').map(x=>`<div class="l"><span class="t">${E(x.title)} <small>(${nom(x.author)})</small></span><button class="btn" data-a="copie" data-id="${x.id}">Ajouter à mes projets</button>${retirer(x)}</div>`).join('')
   +(state.projects.length?`<form class="l" data-f="projet"><select name="v">${state.projects.map(p=>`<option value="${E(String(p.id))}">${E(p.name)}</option>`).join('')}</select><button class="btn primary">Partager une copie</button></form>`:'<p class="small">Créez un projet pour pouvoir le partager.</p>')+'</div>';
  }
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:20px;margin-top:28px">'
  +'<div class="card" style="margin:0"><h3>Créer une équipe</h3><p class="small">Vous en devenez responsable et recevez un code à partager.</p><form class="l" style="flex-direction:column;align-items:stretch" data-f="creer"><input name="v" placeholder="Nom de la nouvelle équipe" minlength="2" maxlength="60" required><input name="p" placeholder="Votre pseudo" minlength="2" maxlength="30" required><button class="btn primary">Créer mon équipe</button></form></div>'
  +'<div class="card" style="margin:0;border-style:dashed"><h3>Rejoindre une équipe</h3><p class="small">Saisissez le code reçu du responsable.</p><form class="l" style="flex-direction:column;align-items:stretch" data-f="joindre"><input name="v" placeholder="Code d’invitation" required><input name="p" placeholder="Votre pseudo" minlength="2" maxlength="30" required><button class="btn">Rejoindre avec ce code</button></form></div></div>';
  z.innerHTML=h;
 }catch(e){z.innerHTML='<div class="card">Impossible de charger les équipes. Vérifiez votre connexion.</div>'}
 finally{occupe=false}
}
async function faire(fn){try{await fn();await afficher()}catch(e){toast(e.message||'Action impossible.')}}
z.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=f.v.value.trim(),k=f.dataset.f;faire(async()=>{
 if(k==='creer')courante=oui(await db.rpc('create_team',{nom:v,pseudo:f.p.value}));
 if(k==='joindre')courante=oui(await db.rpc('join_team',{invitation:v,pseudo:f.p.value}));
 if(k==='tache')oui(await db.from('team_items').insert({team_id:courante,kind:'task',title:v}));
 if(k==='projet'){const p=state.projects.find(p=>String(p.id)===v);oui(await db.from('team_items').insert({team_id:courante,kind:'project',title:p.name.slice(0,120),data:p}));toast('Copie partagée avec l’équipe.')}
})});
z.addEventListener('change',e=>{const c=e.target;
 if(c.dataset.a==='choix'){courante=c.value;afficher()}
 if(c.dataset.a==='fait')faire(async()=>oui(await db.from('team_items').update({done:c.checked}).eq('id',c.dataset.id)))});
z.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const {a,id,code}=b.dataset;
 if(a==='copier'){navigator.clipboard?.writeText(code);toast('Code copié.');return}
 if(['del','exclure','quitter','dissoudre'].includes(a)&&!b.dataset.sur){b.dataset.sur=1;b.textContent='Confirmer ?';return}
 faire(async()=>{
  if(a==='del')oui(await db.from('team_items').delete().eq('id',id));
  if(a==='exclure'||a==='quitter')oui(await db.from('team_members').delete().eq('team_id',courante).eq('user_id',a==='quitter'?moi.id:id));
  if(a==='dissoudre')oui(await db.from('teams').delete().eq('id',courante));
  if(a==='copie'){const d=oui(await db.from('team_items').select('data').eq('id',id).single()).data;
   state.projects.unshift({...d,id:'eq'+Date.now(),name:d.name+' (copie)',updated:Date.now()});saveState();renderAll();toast('Projet ajouté à vos projets.')}
 })});
new MutationObserver(()=>{if(page.classList.contains('active'))afficher()}).observe(page,{attributes:true,attributeFilter:['class']});
db?.auth.onAuthStateChange(()=>setTimeout(afficher,0));
afficher();
})();
;

/* Déploiements : publier une page avec un lien à partager (p.html). */
(function(){
const page=document.getElementById('deployments'); if(!page)return;
[...page.children].forEach((e,i)=>{if(i)e.hidden=true});
const z=document.createElement('div');z.style.setProperty('display','block','important');page.append(z);
const db=orbitSupabase, E=escapeHTML; let moi=null, pages=[];
const oui=r=>{if(r.error)throw r.error;return r.data};
const lien=s=>new URL('p.html?s='+s,location.href).href;
async function afficher(){
 try{
  moi=db?(await db.auth.getSession()).data.session?.user:null;
  if(!moi){z.innerHTML='<div class="card" style="padding:16px">Connectez-vous pour publier une page.</div>';return}
  pages=oui(await db.from('published_pages').select('slug,project_id,title,hidden').order('updated_at'))||[];
  z.innerHTML='<div class="card" style="padding:16px;margin:12px 0"><h3>Publier un projet</h3><p class="small">La page sera visible par toute personne qui a le lien. N’y mettez aucune information privée. 5 pages au maximum.</p>'
  +(state.projects.length?`<select aria-label="Projet" style="width:100%;padding:10px;margin:8px 0;border-radius:10px;background:#0b0c14;color:inherit">${state.projects.map(p=>`<option value="${E(String(p.id))}">${E(p.name)}</option>`).join('')}</select><button class="btn primary" data-a="pub">Mettre en ligne</button>`:'<p class="small">Créez d’abord un projet.</p>')+'</div>'
  +pages.map(p=>`<div class="card" style="padding:16px;margin:12px 0"><h3>${E(p.title)}</h3><p class="small" style="overflow-wrap:anywhere">${p.hidden?'Page masquée après modération.':`<a href="${E(lien(p.slug))}" target="_blank" rel="noopener" style="color:#b896ff;font-weight:600">${E(lien(p.slug))}</a>`}</p>${p.hidden?'':`<button class="btn" data-a="copier" data-s="${p.slug}">Copier le lien</button> <button class="btn" data-a="retirer" data-s="${p.slug}">Retirer de la ligne</button>`}</div>`).join('');
 }catch(e){z.innerHTML='<div class="card" style="padding:16px">Impossible de charger vos pages.</div>'}
}
z.addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const {a,s}=b.dataset;
 try{
  if(a==='copier'){navigator.clipboard?.writeText(lien(s));toast('Lien copié.');return}
  if(a==='retirer'){if(!b.dataset.sur){b.dataset.sur=1;b.textContent='Confirmer ?';return}oui(await db.from('published_pages').delete().eq('slug',s))}
  if(a==='pub'){
   const p=state.projects.find(p=>String(p.id)===z.querySelector('select').value);
   const v={title:p.name.slice(0,120),html:p.files['index.html']||'',css:p.files['style.css']||'',js:p.files['script.js']||''};
   const deja=pages.find(x=>x.project_id===String(p.id));
   oui(deja?await db.from('published_pages').update({...v,updated_at:new Date().toISOString()}).eq('slug',deja.slug):await db.from('published_pages').insert({...v,project_id:String(p.id)}));
   toast(deja?'Page mise à jour.':'Page en ligne.');window.dispatchEvent(new CustomEvent('orbit-publie',{detail:p.name}));
  }
  await afficher();
 }catch(err){toast(err.message||'Publication impossible.')}
});
new MutationObserver(()=>{if(page.classList.contains('active'))afficher()}).observe(page,{attributes:true,attributeFilter:['class']});
db?.auth.onAuthStateChange(()=>setTimeout(afficher,0));
afficher();
})();
;

/* Extensions : blocs ajoutés à index.html d'un projet, repérés par data-ext pour pouvoir les retirer. */
(function(){
const page=document.getElementById('extensions'); if(!page)return;
[...page.children].forEach((e,i)=>{if(i)e.hidden=true});
const z=document.createElement('div');z.style.setProperty('display','block','important');page.append(z);
z.id='mx';const st=document.createElement('style');st.textContent='#extensions>:not(#mx):not(:first-child){display:none!important}';document.head.append(st);
const E=escapeHTML, js=(id,c)=>`<script data-ext="${id}">(function(){${c}})();<\/script>`;
const bouton='position:fixed;right:16px;border:0;border-radius:24px;padding:10px 16px;background:#8755ff;color:#fff;cursor:pointer;z-index:99';
const X={
haut:['Retour en haut','Un bouton pour remonter en haut de la page.',()=>`<button data-ext="haut" style="${bouton};bottom:16px">↑ Haut</button>`+js('haut','document.querySelector("button[data-ext=haut]").onclick=function(){scrollTo({top:0,behavior:"smooth"})}')],
theme:['Mode clair / sombre','Vos visiteurs inversent les couleurs d’un clic.',()=>`<button data-ext="theme" style="${bouton};bottom:68px">◐ Thème</button>`+js('theme','document.querySelector("button[data-ext=theme]").onclick=function(){var s=document.documentElement.style;s.filter=s.filter?"":"invert(1) hue-rotate(180deg)"}')],
annonce:['Bandeau d’annonce','Une annonce en haut de page, que l’on peut fermer.',()=>'<aside data-ext="annonce" style="order:-1;background:#8755ff;color:#fff;padding:12px;text-align:center"><span>Nouveauté : votre annonce ici.</span> <button aria-label="Fermer" style="background:none;border:0;color:#fff;cursor:pointer">✕</button></aside>'+js('annonce','var a=document.querySelector("aside[data-ext=annonce]");a.querySelector("button").onclick=function(){a.remove()};document.body.prepend(a)')],
compte:['Compte à rebours','Jours restants avant un lancement (date modifiable).',()=>`<p data-ext="compte" data-date="${new Date(Date.now()+30*864e5).toISOString().slice(0,10)}" style="text-align:center;font-size:24px;padding:16px">Lancement bientôt</p>`+js('compte','var p=document.querySelector("p[data-ext=compte]"),n=Math.ceil((new Date(p.dataset.date)-new Date())/864e5);p.textContent=n>0?"Lancement dans "+n+" jour"+(n>1?"s":""):"C’est lancé !"')],
faq:['Questions fréquentes','Deux questions dépliables à personnaliser.',()=>'<section data-ext="faq" style="padding:16px"><h2>Questions fréquentes</h2><details><summary>Votre première question ?</summary><p>Votre réponse.</p></details><details><summary>Votre deuxième question ?</summary><p>Votre réponse.</p></details></section>'],
annee:['Pied de page daté','© avec l’année mise à jour toute seule.',()=>'<footer data-ext="annee" style="text-align:center;padding:16px;opacity:.7">© <span></span> Mon projet</footer>'+js('annee','document.querySelector("footer[data-ext=annee] span").textContent=new Date().getFullYear()')]};
let choisi=null,cat='Tout',rapport='';
const g=(p)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const sec=(id,h)=>`<section data-ext="${id}" style="padding:24px 16px;max-width:720px;margin:auto">${h}</section>`;
const boite='border:1px solid #8755ff66;border-radius:14px;padding:14px';
const grille=h=>`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">${h}</div>`;
Object.assign(X,{
menu:['Menu de navigation','Des liens vers les parties de votre page.',()=>'<nav data-ext="menu" style="order:-2;display:flex;flex-wrap:wrap;gap:18px;justify-content:center;padding:14px"><a href="#accueil" style="color:inherit">Accueil</a><a href="#tarifs" style="color:inherit">Tarifs</a><a href="#contact" style="color:inherit">Contact</a></nav>'],
contact:['Bloc contact','Un bouton e-mail et vos coordonnées.',()=>`<section data-ext="contact" id="contact" style="padding:24px 16px;text-align:center"><h2>Contact</h2><p>Une question ? Écrivez-nous.</p><a href="mailto:vous@exemple.com" target="_blank" rel="noopener" style="display:inline-block;${boite};color:inherit">Envoyer un e-mail</a></section>`],
reseaux:['Réseaux sociaux','Vos liens Instagram, TikTok et YouTube.',()=>sec('reseaux','<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">'+[['Instagram','https://instagram.com/'],['TikTok','https://tiktok.com/'],['YouTube','https://youtube.com/']].map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener" style="${boite};color:inherit;text-decoration:none">${n}</a>`).join('')+'</div>')],
horaires:['Horaires','Un tableau d’ouverture à personnaliser.',()=>sec('horaires','<h2>Horaires</h2>'+[['Lundi au vendredi','9 h – 18 h'],['Samedi','10 h – 16 h'],['Dimanche','Fermé']].map(([a,b])=>`<p style="display:flex;justify-content:space-between;border-bottom:1px solid #8755ff44;padding-bottom:8px"><span>${a}</span><span>${b}</span></p>`).join(''))],
tarifs:['Grille de tarifs','Trois offres côte à côte.',()=>`<section data-ext="tarifs" id="tarifs" style="padding:24px 16px"><h2 style="text-align:center">Tarifs</h2>${grille([['Essentiel','10 €'],['Confort','25 €'],['Premium','50 €']].map(([n,p])=>`<div style="${boite};text-align:center"><h3>${n}</h3><p style="font-size:28px">${p}</p></div>`).join(''))}</section>`],
galerie:['Galerie','Six cadres prêts pour vos photos.',()=>sec('galerie','<h2>Galerie</h2>'+grille([1,2,3,4,5,6].map(i=>`<div style="aspect-ratio:1;border-radius:14px;background:linear-gradient(${i*55}deg,#8755ff,#398bff);display:grid;place-items:center;color:#fff">Photo ${i}</div>`).join('')))],
progression:['Barre de lecture','Montre la progression dans la page.',()=>'<div data-ext="progression" style="position:fixed;top:0;left:0;height:4px;width:0;background:linear-gradient(90deg,#8755ff,#398bff);z-index:100"></div>'+js('progression','var b=document.querySelector("div[data-ext=progression]");addEventListener("scroll",function(){var h=document.documentElement.scrollHeight-innerHeight;b.style.width=(h>0?scrollY/h*100:0)+"%"})')],
apparition:['Apparition douce','Les sections apparaissent au défilement.',()=>js('apparition','if(!window.IntersectionObserver||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var o=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.animate([{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"none"}],600);o.unobserve(e.target)}})});document.querySelectorAll("section").forEach(function(s){o.observe(s)})')]});
const CATS={Contenu:[['contact','M3 5h18v14H3zM3 7l9 6 9-6'],['tarifs','M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01'],['galerie','M3 3h18v18H3zM21 15l-5-5L5 21M9 9h.01'],['horaires','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2'],['faq','M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01'],['reseaux','M18 5h.01M6 12h.01M18 19h.01M7 11l10-5M7 13l10 5'],['annee','M4 17h16M4 7h16v13H4z']],
Navigation:[['menu','M4 7h16M4 12h16M4 17h16'],['haut','M12 19V5m-6 6 6-6 6 6']],
Effets:[['annonce','M4 10v4h3l8 4V6l-8 4zM19 9a4 4 0 0 1 0 6'],['compte','M12 8v5l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z'],['theme','M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z'],['progression','M4 12h16M4 12h9M4 8h16v8H4z'],['apparition','M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z']]};
const themes={violet:['Nuit violette','#0e0c1d','#f4f1ff','#8755ff'],ocean:['Océan','#07192b','#eaf6ff','#398bff'],clair:['Clair','#ffffff','#1c1b29','#6d3df5'],sable:['Sable','#faf3e7','#3a2f22','#b4622d']};
const st2=document.createElement('style');st2.textContent='#mx .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(290px,100%),1fr));gap:12px}#mx .x{display:grid;grid-template-columns:44px 1fr;gap:4px 12px;padding:14px;margin:0;align-content:start}#mx .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#8755ff33,#398bff33);color:#c3acff;grid-row:span 2}#mx h3{margin:0;font-size:15px}#mx .x p{margin:0}#mx .x button{grid-column:1/-1;margin-top:8px;width:100%}#mx .f{display:flex;gap:8px;overflow-x:auto;margin:12px 0}#mx .f button{flex:none}#mx h4{margin:22px 0 10px}';document.head.append(st2);
const projet=()=>state.projects.find(p=>String(p.id)===choisi)||state.projects[0];
const present=(h,id)=>h.includes(`data-ext="${id}"`);
function retirer(h,id){const d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll(`[data-ext="${id}"]`).forEach(e=>e.remove());return /<!doctype|<html[\s>]/i.test(h)?'<!DOCTYPE html>\n'+d.documentElement.outerHTML:d.head.innerHTML+d.body.innerHTML}
function poser(h,id){const x=X[id][2]();
 if(id==='menu'||id==='annonce'){const m=h.match(/<main[^>]*>|<body[^>]*>/i);return m?h.replace(m[0],()=>m[0]+x):x+h}
 const fin=/<\/main>/i.test(h)?/<\/main>/i:/<\/body>/i;return fin.test(h)?h.replace(fin,m=>x+m):h+x}
function ecrire(p,f,v){p.files[f]=v;p.updated=Date.now();saveState();if(String(currentProjectId)===String(p.id)){if(currentFile===f)$("codeEditor").value=v;runPreview()}}
function verifier(p){const d=new DOMParser().parseFromString(p.files['index.html']||'','text/html'),pb=[],n=d.querySelectorAll('h1').length;
 if(n!==1)pb.push(n?'Plusieurs grands titres : gardez-en un seul.':'Aucun grand titre.');
 if(d.querySelector('img:not([alt])'))pb.push('Une image n’a pas de description.');
 if([...d.querySelectorAll('a')].some(a=>['','#'].includes((a.getAttribute('href')||'').trim())))pb.push('Un lien ne mène nulle part.');
 if(/vous@exemple\.com|Votre (première|deuxième) question|votre annonce/.test(d.body.innerHTML))pb.push('Du texte d’exemple reste à remplacer.');
 return pb.length?pb.join(' '):'Aucun problème détecté par ces vérifications.'}
function afficher(){
 const p=projet();
 if(!p){z.innerHTML='<div class="card" style="padding:16px">Créez d’abord un projet pour y installer des extensions.</div>';return}
 choisi=String(p.id);const h=p.files['index.html']||'';
 const carte=([id,ic])=>{const [nom,desc]=X[id],on=present(h,id);return `<div class="card x"><span class="ic">${g(ic)}</span><h3>${nom}${on?' ✓':''}</h3><p class="small">${desc}</p><button class="btn ${on?'':'primary'}" data-id="${id}">${on?'Retirer':'Installer'}</button></div>`};
 const inst=Object.values(CATS).flat().filter(([id])=>present(h,id));
 let c=`<select aria-label="Projet" style="width:100%;padding:12px;border-radius:12px;background:#0b0c14;color:inherit">${state.projects.map(x=>`<option value="${E(String(x.id))}" ${String(x.id)===choisi?'selected':''}>${E(x.name)}</option>`).join('')}</select><div class="f">${['Tout','Installées','Contenu','Navigation','Effets','Outils'].map(n=>`<button class="btn ${cat===n?'primary':''}" data-cat="${n}">${n}${n==='Installées'?' ('+inst.length+')':''}</button>`).join('')}</div>`;
 if(cat==='Installées')c+=inst.length?`<div class="g">${inst.map(carte).join('')}</div>`:'<p class="small">Aucune extension installée sur ce projet.</p>';
 else for(const [n,l] of Object.entries(CATS))if(cat==='Tout'||cat===n)c+=`<h4>${n}</h4><div class="g">${l.map(carte).join('')}</div>`;
 if(cat==='Tout'||cat==='Outils')c+=`<h4>Outils</h4><div class="g"><div class="card x"><span class="ic">${g('M12 3a9 9 0 1 0 0 18c2 0 1-3 3-3h3a3 3 0 0 0 3-3c0-7-4-12-9-12zM7 11h.01M11 7h.01M16 9h.01')}</span><h3>Thèmes de couleurs</h3><p class="small">Habillez votre projet.</p><div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${Object.entries(themes).map(([id,t])=>`<button class="btn" data-th="${id}" style="width:auto;margin:0;background:${t[1]};color:${t[2]};border:2px solid ${t[3]}">${t[0]}</button>`).join('')}<button class="btn" data-th="" style="width:auto;margin:0">Retirer</button></div></div><div class="card x"><span class="ic">${g('m5 12 5 5 9-10')}</span><h3>Vérificateur</h3><p class="small">${E(rapport||'Repérez les oublis avant de publier.')}</p><button class="btn primary" data-verif="1">Vérifier</button></div></div>`;
 z.innerHTML=c;
}
z.addEventListener('change',e=>{choisi=e.target.value;rapport='';afficher()});
z.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,p=projet();
 if(d.cat)cat=d.cat;
 else if(d.id){const h=p.files['index.html']||'',on=present(h,d.id);ecrire(p,'index.html',on?retirer(h,d.id):poser(h,d.id));toast(on?'Extension retirée.':'Extension installée. Personnalisez-la dans le Studio.')}
 else if(d.th!==undefined){let css=(p.files['style.css']||'').replace(/\n?\/\* orbit-theme \*\/[\s\S]*?\/\* fin-theme \*\//g,'');const t=themes[d.th];
  if(t)css+=`\n/* orbit-theme */\nbody{background:${t[1]};color:${t[2]};font-family:system-ui,sans-serif}h1,h2,h3{color:${t[3]}}.card{background:${t[3]}22}.btn{background:${t[3]};color:#fff}\n/* fin-theme */`;
  ecrire(p,'style.css',css);toast(t?'Thème appliqué.':'Thème retiré.')}
 else if(d.verif)rapport=verifier(p);
 afficher()});
new MutationObserver(()=>{if(page.classList.contains('active')){rapport='';afficher()}}).observe(page,{attributes:true,attributeFilter:['class']});
afficher();
})();
;

/* Boutique : modèles gratuits (créent un projet) et produits payants à venir.
   Le contenu des produits payants ne doit pas être placé ici : il sera livré par le serveur après paiement. */
(function(){
const page=document.getElementById('store'); if(!page)return;
[...page.children].forEach((e,i)=>{if(i>1)e.hidden=true});
const z=document.createElement('div');z.id='bq';z.style.setProperty('display','block','important');page.append(z);
const E=escapeHTML;
const css='body{margin:0;font-family:system-ui,sans-serif;background:#0e0c1d;color:#f4f1ff;line-height:1.6}main{max-width:760px;margin:auto;padding:32px 18px}h1{font-size:2.2rem;line-height:1.2}.card{background:#8755ff22;border-radius:16px;padding:18px;margin:14px 0}.btn{display:inline-block;background:#8755ff;color:#fff;border-radius:24px;padding:10px 20px;text-decoration:none}';
const page_=(t,s,blocs,b)=>`<main><h1>${t}</h1><p>${s}</p>${blocs.map(([h,p])=>`<div class="card"><h2>${h}</h2><p>${p}</p></div>`).join('')}<a class="btn" href="mailto:vous@exemple.com" target="_blank" rel="noopener">${b}</a></main>`;
const P=[
{id:'pack-templates',n:'Pack Templates',d:'Une page de lancement pour démarrer rapidement.',h:()=>page_('Votre projet','Présentez votre idée en une phrase.',[['Avantage 1','À personnaliser.'],['Avantage 2','À personnaliser.']],'Nous contacter')},
{id:'coiffure',n:'Salon de coiffure',d:'Prestations, tarifs et prise de contact.',h:()=>page_('Votre salon','Coupe, couleur et soins.',[['Coupe','À partir de 25 €'],['Couleur','À partir de 45 €']],'Prendre rendez-vous')},
{id:'artisan',n:'Artisan',d:'Services, zone d’intervention et devis.',h:()=>page_('Votre entreprise','Un travail soigné près de chez vous.',[['Nos services','Rénovation, dépannage, installation.'],['Zone','Votre ville et ses alentours.']],'Demander un devis')},
{id:'evenement',n:'Événement',d:'Date, lieu, programme et inscription.',h:()=>page_('Votre événement','Samedi à 18 h, à votre adresse.',[['Programme','Accueil, animations, clôture.'],['Accès','Indiquez comment venir.']],'Je participe')},
{id:'cafe',n:'Carte de café',d:'Une carte lisible sur téléphone.',h:()=>page_('Votre café','Ouvert tous les jours.',[['Boissons','Expresso 2 € · Cappuccino 4 €'],['Gourmandises','Cookie 3 € · Tarte 5 €']],'Réserver')},
{id:'cv',n:'CV en ligne',d:'Parcours, compétences et contact.',h:()=>page_('Votre nom','Votre métier.',[['Expérience','Poste, entreprise, années.'],['Compétences','Vos points forts.']],'Me contacter')},
{id:'kit-ui',n:'Kit UI Premium',d:'Composants et styles pour vos interfaces.',prix:'9 €'},
{id:'icones',n:'Pack Icônes',d:'Une collection d’icônes pour vos projets.',prix:'4 €'},
{id:'restaurant-pro',n:'Pack Restaurant Pro',d:'Carte, réservation et galerie.',prix:'7 €'},
{id:'portfolio-pro',n:'Portfolio Pro',d:'Plusieurs mises en page pour vos réalisations.',prix:'6 €'},
{id:'vitrine-pro',n:'Site vitrine complet',d:'Accueil, services, tarifs et contact.',prix:'12 €'},
{id:'themes-plus',n:'Thèmes Signature',d:'Des palettes et styles supplémentaires.',prix:'3 €'}];
let filtre='Tout';
const icone='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 10V6a3 3 0 0 1 6 0v4"/></svg>';
const cache=document.createElement("style");cache.textContent=".page>[hidden],#deployments>:first-child button{display:none!important}";document.head.append(cache);
const st=document.createElement('style');st.textContent='#bq .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:12px}#bq .x{display:flex;flex-direction:column;gap:8px;padding:16px;margin:0}#bq .h{display:flex;justify-content:space-between;align-items:center;color:#c3acff}#bq .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#8755ff33,#398bff33)}#bq h3,#bq p{margin:0}#bq .x button{margin-top:auto;width:100%}#bq .f{display:flex;gap:8px;margin:12px 0}';document.head.append(st);
function afficher(){
 z.innerHTML=`<div class="f">${['Tout','Gratuit','Payant'].map(n=>`<button class="btn ${n===filtre?'primary':''}" data-f="${n}">${n}</button>`).join('')}</div><div class="g">`
 +P.filter(p=>filtre==='Tout'||(filtre==='Payant')===!!p.prix).map(p=>`<div class="card x"><div class="h"><span class="ic">${icone}</span><b>${p.prix||'Gratuit'}</b></div><h3>${p.n}</h3><p class="small">${p.d}</p><button class="btn ${p.prix?'':'primary'}" data-id="${p.id}" ${p.prix?'disabled':''}>${p.prix?'Bientôt disponible':'Créer un projet'}</button></div>`).join('')+'</div>';
}
z.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.f){filtre=b.dataset.f;afficher();return}
 const p=P.find(x=>x.id===b.dataset.id);if(!p||p.prix)return;
 const id='bq'+Date.now();
 state.projects.unshift({id,name:p.n,type:'Site web',updated:Date.now(),files:{'index.html':p.h(),'style.css':css,'script.js':''}});
 saveState();
 if(!state.projects.some(x=>x.id===id))return;
 renderAll();toast('Projet « '+p.n+' » ajouté à vos projets.');
});
afficher();
})();
;

/* Automatisations : « Quand » + « Alors ». Elles s'exécutent dans ce navigateur, pendant que l'application est ouverte. */
(function(){
const page=document.getElementById('automations'); if(!page)return;
[...page.children].forEach(e=>e.hidden=true);
const z=document.createElement('div');z.id='au';z.style.setProperty('display','block','important');page.append(z);
const st=document.createElement('style');st.textContent='#automations>:not(#au){display:none!important}#au .card{padding:16px;margin:12px 0}#au label{display:block;margin:10px 0 4px;font-size:13px}#au input,#au select,#au textarea{width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid #ffffff2a;background:#0b0c14;color:inherit;font:inherit}#au .b{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#au p{overflow-wrap:anywhere}';document.head.append(st);
const E=escapeHTML, uid=()=>'f'+Date.now()+Math.random().toString(16).slice(2,6);
const QUAND={manuel:'Quand je clique sur « Exécuter »',ouverture:'À l’ouverture de l’application',enligne:'Quand la connexion revient',
jour:'Une fois par jour, à l’ouverture',heure:'Chaque jour à partir d’une heure précise',semaine:'Un jour précis de la semaine',mois:'Une fois par mois',intervalle:'Toutes les X minutes',
projet:'Quand je crée un projet',projet_suppr:'Quand je supprime un projet',publie:'Quand je publie une page',
gain:'Quand j’ajoute un gain',depense:'Quand j’ajoute une dépense',transaction:'Quand j’ajoute un gain ou une dépense',solde:'Quand mon solde passe sous un seuil',
donnee:'Quand j’ajoute une ligne dans la base',donnee_modif:'Quand je modifie une ligne',donnee_suppr:'Quand je supprime une ligne',valeur:'Quand une valeur de la base passe sous un seuil',
facture:'Quand je crée une facture'};
const PARAM={heure:['Heure','time','09:00'],semaine:['Jour','jour','1'],intervalle:['Minutes','number','30'],solde:['Seuil en euros','number','100'],valeur:['Seuil','number','5']};
const JOURS={1:'Lundi',2:'Mardi',3:'Mercredi',4:'Jeudi',5:'Vendredi',6:'Samedi',0:'Dimanche'};
const GROUPES={Messages:['message','notification','son','discord','web'],Projets:['projet','modele','dupliquer','renommer','theme','extension','publier','depublier'],'Base de données':['donnee','modifier','calculer','retirer','csv_base'],Argent:['gain','depense','pourcent','csv_argent'],Équipe:['tache','partager'],Application:['page','export','imprimer','attendre','lancer']};
const THEMES={'#0e0c1d,#f4f1ff,#8755ff':'Nuit violette','#07192b,#eaf6ff,#398bff':'Océan','#ffffff,#1c1b29,#6d3df5':'Clair','#faf3e7,#3a2f22,#b4622d':'Sable'};
const MODELES={accueil:'Page d’accueil',contact:'Page de contact',boutique:'Boutique',evenement:'Événement'};
const BLOCS={contact:'<section><h2>Contact</h2><p><a href="mailto:vous@exemple.com">Écrivez-nous</a></p></section>',faq:'<section><h2>Questions fréquentes</h2><details><summary>Votre question ?</summary><p>Votre réponse.</p></details></section>',horaires:'<section><h2>Horaires</h2><p>Lundi au vendredi : 9 h – 18 h</p></section>',pied:'<footer><p>© Votre nom</p></footer>'};
const NOMS_BLOCS={contact:'Contact',faq:'Questions fréquentes',horaires:'Horaires',pied:'Pied de page'};
/* chaque action : libellé, puis champs [clé, libellé, type, obligatoire] */
const A={notification:['Envoyer une notification sur cet appareil',[['text','Message','textarea',1]]],
son:['Jouer un son',[]],
modele:['Créer un projet à partir d’un modèle',[['modele','Modèle','liste',1,MODELES],['text','Nom du projet','text',1]]],
dupliquer:['Dupliquer un projet',[['project','Projet','projet',1]]],
renommer:['Renommer un projet',[['project','Projet','projet',1],['text','Nouveau nom','text',1]]],
theme:['Appliquer un thème à un projet',[['project','Projet','projet',1],['theme','Thème','liste',1,THEMES]]],
extension:['Ajouter un bloc à un projet',[['project','Projet','projet',1],['bloc','Bloc','liste',1,NOMS_BLOCS]]],
publier:['Mettre un projet en ligne',[['project','Projet','projet',1]]],
depublier:['Retirer un projet de la ligne',[['project','Projet','projet',1]]],
modifier:['Modifier la valeur d’une ligne',[['text','Nom de la ligne','text',1],['value','Nouvelle valeur','text',1]]],
calculer:['Ajouter ou retirer à une valeur (stock, compteur…)',[['text','Nom de la ligne','text',1],['value','Nombre (ex. 1 ou -1)','text',1]]],
retirer:['Supprimer une ligne de la base',[['text','Nom exact de la ligne','text',1]]],
csv_base:['Télécharger la base en CSV',[]],
pourcent:['Mettre de côté un pourcentage du montant',[['amount','Pourcentage','number',1],['text','Libellé','text']]],
csv_argent:['Télécharger les revenus en CSV',[]],
partager:['Partager un projet avec une équipe',[['team','Équipe','team',1],['project','Projet','projet',1]]],
imprimer:['Imprimer la page actuelle',[]],
lancer:['Lancer une autre automatisation',[['autre','Automatisation','auto',1]]],
message:['Afficher un rappel',[['text','Message','textarea',1]]],
projet:['Créer un projet',[['text','Nom du projet','text',1]]],
donnee:['Ajouter une ligne dans la base',[['text','Nom','text',1],['value','Valeur','text',1]]],
tache:['Ajouter une tâche d’équipe',[['team','Équipe','team',1],['text','Tâche','text',1]]],
page:['Ouvrir une page d’ORBIT',[['page','Page','page',1]]],
gain:['Ajouter un gain',[['amount','Montant en euros','number',1],['text','Libellé','text']]],
depense:['Ajouter une dépense',[['amount','Montant en euros','number',1],['text','Libellé','text']]],
export:['Télécharger une sauvegarde de mon espace',[]],
discord:['Envoyer un message sur Discord',[['webhook','Adresse du webhook Discord','password',1],['text','Message','textarea',1]]],
web:['Envoyer à un autre service (Make, Zapier, n8n…)',[['webhook','Adresse https du webhook','password',1],['text','Texte envoyé','textarea',1]]],
attendre:['Attendre quelques secondes',[['seconds','Secondes (60 au maximum)','number',1]]]};
const PAGES={dashboard:'Dashboard',projects:'Mes projets',studio:'Studio',automations:'Automatisations',database:'Base de données',deployments:'Déploiements',revenues:'Revenus',analytics:'Analytics',team:'Équipe',billing:'Facturation'};
const hook=/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[\w-]+$/;
const etapes=f=>f.steps||[{do:f.do,amount:f.amount,webhook:f.webhook,text:f.text}];
let vus={};
const CLES={projet:'projects',rev:'revenues',rec:'records',fac:'invoices'};
const photo=()=>{for(const k in CLES)vus[k]=new Set((state[CLES[k]]||[]).map(x=>x.id));vus.val=new Map((state.records||[]).map(r=>[r.id,[r.name+'|'+r.value,r.value]]));vus.solde=(state.revenues||[]).reduce((s,r)=>s+(r.type==='gain'?1:-1)*(Number(r.amount)||0),0)};
const eur=v=>Number(v).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const ajouter=(cle,item,debut=true)=>{state[cle]=state[cle]||[];state[cle][debut?'unshift':'push'](item);saveState();if(!state[cle].some(x=>x.id===item.id))throw Error('limite de la formule atteinte')};
let dernierMontant=0,profondeur=0;
const nombre=v=>Number(String(v).replace(/\s/g,'').replace(',','.')||NaN);
function csv(n,l){const q=v=>{let s=String(v??'');if(/^[=+@\t\r]/.test(s)||/^-\D/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+l.map(r=>r.map(q).join(';')).join('\n')],{type:'text/csv'}));a.download=n+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const soldeActuel=()=>(state.revenues||[]).reduce((s,r)=>s+(r.type==='gain'?1:-1)*(Number(r.amount)||0),0);
const passeSous=(avant,apres,s)=>avant>=s&&apres<s;
async function etape(a,nom,f){
 const t=(a.text||'').replaceAll('{nom}',nom||'').replaceAll('{date}',new Date().toLocaleDateString('fr-FR')).replaceAll('{heure}',new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})).replaceAll('{solde}',eur(soldeActuel())).replaceAll('{montant}',eur(dernierMontant)), id=uid(), now=new Date().toISOString();
 if(a.do==='message')toast('Rappel : '+t);
 else if(a.do==='notification'){if(!('Notification' in window))throw Error('notifications non prises en charge ici');if(Notification.permission!=='granted')await Notification.requestPermission();if(Notification.permission!=='granted')throw Error('notifications refusées');new Notification(f.name,{body:t})}
 else if(a.do==='son'){const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);g.gain.value=.1;o.frequency.value=880;o.start();o.stop(c.currentTime+.25)}
 else if(a.do==='modele'){ajouter('projects',{id,auto:true,name:t,type:'Site web',updated:Date.now(),files:{'index.html':'<main><h1>'+escapeHTML(t)+'</h1><p>'+MODELES[a.modele]+' : à personnaliser.</p></main>'+(a.modele==='contact'?BLOCS.contact:''),'style.css':'body{font-family:system-ui,sans-serif;padding:24px;line-height:1.6}','script.js':''}})}
 else if(['dupliquer','renommer','theme','extension','publier','depublier','partager'].includes(a.do)){
  const p=(state.projects||[]).find(x=>String(x.id)===a.project);if(!p)throw Error('projet introuvable');
  if(a.do==='dupliquer')ajouter('projects',{...JSON.parse(JSON.stringify(p)),id,auto:true,name:p.name+' (copie)',updated:Date.now()});
  else if(a.do==='renommer'){p.name=t;p.updated=Date.now();saveState()}
  else if(a.do==='theme'){const c=a.theme.split(',');p.files['style.css']=(p.files['style.css']||'').replace(/\n?\/\* orbit-theme \*\/[\s\S]*?\/\* fin-theme \*\//g,'')+`\n/* orbit-theme */\nbody{background:${c[0]};color:${c[1]}}h1,h2,h3{color:${c[2]}}\n/* fin-theme */`;p.updated=Date.now();saveState()}
  else if(a.do==='extension'){const h=p.files['index.html']||'';p.files['index.html']=/<\/main>/i.test(h)?h.replace(/<\/main>/i,m=>BLOCS[a.bloc]+m):h+BLOCS[a.bloc];p.updated=Date.now();saveState()}
  else if(a.do==='partager'){const r=await orbitSupabase?.from('team_items').insert({team_id:a.team,kind:'project',title:p.name.slice(0,120),data:p});if(!r||r.error)throw Error('partage impossible (êtes-vous connecté ?)')}
  else{const db=orbitSupabase;if(!db)throw Error('connexion requise');const r=await db.from('published_pages').select('slug').eq('project_id',String(p.id)).maybeSingle();if(r.error)throw Error('connexion requise');
   let s;if(a.do==='depublier'){if(!r.data)return;s=await db.from('published_pages').delete().eq('slug',r.data.slug)}
   else{const v={title:p.name.slice(0,120),html:p.files['index.html']||'',css:p.files['style.css']||'',js:p.files['script.js']||''};s=r.data?await db.from('published_pages').update(v).eq('slug',r.data.slug):await db.from('published_pages').insert({...v,project_id:String(p.id)})}
   if(s.error)throw Error('publication impossible')}}
 else if(['modifier','calculer','retirer'].includes(a.do)){const i=(state.records||[]).findIndex(x=>x.name===t);if(i<0)throw Error('ligne « '+t+' » introuvable');const r=state.records[i],v=(a.value||'').replaceAll('{nom}',nom||'');
  if(a.do==='retirer')state.records.splice(i,1);
  else if(a.do==='modifier')r.value=v;
  else{const x=nombre(r.value),y=nombre(v);if(isNaN(x)||isNaN(y))throw Error('valeur non numérique');r.value=String(Math.round((x+y)*100)/100)}
  if(a.do!=='retirer')r.updatedAt=now;saveState()}
 else if(a.do==='pourcent'){const m=Math.round(dernierMontant*Number(a.amount))/100;if(!(m>0))throw Error('aucun montant déclencheur');ajouter('revenues',{id,auto:true,type:'depense',amount:m,date:new Date().toLocaleDateString('fr-FR'),label:t||f.name})}
 else if(a.do==='csv_base')csv('base',[['Nom','Valeur','Projet'],...(state.records||[]).map(r=>[r.name,r.value,r.project])]);
 else if(a.do==='csv_argent')csv('revenus',[['Date','Type','Montant','Libellé'],...(state.revenues||[]).map(r=>[r.date,r.type,r.amount,r.label])]);
 else if(a.do==='imprimer')window.print();
 else if(a.do==='lancer'){const x=(state.flows||[]).find(y=>y.id===a.autre);if(!x||x.id===f.id||profondeur>2)throw Error('automatisation introuvable ou en boucle');profondeur++;try{await executer(x,nom)}finally{profondeur--}}
 else if(a.do==='projet')ajouter('projects',{id,auto:true,name:t,type:'Site web',updated:Date.now(),files:{'index.html':'<main><h1>'+escapeHTML(t)+'</h1></main>','style.css':'','script.js':''}});
 else if(a.do==='donnee')ajouter('records',{id,auto:true,name:t,value:(a.value||'').replaceAll('{nom}',nom||''),project:'',createdAt:now,updatedAt:now},false);
 else if(a.do==='gain'||a.do==='depense')ajouter('revenues',{id,auto:true,type:a.do,amount:Number(a.amount),date:new Date().toLocaleDateString('fr-FR'),label:t||f.name});
 else if(a.do==='page')go(a.page);
 else if(a.do==='attendre')await new Promise(r=>setTimeout(r,Math.min(60,Number(a.seconds)||1)*1000));
 else if(a.do==='tache'){const r=await orbitSupabase?.from('team_items').insert({team_id:a.team,kind:'task',title:t.slice(0,120)});if(!r||r.error)throw Error('tâche non ajoutée (êtes-vous connecté ?)')}
 else if(a.do==='export'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(state,(k,v)=>k==='webhook'?'':v,2)],{type:'application/json'}));l.download='orbit-'+now.slice(0,10)+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)}
 else if(a.do==='discord'){if(!hook.test(a.webhook))throw Error('adresse Discord invalide');
  const r=await fetch(a.webhook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:t.slice(0,1900),allowed_mentions:{parse:['users']}})});if(!r.ok)throw Error('Discord a refusé le message')}
 else if(a.do==='web'){if(!/^https:\/\//.test(a.webhook))throw Error('adresse invalide');
  await fetch(a.webhook,{method:'POST',mode:'no-cors',body:JSON.stringify({text:t,automatisation:f.name,date:now})})}
}
async function executer(f,contexte){
 let resultat='Fait',n=0;
 try{for(const a of etapes(f)){n++;await etape(a,contexte,f)}
  if(etapes(f).some(a=>a.do==='web'))resultat='Fait (réception par le service externe non vérifiée)';
 }catch(e){resultat='Échec à l’étape '+n+' : '+(e.message||'action impossible')}
 f.history=[{at:Date.now(),resultat},...(f.history||[])].slice(0,5);
 saveState();renderAll();
 if(resultat.startsWith('Échec'))toast(f.name+' : '+resultat);
}
const declencher=(quand,nom,si)=>(state.flows||[]).filter(f=>f.v===2&&f.active&&f.when===quand&&(!si||si(f))).forEach((f,i)=>setTimeout(()=>executer(f,nom),300+i*400));
const sauver=window.saveState, dessiner=window.renderAll;
window.saveState=function(){
 sauver.apply(this,arguments);
 const neuf={},parti={};for(const k in CLES){const l=state[CLES[k]]||[],n=l.filter(x=>!vus[k].has(x.id)),ids=new Set(l.map(x=>x.id)),d=[...vus[k]].filter(i=>!ids.has(i));
  neuf[k]=n.length===1&&l.length===vus[k].size+1&&!n[0].auto?n[0]:null;parti[k]=d.length===1&&l.length===vus[k].size-1}
 const modif=(state.records||[]).filter(r=>vus.val.has(r.id)&&vus.val.get(r.id)[0]!==r.name+'|'+r.value), ancienSolde=vus.solde, anciennes=vus.val;
 photo();
 if(neuf.projet)declencher('projet',neuf.projet.name);
 if(parti.projet)declencher('projet_suppr','');
 if(neuf.rev){dernierMontant=Number(neuf.rev.amount)||0;declencher(neuf.rev.type==='gain'?'gain':'depense',neuf.rev.label);declencher('transaction',neuf.rev.label)}
 if(neuf.rec)declencher('donnee',neuf.rec.name);
 if(parti.rec)declencher('donnee_suppr','');
 if(modif.length===1){const r=modif[0];declencher('donnee_modif',r.name);declencher('valeur',r.name,f=>passeSous(nombre(anciennes.get(r.id)[1]),nombre(r.value),Number(f.param)))}
 if(neuf.fac)declencher('facture',neuf.fac.number);
 const solde=soldeActuel();if(solde<ancienSolde)declencher('solde','',f=>passeSous(ancienSolde,solde,Number(f.param)));
};
window.renderAll=function(){dessiner.apply(this,arguments);photo();liste()};
const options=(o,v)=>Object.entries(o).map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('');
z.innerHTML=`<h1>Automatisations</h1><p class="small">Choisissez un déclencheur, puis enchaînez les actions de votre choix. Elles fonctionnent pendant que l’application est ouverte.</p>
<form class="card"><h3 data-titre></h3><label>Nom</label><input name="nom" maxlength="60" required placeholder="Ex. : Préparer un nouveau client">
<label>Quand l’exécuter ?</label><select name="quand">${options(QUAND)}</select><div data-param></div>
<div data-etapes></div><div class="b"><button type="button" class="btn" data-plus>＋ Ajouter une étape</button></div>
<p class="small">Dans vos textes : {nom}, {montant}, {solde}, {date} et {heure} sont remplacés automatiquement.</p>
<div class="b"><button class="btn primary" data-ok></button><button type="button" class="btn" data-annuler>Annuler</button></div></form><div data-liste></div>`;
const f=z.querySelector('form'), L=z.querySelector('[data-liste]'), P=z.querySelector('[data-etapes]');
let brouillon=[{do:'message'}], edition=null, equipes=[];
function parametre(v){const c=PARAM[f.quand.value],d=f.querySelector('[data-param]');d.innerHTML=!c?'':`<label>${c[0]}</label>`+(c[1]==='jour'?`<select name="param">${options(JOURS,String(v??c[2]))}</select>`:`<input name="param" type="${c[1]}" value="${v??c[2]}" required ${c[1]==='number'?'min="1" step="any"':''}>`)}
function champ(c,a,i){const [k,nom,type,requis,liste_]=c, v=E(String(a[k]??'')).replace(/"/g,'&quot;'), at=`data-k="${k}" data-i="${i}" ${requis?'required':''}`;
 const choisir_=o=>`<select ${at}>${options(o,a[k])}</select>`;
 const c2=type==='liste'?choisir_(liste_)
 :type==='projet'?choisir_(Object.fromEntries((state.projects||[]).map(p=>[String(p.id),E(p.name)])))
 :type==='auto'?choisir_(Object.fromEntries((state.flows||[]).filter(x=>x.v===2&&x.id!==edition).map(x=>[x.id,E(x.name)])))
 :type==='textarea'?`<textarea ${at} rows="2" maxlength="500">${v}</textarea>`
 :type==='page'?`<select ${at}>${options(PAGES,a[k])}</select>`
 :type==='team'?`<select ${at}>${equipes.length?options(Object.fromEntries(equipes.map(t=>[t.id,E(t.name)])),a[k]):'<option value="">Créez d’abord une équipe</option>'}</select>`
 :`<input ${at} type="${type}" value="${v}" autocomplete="off" ${type==='number'?'min="0.01" step="0.01"':''}>`;
 return `<label>${nom}</label>${c2}`}
function dessin(){
 P.innerHTML=brouillon.map((a,i)=>`<div class="card"><label>Étape ${i+1}</label><select data-type="${i}">${Object.entries(GROUPES).map(([g,l])=>`<optgroup label="${g}">${options(Object.fromEntries(l.map(k=>[k,A[k][0]])),a.do)}</optgroup>`).join('')}</select>${A[a.do][1].map(c=>champ(c,a,i)).join('')}${brouillon.length>1?`<div class="b"><button type="button" class="btn" data-moins="${i}">Retirer l’étape</button></div>`:''}</div>`).join('');
 P.querySelectorAll('select[data-k]').forEach(s=>brouillon[s.dataset.i][s.dataset.k]=s.value);
 f.querySelector('[data-titre]').textContent=edition?'Modifier l’automatisation':'Nouvelle automatisation';
 f.querySelector('[data-ok]').textContent=edition?'Enregistrer':'Créer';f.querySelector('[data-annuler]').hidden=!edition;
}
function vider(){edition=null;brouillon=[{do:'message'}];f.reset();parametre();dessin()}
f.quand.addEventListener('change',()=>parametre());
async function chargerEquipes(){try{const r=await orbitSupabase?.from('teams').select('id,name');equipes=r?.data||[];dessin()}catch(e){}}
P.addEventListener('input',e=>{const d=e.target.dataset;if(d.k)brouillon[d.i][d.k]=e.target.value});
P.addEventListener('change',e=>{const d=e.target.dataset;if(d.type!==undefined){brouillon[d.type]={do:e.target.value};dessin()}else if(d.k)brouillon[d.i][d.k]=e.target.value});
f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.plus!==undefined){if(brouillon.length<8){brouillon.push({do:'message'});dessin()}}
 if(b.dataset.moins!==undefined){brouillon.splice(+b.dataset.moins,1);dessin()}
 if(b.dataset.annuler!==undefined)vider()});
function liste(){
 L.innerHTML=(state.flows||[]).map((x,i)=>x.v===2?`<div class="card"><h3>${E(x.name)}${x.active?'':' (en pause)'}</h3><p>${QUAND[x.when]}${x.param?' : '+E(x.when==='semaine'?JOURS[x.param]:x.param):''}</p><p class="small">${etapes(x).map((a,n)=>(n+1)+'. '+A[a.do][0]).join(' → ')}</p>${x.history?.[0]?`<p class="small">Dernière exécution : ${new Date(x.history[0].at).toLocaleString('fr-FR')} · ${E(x.history[0].resultat)}</p>`:''}<div class="b"><button class="btn primary" data-a="run" data-i="${i}">Exécuter</button><button class="btn" data-a="edit" data-i="${i}">Modifier</button><button class="btn" data-a="pause" data-i="${i}">${x.active?'Mettre en pause':'Activer'}</button><button class="btn" data-a="del" data-i="${i}">Supprimer</button></div></div>`
 :`<div class="card"><h3>${E(x.name||'Ancienne automatisation')}</h3><p class="small">Ancien format, sans action réelle. Recréez-la avec le formulaire.</p><div class="b"><button class="btn" data-a="del" data-i="${i}">Supprimer</button></div></div>`).join('')||'<p class="small">Aucune automatisation pour le moment.</p>';
}
f.onsubmit=e=>{e.preventDefault();
 if(brouillon.some(a=>a.do==='discord'&&!hook.test((a.webhook||'').trim()))){toast('Collez une adresse de webhook Discord valide.');return}
 if(brouillon.some(a=>a.do==='web'&&!/^https:\/\//.test((a.webhook||'').trim()))){toast('L’adresse doit commencer par https://');return}
 const id=edition||uid(), v={id,v:2,name:f.nom.value.trim(),when:f.quand.value,trigger:QUAND[f.quand.value],param:f.param?.value||'',steps:brouillon.map(a=>({...a})),active:true,history:[]};
 state.flows=state.flows||[];const i=state.flows.findIndex(x=>x.id===id);
 if(i<0)state.flows.push(v);else state.flows[i]={...v,history:state.flows[i].history};
 saveState();if(!state.flows.some(x=>x.id===id))return;
 const m=edition?'Automatisation modifiée.':'Automatisation créée.';vider();renderAll();toast(m)};
L.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i, x=state.flows[i];
 if(b.dataset.a==='run'){executer(x,'test');return}
 if(b.dataset.a==='edit'){edition=x.id;brouillon=etapes(x).map(a=>({...a}));f.nom.value=x.name;f.quand.value=x.when;parametre(x.param);dessin();f.scrollIntoView({behavior:'smooth'});return}
 if(b.dataset.a==='pause')x.active=!x.active;
 else{if(!b.dataset.sur){b.dataset.sur=1;b.textContent='Confirmer ?';return}state.flows.splice(i,1)}
 saveState();renderAll()};
new MutationObserver(()=>{if(page.classList.contains('active'))chargerEquipes()}).observe(page,{attributes:true,attributeFilter:['class']});
window.addEventListener('online',()=>declencher('enligne',''));
window.addEventListener('orbit-publie',e=>declencher('publie',e.detail));
function horloge(){const d=new Date(),jour=d.toLocaleDateString('fr-FR'),h=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 (state.flows||[]).filter(x=>x.v===2&&x.active).forEach(x=>{let du=false,cle=jour;
  if(x.when==='heure')du=h>=x.param;
  else if(x.when==='semaine')du=d.getDay()===Number(x.param);
  else if(x.when==='mois'){du=true;cle=jour.slice(3)}
  else if(x.when==='intervalle'){const m=Math.max(1,Number(x.param)||30);du=true;cle=String(Math.floor(Date.now()/(m*60000)))}
  if(du&&x.lastRun!==cle){x.lastRun=cle;executer(x,jour)}})}
setInterval(horloge,30000);setTimeout(horloge,4500);
setTimeout(()=>{declencher('ouverture','');const jour=new Date().toLocaleDateString('fr-FR');
 (state.flows||[]).filter(x=>x.v===2&&x.active&&x.when==='jour'&&x.lastDay!==jour).forEach(x=>{x.lastDay=jour;executer(x,jour)})},4000);
window.addFlow=()=>{go('automations');setTimeout(()=>{f.scrollIntoView({behavior:'smooth'});f.nom.focus()},60)};
photo();dessin();liste();
})();
