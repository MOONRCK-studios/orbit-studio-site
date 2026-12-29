/* Interface : remplace les faux caractères gras (𝗔𝗯𝗰) par du texte normal, puis met les automatisations en deux colonnes. */
(function(){
const faux=/[\u{1D400}-\u{1D7FF}]+/gu;
const nettoyer=racine=>{const w=document.createTreeWalker(racine,4);let n;while(n=w.nextNode()){if(n.parentElement?.closest('textarea,pre,code,script,style,#builderCanvas'))continue;const v=n.nodeValue.replace(faux,m=>m.normalize('NFKC'));if(v!==n.nodeValue)n.nodeValue=v}};
nettoyer(document.body);
new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(x=>{if(x.nodeType===1)nettoyer(x)}))).observe(document.body,{childList:true,subtree:true});
const au=document.getElementById('au'), form=au?.querySelector('form'), liste=au?.querySelector('[data-liste]');
if(form&&liste){const c=document.createElement('div');c.className='cols';form.before(c);c.append(form,liste)}
})();
;

/* Tutoriels guidés : base de données, déploiements, automatisations. */
(function(){
const q=s=>document.querySelector(s);
const mettre=(sel,v,ev='input')=>{const e=q(sel);if(!e)return;e.value=v;e.dispatchEvent(new Event(ev,{bubbles:true}))};
const auto=(nom,quand,type,champs)=>[
 {s:'#au [name=nom]',t:'Une automatisation a un nom. J’ai rempli un exemple, vous pouvez le changer.',av:()=>{q('#au [data-annuler]')?.click();mettre('#au [name=nom]',nom)}},
 {s:'#au [name=quand]',t:'Ici, vous choisissez quand elle s’exécute.',av:()=>mettre('#au [name=quand]',quand,'change')},
 {s:'#au [data-type="0"]',t:'Puis ce qu’elle fait. Complétez les champs en dessous si besoin.',av:()=>{mettre('#au [data-type="0"]',type,'change');for(const k in champs)mettre(`#au [data-k=${k}]`,champs[k])}},
 {s:'#au [data-ok]',t:'Appuyez sur « Créer » pour l’activer. Vous pourrez la modifier ou la supprimer.'}];
const T={
database:{'Ajouter ma première donnée':[
 {s:'#database .row .btn.primary',t:'La base sert à garder des listes : clients, produits, idées. Ce bouton ajoute une ligne.'},
 {s:'#recordName',t:'Donnez un nom, par exemple « Marie Dupont ».',av:()=>addData()},
 {s:'#recordValue',t:'Ajoutez l’information à retenir, par exemple un e-mail ou une quantité.'},
 {s:'#recordSubmit',t:'Validez pour l’ajouter à votre liste.'}],
 'Partir d’un exemple':[{s:'.tu-ex',t:'Choisissez un exemple : trois lignes fictives sont ajoutées.'},{s:'#database .table-wrap',t:'Elles apparaissent ici. Vous pouvez les modifier ou les supprimer.'}]},
deployments:{'Mettre une page en ligne':[
 {s:'#deployments select',t:'Choisissez le projet à publier. Si la liste n’apparaît pas, connectez-vous et créez un projet.'},
 {s:'#deployments [data-a=pub]',t:'Ce bouton met la page en ligne. Elle sera visible par toute personne ayant le lien : aucune information privée.'},
 {s:'#deployments',t:'Après publication, le lien s’affiche sur cette page. Copiez-le pour le partager.'}],
 'Mettre à jour ou retirer':[
 {s:'#deployments [data-a=pub]',t:'Après une modification, publiez à nouveau le même projet : le lien ne change pas.'},
 {s:'#deployments [data-a=retirer]',t:'« Retirer de la ligne » coupe le lien. Ce bouton apparaît une fois une page publiée.'}]},
automations:{'5 € à chaque nouveau projet':auto('5 € par projet','projet','gain',{amount:'5',text:'Projet {nom}'}),
 'Un rappel chaque jour':auto('Rappel du jour','jour','message',{text:'Vérifier mes projets'}),
 'Remplir ma base toute seule':auto('Suivre mes projets','projet','donnee',{text:'{nom}',value:'À faire'})}};
const un=(nom,pas)=>({[nom]:pas.map(([s,t])=>({s,t}))});
Object.assign(T,{dashboard:un('Découvrir le tableau de bord',[['#dashboard','Ici, vous voyez vos projets et votre activité d’un coup d’œil.'],['#dashboard .btn.primary','Ce bouton vous emmène créer dans le Studio.']]),
projects:un('Créer un projet',[['#projects .btn.primary','Commencez par créer un projet.'],['#projects','Vos projets apparaissent ici. Ouvrez-en un pour le modifier.']]),
studio:un('Modifier ma page',[['#studio','Ouvrez un projet, puis choisissez « Code » ou « Visuel » en haut.'],['#vx iframe','En mode Visuel, touchez un élément de la page.'],['#vx .p','Modifiez son texte, sa taille ou ses couleurs ici.'],['#vx [data-ajout]','Ajoutez un titre, un bouton ou une image.']]),
ai:un('Parler à l’assistant',[['#ai','Écrivez votre idée ou votre question, puis envoyez.']]),
revenues:un('Noter un gain ou une dépense',[['#revenues .btn.primary','Ajoutez une transaction.'],['#revenues','Votre historique s’affiche ici.']]),
analytics:un('Lire ma courbe',[['#analytics .card:last-child','La courbe monte avec un gain et descend avec une dépense.']]),
team:un('Travailler à plusieurs',[['#tm [data-f=creer]','Créez votre équipe.'],['#tm [data-f=joindre]','Ou rejoignez-en une avec un code.']]),
extensions:un('Installer une extension',[['#mx select','Choisissez un projet.'],['#mx [data-id]','Installez une extension. Vous pourrez la retirer.']]),
store:un('Utiliser la boutique',[['#bq .f','Filtrez les produits gratuits ou payants.'],['#bq [data-id]','Un modèle gratuit crée un nouveau projet.']]),
billing:un('Faire une facture',[['#billing .btn.primary','Créez une facture, puis vérifiez les informations.']])});
let bulle=null,cible=null;
function fin(){bulle?.remove();bulle=null;cible?.classList.remove('tu-cible');cible=null}
function jouer(pas,i=0){
 fin();if(i>=pas.length)return;const p=pas[i];p.av?.();
 setTimeout(()=>{fin();cible=q(p.s);const vu=cible&&cible.offsetParent!==null;
  if(vu){cible.classList.add('tu-cible');cible.scrollIntoView({block:'center',behavior:'smooth'})}
  bulle=document.createElement('div');bulle.id='tu-bulle';bulle.setAttribute('role','dialog');
  if(vu&&p.s.startsWith('#record'))bulle.className='haut';
  bulle.innerHTML=`<small>Étape ${i+1} sur ${pas.length}</small><p>${p.t}</p><div class="b"><button class="btn primary" data-s>${i+1<pas.length?'Suivant':'Terminer'}</button><button class="btn" data-x>Quitter</button></div>`;
  document.body.append(bulle);
  bulle.querySelector('[data-s]').onclick=()=>jouer(pas,i+1);bulle.querySelector('[data-x]').onclick=fin},120)
}
/* bouton « Besoin d'aide ? » en bas de l'écran, seulement sur les onglets qui ont un tutoriel */
const aide=document.createElement('button'),menu=document.createElement('div');
aide.id='tu-aide';aide.textContent='Besoin d’aide ?';aide.hidden=true;
menu.id='tu-menu';menu.hidden=true;document.body.append(menu,aide);
let onglet=null;
function suivre(){
 const actif=Object.keys(T).find(id=>document.getElementById(id)?.classList.contains('active'))||null;
 if(actif!==onglet){onglet=actif;menu.hidden=true;fin()}
 aide.hidden=!onglet||!!bulle;
}
aide.onclick=()=>{menu.hidden=!menu.hidden;menu.innerHTML='<b>Quel tutoriel ?</b>'+Object.keys(T[onglet]).map((n,i)=>`<button class="btn" data-t="${i}">${n}</button>`).join('')};
menu.onclick=e=>{const b=e.target.closest('button');if(!b)return;menu.hidden=true;jouer(Object.values(T[onglet])[b.dataset.t])};
new MutationObserver(suivre).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
suivre();
/* base de données : textes plus simples et exemples */
const db=document.getElementById('database');
if(db){const p=db.querySelector('.row p');if(p)p.textContent='Gardez vos listes au même endroit : clients, produits, idées.';
 const h=db.querySelector('.section-head h2');if(h)h.textContent='Mes données';const pill=db.querySelector('.section-head .pill');if(pill)pill.style.setProperty('display','none','important');
 const EX={'Contacts clients':[['Marie (exemple)','marie@exemple.com'],['Lucas (exemple)','lucas@exemple.com'],['Inès (exemple)','ines@exemple.com']],'Stock':[['Bougies (exemple)','12'],['Savons (exemple)','30'],['Affiches (exemple)','5']],'Idées':[['Idée (exemple)','Page de réservation'],['Idée (exemple)','Carte cadeau'],['Idée (exemple)','Blog']]};
 const d=document.createElement('div');d.className='tu-ex';d.style.marginBottom='14px';
 d.innerHTML='<span class="small" style="flex-basis:100%">Démarrer avec un exemple :</span>'+Object.keys(EX).map(k=>`<button class="btn" data-ex="${k}">${k}</button>`).join('');
 d.onclick=e=>{const k=e.target.closest('button')?.dataset.ex;if(!k)return;const now=new Date().toISOString();state.records=state.records||[];
  EX[k].forEach(([name,value],i)=>state.records.push({id:Date.now()+i,name,value,project:'',createdAt:now,updatedAt:now}));saveState();renderAll();toast('Exemple ajouté.')};
 db.querySelector('.section-head')?.before(d)}
const dp=document.querySelector('#deployments .row p');if(dp)dp.textContent='Mettez vos pages en ligne et partagez leur lien.';
})();
;

