# ORBIT Studio : revue du code, sécurité et mise en route

## Ce qui a été fait
- **Découpage** : `studio.html` (structure), `css/studio.css` et 9 fichiers `js/`. Aucune logique modifiée, ordre de chargement identique, chaque fichier passe `node --check`.
- **Site vitrine** (`index.html`) : menu mobile, FAQ, accessibilité, tarifs alignés sur ceux de l'application (Free 0 € / Premium 19,99 € / Ultimate 39,99 €), tous les boutons mènent à `studio.html` ou `demo.html`.
- **login.html / signup.html / dashboard.html** étaient des pages factices (« la connexion réelle sera disponible… ») : elles redirigent maintenant vers `studio.html`, qui contient la vraie connexion.
- **vercel.json** : en-têtes de sécurité (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- **Vrai assistant IA** : `js/assistant.js` + fonction serveur `supabase/functions/orbit-assistant`.
  La clé API reste côté serveur ; si l'utilisateur est hors ligne ou si le service échoue, l'ancien assistant local prend le relais.
- **Sécurité base de données** : `supabase/schema.sql` (RLS stricte : chaque utilisateur ne voit que sa ligne).
- **Bibliothèque Supabase** épinglée en 2.49.1 avec empreinte SRI (avant : `@2` flottant, sans contrôle d'intégrité).
- **Correction XSS** : dans la facture imprimée, `quantité` et `TVA` n'étaient pas échappées. Un fichier de sauvegarde
  importé pouvait y glisser du HTML exécuté dans une fenêtre de même origine (accès au stockage local).

## Constats
**Bon**
- Les 28 écritures `innerHTML` avec données utilisateur passent par `escapeHTML`.
- L'aperçu de projet est dans un `iframe sandbox="allow-scripts"` sans `allow-same-origin` : le code des projets ne peut pas lire l'application.
- Import de sauvegarde : taille limitée (15 Mo), format vérifié, confirmation avant remplacement.
- La clé Supabase "publishable" peut rester dans le navigateur : elle est faite pour ça, à condition que la RLS soit active.

**À surveiller (par priorité)**
1. **RLS non vérifiable depuis le code** : exécute `schema.sql`, puis teste avec 2 comptes qu'on ne peut pas lire la ligne de l'autre.
2. **Écrasement multi-appareils** : tout l'espace est un seul JSON, enregistré en entier (dernier écrit gagne).
   Deux onglets ou appareils peuvent s'écraser. À terme : une table par type de donnée, ou un champ de version.
3. **Données personnelles en clair dans `localStorage`** (factures, clients) : risque sur un ordinateur partagé. Prévoir une déconnexion qui vide le stockage local.
4. **Pas de Content-Security-Policy** et beaucoup de `onclick="..."` inline : une CSP stricte est impossible tant qu'ils existent.
   Migration progressive vers `addEventListener`. En attendant, ajoute au moins `X-Content-Type-Options`, `Referrer-Policy` et `frame-ancestors` côté hébergeur.
5. **Contenu importé** : `normalizeOrbitState` n'a pas été audité en profondeur (types des champs imbriqués).
6. **Accessibilité** : environ 13 attributs `aria-`, navigation latérale faite de boutons sans rôle ni état. Priorité moyenne.
7. **Mobile** : sous 720 px le studio / builder reste dense.

## Mise en route de l'assistant IA
```bash
npm i -g supabase
supabase login && supabase link --project-ref owipxobkwbplwoowppkf
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...        # ta clé, jamais dans le code
supabase secrets set ALLOWED_ORIGIN=https://orbit-studio-site-ten.vercel.app
supabase functions deploy orbit-assistant                # verify_jwt reste activé
```
Le modèle se change avec `supabase secrets set ORBIT_MODEL=...` (défaut : `claude-sonnet-5-5`).
La limite (20 messages / 10 min / utilisateur) est en mémoire : suffisante pour démarrer, à remplacer par une table si tu montes en charge.

## Tester
1. Ouvre un serveur local (`npx serve .`) : ne pas ouvrir `index.html` en `file://` (les scripts séparés et l'authentification en ont besoin).
2. Connecte-toi, ouvre l'Assistant, pose une question : réponse de l'IA. Déconnecté : réponse locale marquée « mode hors ligne ».
3. Je n'ai pas pu exécuter l'application dans un navigateur ici : vérifie une fois chaque page (projets, studio, facturation).
