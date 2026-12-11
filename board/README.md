# Board TSB

Tableau de bord Instagram privé de The Strategic Boost.

## Modules
- **Vue d'ensemble** : chiffres clés, meilleurs Reels, ce qui cartonne chez les concurrentes
- **Mes statistiques** : chaque Reel analysé, abonnées par jour, audit du profil
- **Reels winners** : veille des concurrentes, classée par « X fois sa normale »
- **Studio de création** : idée, 10 hooks, script, suivi tournage / montage / publication
- **Ma semaine** : planning sur 7 jours
- **Mes mots-clés** : mots-clés ManyChat et lead magnets

## Avancement
- [x] Étape 1 : structure et design avec données d'exemple (`lib/sample-data.ts`)
- [x] Étape 2 : vraies statistiques (API Instagram, `lib/instagram.ts` + `lib/stats.ts`, mises en mémoire 24 h)
- [x] Étape 3 : veille des concurrentes (Apify + transcription Groq), tous les 2 jours
- [ ] Étape 4 : Studio avec l'API Claude
- [ ] Étape 5 : Ma semaine connectée

## Technique
- Next.js 16 (dossier `app/`), hébergé sur Vercel
- Base de données : Supabase (structure dans `supabase/migrations/`)
- Connexion par mot de passe : `proxy.ts` + `lib/auth.ts` (cookie signé)
- Polices : Josefin Sans (équivalent de Lovelo), Montserrat, Poppins

## Lancer en local
```bash
cp .env.example .env.local   # puis remplir BOARD_PASSWORD et SESSION_SECRET
npm install
npm run dev
```

Les clés secrètes ne sont jamais dans le code : elles vont dans `.env.local` (ignoré par git) et dans les réglages Vercel.
