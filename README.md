# ORBIT Studio

Créez votre site depuis l'ordinateur ou le téléphone.

## Fichiers à envoyer sur GitHub (à la racine)
`index.html` · `studio.html` · `mobile.html` · `demo.html` · `legal.html` · `login.html` · `signup.html` · `dashboard.html` · `404.html` · `manifest.webmanifest` · `robots.txt` · `sitemap.xml` · `vercel.json` · `icon-192.png` · `icon-512.png` · `apple-touch-icon.png` · `og-image.png`

Les dossiers `src/` et `docs/` contiennent le code source et la documentation : ils sont facultatifs pour le fonctionnement du site.

## Modifier le Studio
Les fichiers `studio.html` et `mobile.html` sont générés depuis `src/` : modifier `src/css` et `src/js`, puis `python3 src/build.py`.

## Activer plus tard
- **Assistant IA** : déployer `src/supabase/functions/orbit-assistant`, ajouter le secret `ANTHROPIC_API_KEY`, puis passer `ORBIT_AI_ENABLED` à `true` dans `src/js/cloud.js` et régénérer.
- **Newsletter** : coller l'adresse de la page d'inscription du service choisi dans `NEWSLETTER_URL` (bas de `index.html`).
- **Google** : activer le fournisseur dans Supabase (Authentication > Sign In / Providers).