/* Éditeur visuel libre : n'importe quel élément, tous les réglages. Les scripts de la page sont conservés mais jamais exécutés ici. */
(function(){
const hote=document.getElementById('orbitBuilder'); if(!hote)return;
const vx=document.createElement('div');vx.id='vx';hote.append(vx);
const E=s=>escapeHTML(String(s??'')).replace(/"/g,'&quot;');
const AJ={'Titre':'<h2>Nouveau titre</h2>','Paragraphe':'<p>Votre texte.</p>','Bouton':'<a href="#" style="display:inline-block;padding:12px 22px;border-radius:24px;background:#8755ff;color:#fff;text-decoration:none">Bouton</a>','Lien':'<a href="#">Lien</a>','Image':'<img alt="" style="max-width:100%" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27600%27 height=%27340%27%3E%3Crect width=%27100%25%27 height=%27100%25%27 fill=%27%23bbb%27/%3E%3C/svg%3E">','Section':'<section style="padding:32px"><h2>Section</h2><p>Votre texte.</p></section>','Bloc vide':'<div style="padding:20px;min-height:60px"></div>','Deux colonnes':'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px"><div><p>Colonne 1</p></div><div><p>Colonne 2</p></div></div>','Liste':'<ul><li>Élément</li><li>Élément</li></ul>','Séparateur':'<hr>','Champ de saisie':'<input placeholder="Votre réponse">'};
const G={'Texte':[['fontFamily','Police',['','system-ui, sans-serif','Georgia, serif','"Trebuchet MS", sans-serif','Verdana, sans-serif','"Courier New", monospace','Impact, sans-serif']],['fontSize','Taille (ex. 24px)'],['fontWeight','Épaisseur',['','300','400','600','700','900']],['fontStyle','Style',['','normal','italic']],['textAlign','Alignement',['','left','center','right','justify']],['color','Couleur','color'],['lineHeight','Interligne (ex. 1.5)'],['letterSpacing','Espacement des lettres']],
'Fond':[['backgroundColor','Couleur du fond','color'],['backgroundImage','Dégradé ou image CSS'],['backgroundSize','Taille de l’image',['','cover','contain','auto']]],
'Taille et espaces':[['width','Largeur'],['maxWidth','Largeur maximale'],['height','Hauteur'],['padding','Marge intérieure (ex. 16px 24px)'],['margin','Marge extérieure (ex. 0 auto)']],
'Disposition':[['display','Affichage',['','block','inline-block','flex','grid','none']],['flexDirection','Sens (flex)',['','row','column']],['gridTemplateColumns','Colonnes (grid, ex. 1fr 1fr)'],['gap','Écart'],['justifyContent','Répartition',['','flex-start','center','flex-end','space-between']],['alignItems','Alignement',['','stretch','flex-start','center','flex-end']]],
'Bordure et effets':[['border','Bordure (ex. 2px solid #8755ff)'],['borderRadius','Arrondi'],['boxShadow','Ombre (ex. 0 8px 24px #0004)'],['opacity','Opacité (0 à 1)']]};
let fr=null,sel=null,pid=null,hist=[],futur=[],etroit=false,ouverts=new Set();
const doc=()=>fr.contentDocument, projet=()=>currentProject();
const instantane=()=>({h:projet().files['index.html']||'',c:projet().files['style.css']||''});
function serialiser(){
 const src=projet().files['index.html']||'', r=doc().documentElement.cloneNode(true);
 r.querySelectorAll('[data-orbit]').forEach(e=>e.remove());r.querySelectorAll('[data-orbit-sel]').forEach(e=>e.removeAttribute('data-orbit-sel'));r.removeAttribute('data-orbit-sel');
 r.querySelectorAll('[contenteditable=plaintext-only]').forEach(e=>e.removeAttribute('contenteditable'));
 return /<!doctype|<html[\s>]/i.test(src)?'<!DOCTYPE html>\n'+r.outerHTML:r.querySelector('head').innerHTML+r.querySelector('body').innerHTML;
}
function ecrire(v){const p=projet();p.files['index.html']=v.h;p.files['style.css']=v.c;p.updated=Date.now();saveState();if(currentFile==='index.html')$("codeEditor").value=v.h;if(currentFile==='style.css')$("codeEditor").value=v.c;runPreview()}
function valider(css){const avant=instantane(), apres={h:serialiser(),c:css??avant.c};if(avant.h===apres.h&&avant.c===apres.c)return;hist.push(avant);if(hist.length>40)hist.shift();futur=[];ecrire(apres)}
function choisir(e){doc().querySelectorAll('[data-orbit-sel]').forEach(x=>x.removeAttribute('data-orbit-sel'));sel=e&&doc().body.contains(e)?e:null;sel?.setAttribute('data-orbit-sel','');panneau()}
function charger(){
 const p=projet();if(!p){vx.innerHTML='<p>Créez ou ouvrez un projet.</p>';return}
 if(pid!==p.id){pid=p.id;hist=[];futur=[]}
 vx.innerHTML=`<div class="t"><button class="btn" data-a="undo" aria-label="Annuler">↶ Annuler</button><button class="btn" data-a="redo" aria-label="Rétablir">↷</button><select data-ajout aria-label="Ajouter un élément"><option value="">＋ Ajouter</option>${['Titre','Paragraphe','Bouton','Image','Section','Deux colonnes'].map(k=>`<option>${k}</option>`).join('')}</select><button class="btn" data-a="page">Fond de page</button></div><div class="g"><iframe title="Éditeur visuel" sandbox="allow-same-origin allow-scripts"></iframe><div class="p card"></div></div>`;
 fr=vx.querySelector('iframe');fr.style.maxWidth=etroit?'390px':'';sel=null;
 const d=new DOMParser().parseFromString(p.files['index.html']||'','text/html');
 const meta=d.createElement('meta');meta.dataset.orbit=1;meta.httpEquiv='Content-Security-Policy';meta.content="script-src 'none'; form-action 'none'";d.head.prepend(meta);
 const css=d.createElement('style');css.dataset.orbit='css';css.textContent=p.files['style.css']||'';d.head.append(css);
 const aide=d.createElement('style');aide.dataset.orbit=1;aide.textContent='[data-orbit-sel]{outline:3px solid #8755ff!important;outline-offset:-1px}body{min-height:100vh}';d.head.append(aide);
 fr.onload=()=>{const x=doc();
  x.addEventListener('click',e=>{e.preventDefault();if(e.target.isContentEditable)return;choisir(e.target.closest('svg')||(e.target===x.documentElement?x.body:e.target))},true);
  x.addEventListener('submit',e=>e.preventDefault(),true);
  x.addEventListener('dblclick',e=>{const t=e.target;if(t===x.body||t.children.length>0&&![...t.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;t.setAttribute('contenteditable','plaintext-only');t.focus();t.addEventListener('blur',()=>{t.removeAttribute('contenteditable');valider();panneau()},{once:true})});
  panneau()};
 fr.srcdoc='<!DOCTYPE html>'+d.documentElement.outerHTML;
}
const hex=c=>{const m=(c||'').match(/\d+(\.\d+)?/g);return m?'#'+m.slice(0,3).map(n=>Math.round(n).toString(16).padStart(2,'0')).join(''):'#000000'};
const textes=n=>{const w=doc().createTreeWalker(n,4),l=[];let t;while((t=w.nextNode())&&l.length<30)if(t.textContent.trim()&&!t.parentElement.closest('script,style'))l.push(t);return l};
function panneau(){
 const P=vx.querySelector('.p');if(!P||!fr.contentDocument?.body)return;
 if(!sel){P.innerHTML='<p>Touchez un élément de la page pour le modifier.</p>';return}
 const cs=fr.contentWindow.getComputedStyle(sel), page=sel===doc().body;
 const bloc=(n,c)=>`<details data-d="${n}" ${ouverts.has(n)?'open':''}><summary>${n}</summary>${c}</details>`;
 const champ=([k,nom,t])=>{const v=sel.style[k];
  if(Array.isArray(t))return `<label>${nom}</label><select data-c="${k}">${[...new Set([...t,v])].map(o=>`<option value="${E(o)}" ${o===v?'selected':''}>${E(o||'Par défaut')}</option>`).join('')}</select>`;
  if(t==='color')return `<label>${nom}</label><input type="color" data-c="${k}" value="${hex(cs[k])}">`;
  return `<label>${nom}</label><input data-c="${k}" value="${E(v)}" placeholder="${E(String(cs[k]).slice(0,40))}">`};
 const at=(a,n)=>`<label>${n}</label><input data-at="${a}" value="${E(sel.getAttribute(a))}">`;
 const choix=(nom,k,l)=>`<label>${nom}</label><div class="c">${l.map(([t,v])=>`<button class="btn ${sel.style[k]===v?'primary':''}" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
 const txt=page?[]:textes(sel);
 let h=txt.map((t,i)=>`<label>${txt.length>1?'Texte '+(i+1):'Texte'}</label><textarea rows="2" data-tx="${i}">${E(t.textContent.trim())}</textarea>`).join('');
 if(sel.matches('a'))h+=at('href','Lien');
 if(sel.matches('img'))h+='<label>Changer la photo</label><input type="file" accept="image/*" data-img="src">';
 if(txt.length)h+=choix('Taille','fontSize',[['Petit','14px'],['Normal',''],['Grand','26px'],['Très grand','44px']])+choix('Alignement','textAlign',[['Gauche','left'],['Centre','center'],['Droite','right']]);
 h+='<div class="d">'+(sel.matches('img')?'':champ(['color','Couleur du texte','color'])+'')+champ(['backgroundColor','Couleur du fond','color'])+'</div>';
 if(!page&&!sel.matches('img')&&sel.matches('div,section,header,footer'))h+='<label>Photo de fond</label><input type="file" accept="image/*" data-img="fond">';
 if(!page)h+='<div class="c" style="margin-top:12px"><button class="btn" data-a="up">↑ Monter</button><button class="btn" data-a="down">↓ Descendre</button><button class="btn" data-a="dup">Dupliquer</button><button class="btn" data-a="del">Supprimer</button></div>';
 h+=bloc('Plus d’options',(page?'':'<div class="c" style="margin-top:8px"><button class="btn" data-a="parent">Sélectionner le bloc autour</button></div>')+Object.values(G).flat().filter(c=>!['color','backgroundColor','textAlign','fontSize'].includes(c[0])).map(champ).join('')+champ(['fontSize','Taille exacte (ex. 30px)'])+(sel.matches('img')?at('alt','Description de l’image')+at('src','Adresse de l’image'):'')+`<label>Styles CSS</label><textarea rows="2" data-at="style">${E(sel.getAttribute('style'))}</textarea>${page?'':`<label>Code HTML</label><textarea rows="4" data-html>${E(sel.outerHTML.replace(' data-orbit-sel=""',''))}</textarea>`}<label>style.css</label><textarea rows="4" data-css>${E(projet().files['style.css'])}</textarea>`);
 P.innerHTML=h;
}
function photo(file,fini){const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);const u=c.toDataURL('image/jpeg',.72);if(u.length>150000)toast('Photo lourde : la publication de la page pourrait être refusée.');fini(u)};i.onerror=()=>toast('Image illisible.');i.src=URL.createObjectURL(file)}
vx.addEventListener('toggle',e=>{const n=e.target.dataset?.d;if(n)e.target.open?ouverts.add(n):ouverts.delete(n)},true);
vx.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.ajout!==undefined){if(!t.value)return;const m=doc().createElement('template');m.innerHTML=AJ[t.value];const n=m.content.firstElementChild;t.value='';
  if(!sel||sel===doc().body)(doc().querySelector('main')||doc().body).append(n);else if(sel.matches('main,section,div,article,header,footer,nav,form'))sel.append(n);else sel.after(n);valider();choisir(n);n.scrollIntoView({block:'nearest'});return}
 if(!sel)return;
 if(d.c){sel.style[d.c]=t.value;valider()}
 else if(d.tx!==undefined){textes(sel)[d.tx].textContent=t.value;valider()}
 else if(d.at){if(/^\s*javascript:/i.test(t.value))return;t.value?sel.setAttribute(d.at,t.value):sel.removeAttribute(d.at);valider()}
 else if(d.html!==undefined){const m=doc().createElement('template');m.innerHTML=t.value;const n=m.content.firstElementChild;if(!n){toast('Code HTML vide ou invalide.');return}sel.replaceWith(m.content);valider();choisir(n);return}
 else if(d.css!==undefined){doc().querySelector('[data-orbit=css]').textContent=t.value;valider(t.value)}
 else if(d.img&&t.files[0]){const cible=sel;photo(t.files[0],u=>{if(d.img==='src')cible.setAttribute('src',u);else{cible.style.backgroundImage=`url("${u}")`;cible.style.backgroundSize='cover'}valider();panneau()});return}
 else return;
 panneau()});
