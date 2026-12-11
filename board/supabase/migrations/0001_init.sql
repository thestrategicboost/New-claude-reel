-- Board TSB : structure de la base de données (Supabase / Postgres)
-- Chaque table a une colonne utilisatrice_id : prête pour ouvrir le Board aux clientes plus tard.

create extension if not exists "pgcrypto";

create table utilisatrices (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  prenom text not null,
  marque text,
  ig_username text,
  ig_user_id text,
  regles_ecriture text,          -- ton, tutoiement, interdits (pas de tirets, jamais « coach business »...)
  message_de_fond text,
  formats_preferes text[] default '{}',
  piliers text[] default '{}',
  created_at timestamptz default now()
);

-- Tes Reels et leurs chiffres
create table mes_reels (
  id uuid primary key default gen_random_uuid(),
  utilisatrice_id uuid not null references utilisatrices(id) on delete cascade,
  ig_media_id text not null,
  permalink text,
  legende text,
  miniature_url text,             -- copie stockée dans Supabase Storage (les liens Instagram expirent)
  publie_le timestamptz,
  duree_s numeric,
  hook text,
  transcription text,
  format text,
  pilier text,
  mot_cle text,
  explication text,               -- générée par Claude, en français simple
  explication_le timestamptz,
  unique (utilisatrice_id, ig_media_id)
);

-- Un relevé par Reel et par jour : permet de suivre l'évolution
create table stats_reels (
  id bigint generated always as identity primary key,
  reel_id uuid not null references mes_reels(id) on delete cascade,
  releve_le date not null default current_date,
  vues integer,
  portee integer,
  likes integer,
  commentaires integer,
  partages integer,
  enregistrements integer,
  duree_moyenne_s numeric,
  restent_3s numeric,             -- % (calculé depuis le taux de « skip » si disponible)
  abonnes_gagnes integer,
  abonnes_estimes boolean default false,
  unique (reel_id, releve_le)
);

create table abonnes_par_jour (
  utilisatrice_id uuid not null references utilisatrices(id) on delete cascade,
  jour date not null,
  total integer,
  gagnes integer,
  primary key (utilisatrice_id, jour)
);

create table audits_profil (
  id uuid primary key default gen_random_uuid(),
  utilisatrice_id uuid not null references utilisatrices(id) on delete cascade,
  cree_le timestamptz default now(),
  score integer,
  total integer,
  items jsonb not null            -- [{element, statut, constat, proposition, copiable}]
);

-- Veille des concurrentes
create table concurrentes (
  id uuid primary key default gen_random_uuid(),
  utilisatrice_id uuid not null references utilisatrices(id) on delete cascade,
  username text not null,
  langue text,
  mediane_vues integer,           -- médiane des vues des 30 derniers Reels
  mediane_calculee_le timestamptz,
  active boolean default true,
  unique (utilisatrice_id, username)
);

create table reels_concurrentes (
  id uuid primary key default gen_random_uuid(),
  concurrente_id uuid not null references concurrentes(id) on delete cascade,
  shortcode text not null unique,
  url text,
  miniature_url text,
  publie_le timestamptz,
  vues integer,
  likes integer,
  commentaires integer,
  duree_s numeric,
  legende text,
  ratio_normale numeric,          -- vues / médiane du compte
  hook text,
  hook_fr text,
  transcription text,
  format text,
  pourquoi text,
  analyse_le timestamptz,
  maj_le timestamptz default now()
);
create index on reels_concurrentes (ratio_normale desc);

-- Studio
create table idees (
  id uuid primary key default gen_random_uuid(),
  utilisatrice_id uuid not null references utilisatrices(id) on delete cascade,
  titre text not null,
  resume text,
  source text,                    -- 'moi' ou id d'un reel de concurrente
  reel_source_id uuid references reels_concurrentes(id) on delete set null,
  format text,
  pilier text,
  etape text not null default 'idee' check (etape in ('idee','script','tournage','montage','publication')),
  statut text not null default 'a_valider' check (statut in ('a_valider','validee','ecartee')),
  mot_cle text,
  cree_le timestamptz default now()
);

create table hooks (
  id uuid primary key default gen_random_uuid(),
  idee_id uuid not null references idees(id) on delete cascade,
  texte text not null,
  choisi boolean default false
);

create table scripts (
  id uuid primary key default gen_random_uuid(),
  idee_id uuid not null references idees(id) on delete cascade,
  premiere_phrase text,
  deroule jsonb,                  -- [{plan, texte}]
  recadrage text,
  action text,
  mot_cle text,
  version integer default 1,
  cree_le timestamptz default now()
);

-- Ma semaine
create table planning (
  id uuid primary key default gen_random_uuid(),
  utilisatrice_id uuid not null references utilisatrices(id) on delete cascade,
  idee_id uuid references idees(id) on delete set null,
  jour date not null,
  heure time,
  titre text not null,
  statut text not null default 'idee_validee'
    check (statut in ('idee_validee','tourne','monte','programme','publie')),
  reel_publie_id uuid references mes_reels(id) on delete set null
);

-- Mots-clés ManyChat et lead magnets
create table mots_cles (
  id uuid primary key default gen_random_uuid(),
  utilisatrice_id uuid not null references utilisatrices(id) on delete cascade,
  mot_cle text not null,
  variantes text[] default '{}',
  lead_magnet text,
  declenchements integer,
  actif boolean default true
);

-- Journal des mises à jour (date affichée sur chaque module)
create table mises_a_jour (
  id bigint generated always as identity primary key,
  utilisatrice_id uuid references utilisatrices(id) on delete cascade,
  module text not null,           -- 'statistiques', 'winners', 'semaine'
  declenchee_par text not null,   -- 'automatique' ou 'bouton'
  debut timestamptz default now(),
  fin timestamptz,
  statut text default 'en_cours', -- 'en_cours', 'ok', 'erreur'
  message text
);

-- Sécurité : personne ne lit ces tables depuis le navigateur.
-- Seul le serveur du Board (clé secrète) y accède.
alter table utilisatrices enable row level security;
alter table mes_reels enable row level security;
alter table stats_reels enable row level security;
alter table abonnes_par_jour enable row level security;
alter table audits_profil enable row level security;
alter table concurrentes enable row level security;
alter table reels_concurrentes enable row level security;
alter table idees enable row level security;
alter table hooks enable row level security;
alter table scripts enable row level security;
alter table planning enable row level security;
alter table mots_cles enable row level security;
alter table mises_a_jour enable row level security;

-- Accès serveur : seule la clé secrète (service_role), utilisée côté serveur
-- par le Board, peut lire et écrire. Aucun accès public (anon).
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