vx.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 
 if(a==='undo'||a==='redo'){const de=a==='undo'?hist:futur, vers=a==='undo'?futur:hist;if(!de.length){toast(a==='undo'?'Rien à annuler.':'Rien à rétablir.');return}vers.push(instantane());ecrire(de.pop());charger();return}
 if(a==='largeur'){etroit=!etroit;fr.style.maxWidth=etroit?'390px':'';b.textContent=etroit?'Vue ordinateur':'Vue téléphone';return}
 if(a==='page'){choisir(doc().body);return}
 if(b.dataset.k){sel.style[b.dataset.k]=b.dataset.v;valider();panneau();return}
 if(a==='parent'){choisir(sel.parentElement);return}
 if(!sel||sel===doc().body)return;
 if(a==='up'&&sel.previousElementSibling)sel.previousElementSibling.before(sel);
 else if(a==='down'&&sel.nextElementSibling)sel.nextElementSibling.after(sel);
 else if(a==='dup'){const c=sel.cloneNode(true);c.removeAttribute('id');sel.after(c);valider();choisir(c);return}
 else if(a==='del'){sel.remove();sel=null}
 else return;
 valider();panneau()});
window.builderRefresh=charger;
window.builderSave=()=>{if(fr?.contentDocument?.body)valider();toast('Page enregistrée.')};
})();
