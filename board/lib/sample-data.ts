// DONNÉES D'EXEMPLE (étape 1).
// Elles servent à valider le design. Elles seront remplacées par les vraies données
// (API Instagram, veille Apify, Studio Claude) aux étapes 2 à 5.

export type Pilier = "Visibilité" | "Vente" | "Mindset" | "Coulisses";
export type Format = "Duel avec mon clone" | "How-to" | "Liste numérotée" | "Face caméra" | "Storytelling" | "Visuel + texte";

export type MyReel = {
  id: string;
  titre: string;
  hook: string;
  date: string; // ISO
  vues: number;
  restent3s: number; // %
  dureeMoyenne: number; // secondes
  duree: number; // secondes
  abonnes: number;
  partages: number;
  enregistrements: number;
  format: Format;
  pilier: Pilier;
  motCle?: string;
  explication: string;
  teinte: number; // index de dégradé pour la miniature
};

export const PROFIL = {
  username: "thestrategicboost.fr",
  nom: "Maé | Stratégie Instagram",
  abonnes: 12480,
  nouveauxAbonnes30j: 1386,
  vuesCumulees30j: 418_900,
  reels30j: 24,
};

export const MES_REELS: MyReel[] = [
  {
    id: "r1",
    titre: "Mon clone me dit pourquoi je ne vends pas",
    hook: "Mon clone vient de me dire pourquoi personne n'achète mes offres.",
    date: "2026-11-21",
    vues: 96_400,
    restent3s: 71,
    dureeMoyenne: 14.2,
    duree: 31,
    abonnes: 412,
    partages: 1840,
    enregistrements: 2210,
    format: "Duel avec mon clone",
    pilier: "Vente",
    motCle: "CHIRAC",
    explication:
      "Le duel crée une tension dès la première seconde : on veut savoir qui a raison. Ton clone pose la question que ta cible se pose en secret, donc elle se sent comprise. La fin donne une action simple et le mot-clé arrive au bon moment, juste après le déclic.",
    teinte: 0,
  },
  {
    id: "r2",
    titre: "3 erreurs qui tuent ta bio",
    hook: "Si ta bio commence par « Bienvenue », on a un problème.",
    date: "2026-11-14",
    vues: 61_200,
    restent3s: 66,
    dureeMoyenne: 11.8,
    duree: 24,
    abonnes: 288,
    partages: 920,
    enregistrements: 3140,
    format: "Liste numérotée",
    pilier: "Visibilité",
    motCle: "BIO",
    explication:
      "La première phrase touche une erreur que beaucoup font sans le savoir, donc on reste pour vérifier. La liste numérotée promet une fin claire. Énorme taux d'enregistrement : c'est un contenu qu'on garde pour plus tard.",
    teinte: 1,
  },
  {
    id: "r3",
    titre: "Monter un Reel en 10 minutes",
    hook: "Je monte ce Reel en 10 minutes, montre en main.",
    date: "2026-11-28",
    vues: 44_800,
    restent3s: 62,
    dureeMoyenne: 16.4,
    duree: 38,
    abonnes: 196,
    partages: 610,
    enregistrements: 2480,
    format: "How-to",
    pilier: "Visibilité",
    motCle: "MONTAGE",
    explication:
      "Le chrono crée un défi qu'on a envie de voir aboutir. Le pas à pas est concret, sans jargon, donc une débutante se dit qu'elle peut le faire. La vidéo est un peu longue : la durée moyenne regardée reste sous la moitié.",
    teinte: 2,
  },
  {
    id: "r4",
    titre: "Ta liberté commence quand tu te choisis",
    hook: "Tu peux continuer à dire oui à tout le monde. Ou commencer à te choisir.",
    date: "2026-11-09",
    vues: 22_300,
    restent3s: 54,
    dureeMoyenne: 9.1,
    duree: 22,
    abonnes: 141,
    partages: 1120,
    enregistrements: 640,
    format: "Face caméra",
    pilier: "Mindset",
    explication:
      "Très partagé : le message touche une émotion forte et les gens l'envoient à une amie. En revanche, l'accroche ne dit pas assez vite ce que la personne va gagner, donc beaucoup décrochent avant 3 secondes. Ajoute une promesse concrète dès la première phrase.",
    teinte: 3,
  },
  {
    id: "r5",
    titre: "22 idées de Reels quand tu sèches",
    hook: "Tu ne sais pas quoi poster demain ? J'ai 22 idées pour toi.",
    date: "2026-12-02",
    vues: 18_900,
    restent3s: 58,
    dureeMoyenne: 7.6,
    duree: 19,
    abonnes: 164,
    partages: 380,
    enregistrements: 1960,
    format: "Visuel + texte",
    pilier: "Visibilité",
    motCle: "22",
    explication:
      "Le chiffre précis rend la promesse crédible et le mot-clé fait exploser les commentaires. Peu de vues pour l'instant car le Reel est récent : il continue de grimper.",
    teinte: 4,
  },
  {
    id: "r6",
    titre: "Mes coulisses d'une semaine de contenu",
    hook: "Voilà à quoi ressemble vraiment une semaine de contenu chez moi.",
    date: "2026-11-17",
    vues: 9_400,
    restent3s: 47,
    dureeMoyenne: 6.2,
    duree: 27,
    abonnes: 38,
    partages: 90,
    enregistrements: 210,
    format: "Storytelling",
    pilier: "Coulisses",
    explication:
      "Les coulisses plaisent à ta communauté actuelle, mais l'accroche ne parle pas à quelqu'un qui ne te connaît pas. Résultat : peu de nouvelles personnes. Commence par un problème que ta cible vit, puis montre tes coulisses comme solution.",
    teinte: 5,
  },
  {
    id: "r7",
    titre: "Pourquoi tes vues stagnent",
    hook: "Tes vues stagnent ? Ce n'est pas l'algorithme.",
    date: "2026-11-24",
    vues: 7_100,
    restent3s: 44,
    dureeMoyenne: 5.4,
    duree: 26,
    abonnes: 22,
    partages: 70,
    enregistrements: 330,
    format: "Face caméra",
    pilier: "Visibilité",
    motCle: "VIEW",
    explication:
      "Le sujet est bon mais la phrase d'accroche a été très utilisée dans ta niche, donc elle ne surprend plus. Le plan fixe sans texte à l'écran n'aide pas. Teste ce même sujet en duel avec ton clone.",
    teinte: 0,
  },
];

// Abonnés gagnés par jour sur 30 jours (8 nov. au 7 déc. 2026)
export const ABONNES_PAR_JOUR: { date: string; gagnes: number }[] = (() => {
  const base = [22, 18, 31, 26, 19, 24, 141, 98, 54, 33, 28, 39, 44, 288, 176, 72, 48, 36, 30, 52, 412, 260, 118, 61, 44, 38, 196, 120, 164, 92];
  const start = new Date("2026-11-08T00:00:00Z");
  return base.map((gagnes, i) => {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    return { date: d.toISOString().slice(0, 10), gagnes };
  });
})();

export type AuditItem = {
  element: string;
  statut: "À garder" | "À améliorer" | "Manquant";
  constat: string;
  proposition: string;
  copiable?: string;
};

export const AUDIT_PROFIL: { score: number; total: number; items: AuditItem[] } = {
  score: 3,
  total: 5,
  items: [
    {
      element: "Photo de profil",
      statut: "À garder",
      constat: "Visage bien visible, sourire, fond clair. On te reconnaît même en tout petit.",
      proposition: "Garde-la. Évite simplement de la changer trop souvent, ta communauté te repère grâce à elle.",
    },
    {
      element: "Nom",
      statut: "À améliorer",
      constat: "Ton nom affiché contient « Stratégie Instagram ». C'est bien, mais ce n'est pas ce que tape ta cible quand elle cherche.",
      proposition: "Mets les mots que ta cible cherche vraiment. 30 caractères maximum.",
      copiable: "Maé | Vendre sur Instagram",
    },
    {
      element: "Bio",
      statut: "À améliorer",
      constat: "Elle dit ce que tu fais, mais pas pour qui ni le résultat. Il manque une preuve et une action claire vers ton lead magnet.",
      proposition: "Pour qui, quel résultat, une preuve, puis une seule action.",
      copiable: "J'aide les entrepreneures à vendre leur expertise grâce à Instagram\n+1 200 femmes accompagnées\nTa liberté commence quand tu apprends à te choisir\n↓ Ton plan de contenu offert",
    },
    {
      element: "Posts épinglés",
      statut: "Manquant",
      constat: "Aucun post épinglé. Une personne qui découvre ton profil ne sait pas par où commencer.",
      proposition: "Épingle tes 3 Reels qui ont ramené le plus d'abonnés : le duel avec ton clone, les 3 erreurs de bio et le montage en 10 minutes.",
    },
    {
      element: "Highlights",
      statut: "À garder",
      constat: "5 highlights avec des couvertures à tes couleurs. Lisibles et cohérents.",
      proposition: "Garde-les. Mets « Mon histoire » en premier et ajoute un highlight « Avis » avec les retours de tes clientes.",
    },
  ],
};

export type Concurrente = {
  username: string;
  langue: "FR" | "EN";
  medianeVues: number; // médiane des vues des 30 derniers Reels
};

export const CONCURRENTES: Concurrente[] = [
  { username: "gbabusiness", langue: "FR", medianeVues: 8_200 },
  { username: "lagenerationf", langue: "FR", medianeVues: 21_000 },
  { username: "anaiskarsenti", langue: "FR", medianeVues: 6_400 },
  { username: "digitania_", langue: "FR", medianeVues: 4_900 },
  { username: "jessicadepraeter", langue: "FR", medianeVues: 3_800 },
  { username: "lady_zee_life", langue: "FR", medianeVues: 5_600 },
  { username: "thebboost", langue: "FR", medianeVues: 2_700 },
  { username: "lou_boost_you", langue: "FR", medianeVues: 3_100 },
  { username: "personalbrandlaunch", langue: "EN", medianeVues: 48_000 },
  { username: "createcontent.club", langue: "EN", medianeVues: 22_000 },
  { username: "brock11johnson", langue: "EN", medianeVues: 61_000 },
  { username: "therealbrianmark", langue: "EN", medianeVues: 35_000 },
  { username: "jun_yuh", langue: "EN", medianeVues: 74_000 },
  { username: "bymoussari", langue: "FR", medianeVues: 9_800 },
  { username: "kienobifilms", langue: "EN", medianeVues: 18_000 },
  { username: "tatagamze", langue: "EN", medianeVues: 12_000 },
  { username: "msdigitalsunshine", langue: "EN", medianeVues: 7_300 },
  { username: "ameliagonzamonte", langue: "EN", medianeVues: 15_000 },
  { username: "alex.a.d.l.e.r", langue: "EN", medianeVues: 26_000 },
  { username: "alexis_cocogrowth", langue: "EN", medianeVues: 9_100 },
];

export type ReelWinner = {
  id: string;
  compte: string;
  date: string;
  vues: number;
  hook: string;
  hookFr?: string; // traduction si le Reel est en anglais
  format: Format;
  duree: number;
  pourquoi: string;
  teinte: number;
};

export const REELS_WINNERS: ReelWinner[] = [
  {
    id: "w1",
    compte: "thebboost",
    date: "2026-12-01",
    vues: 121_500,
    hook: "J'ai arrêté de poster tous les jours et mes ventes ont doublé.",
    format: "Storytelling",
    duree: 28,
    pourquoi:
      "Elle contredit un conseil que tout le monde répète, donc on veut comprendre. Le résultat chiffré arrive dans la première phrase. La suite raconte une histoire simple avec un avant et un après.",
    teinte: 2,
  },
  {
    id: "w2",
    compte: "jessicadepraeter",
    date: "2026-11-26",
    vues: 142_000,
    hook: "Ma version qui procrastine contre ma version qui vend.",
    format: "Duel avec mon clone",
    duree: 24,
    pourquoi:
      "Le duel met en scène un conflit intérieur que toute entrepreneure connaît. Chaque réplique est courte, ça rythme la vidéo. La version qui vend gagne à la fin, et on a envie d'être elle.",
    teinte: 0,
  },
  {
    id: "w3",
    compte: "lou_boost_you",
    date: "2026-11-29",
    vues: 96_100,
    hook: "3 phrases à ne plus jamais écrire dans tes légendes.",
    format: "Liste numérotée",
    duree: 21,
    pourquoi:
      "Interdire quelque chose donne envie de vérifier si on le fait. Trois points seulement, la promesse est tenue vite. Les exemples sont concrets et on peut les appliquer tout de suite.",
    teinte: 1,
  },
  {
    id: "w4",
    compte: "jun_yuh",
    date: "2026-11-22",
    vues: 2_960_000,
    hook: "The 3 second rule that fixed my content.",
    hookFr: "La règle des 3 secondes qui a sauvé mon contenu.",
    format: "How-to",
    duree: 34,
    pourquoi:
      "Une règle avec un nom facile à retenir donne l'impression d'un secret. Il montre un exemple avant et après à l'écran, donc la preuve est visuelle. Parfait à adapter en français pour ta cible.",
    teinte: 3,
  },
  {
    id: "w5",
    compte: "anaiskarsenti",
    date: "2026-11-30",
    vues: 188_000,
    hook: "Personne ne te le dit, mais ta niche n'est pas le problème.",
    format: "Face caméra",
    duree: 26,
    pourquoi:
      "Elle enlève une culpabilité à sa cible dès la première phrase, ça crée un soulagement immédiat. Ensuite elle désigne le vrai problème, ce qui donne envie de rester pour la solution.",
    teinte: 4,
  },
  {
    id: "w6",
    compte: "personalbrandlaunch",
    date: "2026-11-18",
    vues: 1_150_000,
    hook: "I asked my clone to roast my Instagram bio.",
    hookFr: "J'ai demandé à mon clone de démolir ma bio Instagram.",
    format: "Duel avec mon clone",
    duree: 29,
    pourquoi:
      "L'humour et l'autodérision font baisser la garde. Le clone dit tout haut ce que les visiteurs pensent tout bas. Format idéal pour toi, avec un mot-clé BIO à la fin.",
    teinte: 5,
  },
  {
    id: "w7",
    compte: "digitania_",
    date: "2026-12-03",
    vues: 82_400,
    hook: "Comment j'écris 7 Reels en 1 heure avec l'IA.",
    format: "How-to",
    duree: 41,
    pourquoi:
      "Le gain de temps est énorme et chiffré, c'est exactement la douleur de sa cible. Elle montre son écran étape par étape, donc ça paraît faisable.",
    teinte: 2,
  },
  {
    id: "w8",
    compte: "lagenerationf",
    date: "2026-11-20",
    vues: 352_000,
    hook: "5 signes que tu es prête à lancer ton offre.",
    format: "Liste numérotée",
    duree: 23,
    pourquoi:
      "On se compare à la liste en temps réel, ça garde l'attention jusqu'au cinquième signe. Le ton rassure plutôt que de faire peur.",
    teinte: 1,
  },
  {
    id: "w9",
    compte: "brock11johnson",
    date: "2026-11-25",
    vues: 610_000,
    hook: "Stop making content for people who will never buy.",
    hookFr: "Arrête de faire du contenu pour des gens qui n'achèteront jamais.",
    format: "Face caméra",
    duree: 19,
    pourquoi:
      "Phrase choc, court et direct. Il recadre l'objectif du contenu : vendre, pas plaire. Le message colle parfaitement à ta cible qui confond abonnées et clientes.",
    teinte: 0,
  },
];

export function ratioNormale(w: ReelWinner): number {
  const c = CONCURRENTES.find((x) => x.username === w.compte);
  return c ? w.vues / c.medianeVues : 1;
}

export const TENDANCES_THEMES = [
  { theme: "Duel avec son clone", reels: 6, ratioMoyen: 31 },
  { theme: "Erreurs à éviter", reels: 9, ratioMoyen: 19 },
  { theme: "Écrire du contenu avec l'IA", reels: 7, ratioMoyen: 14 },
  { theme: "Avant / après d'un profil", reels: 4, ratioMoyen: 12 },
];

// ---- Studio ----

export type EtapeStudio = "Idée" | "Script" | "Tournage" | "Montage" | "Publication";
export const ETAPES: EtapeStudio[] = ["Idée", "Script", "Tournage", "Montage", "Publication"];

export type IdeeStudio = {
  id: string;
  titre: string;
  source: string; // "Mon idée" ou "Inspiré de @compte"
  format: Format;
  pilier: Pilier;
  etape: EtapeStudio;
  statut: "à valider" | "validée" | "écartée";
  resume: string;
  motCle: string;
  teinte: number;
};

export const IDEES: IdeeStudio[] = [
  {
    id: "i1",
    titre: "Mon clone démolit ta bio",
    source: "Inspiré de @personalbrandlaunch",
    format: "Duel avec mon clone",
    pilier: "Visibilité",
    etape: "Idée",
    statut: "à valider",
    resume: "Ton clone lit la bio d'une fleuriste et dit tout haut ce que pense une visiteuse. Toi, tu corriges en direct.",
    motCle: "BIO",
    teinte: 5,
  },
  {
    id: "i2",
    titre: "La règle des 3 secondes",
    source: "Inspiré de @jun_yuh",
    format: "How-to",
    pilier: "Visibilité",
    etape: "Idée",
    statut: "à valider",
    resume: "Tu montres la même vidéo d'une ostéopathe avant et après avoir changé ses 3 premières secondes.",
    motCle: "VIEW",
    teinte: 3,
  },
  {
    id: "i3",
    titre: "5 signes que ton offre est trop floue",
    source: "Mon idée",
    format: "Liste numérotée",
    pilier: "Vente",
    etape: "Script",
    statut: "validée",
    resume: "Cinq signes simples, avec l'exemple d'une naturopathe qui ne vendait rien parce que personne ne comprenait ce qu'elle proposait.",
    motCle: "CHIRAC",
    teinte: 1,
  },
  {
    id: "i4",
    titre: "Te choisir, c'est aussi dire non",
    source: "Mon idée",
    format: "Face caméra",
    pilier: "Mindset",
    etape: "Tournage",
    statut: "validée",
    resume: "Tu racontes la première fois où tu as refusé une cliente et ce que ça a changé.",
    motCle: "SOLEIL",
    teinte: 4,
  },
];

export const HOOKS_EXEMPLE: string[] = [
  "Mon clone vient de lire ta bio. Et il n'a pas été tendre.",
  "Cette bio fait fuir tes clientes en 2 secondes.",
  "J'ai demandé à mon clone ce qu'il pensait de ta bio. Aïe.",
  "Si ta bio ressemble à ça, personne ne clique sur ton lien.",
  "Ta bio parle de toi. Le problème, c'est que ta cliente s'en fiche.",
  "Une visiteuse arrive sur ton profil. Voilà ce qu'elle pense vraiment.",
  "Mon clone et moi, on n'est pas d'accord sur ta bio.",
  "Trois mots dans ta bio qui font perdre des ventes.",
  "Tu crois que ta bio est claire ? Mon clone pense le contraire.",
  "Je corrige la bio d'une fleuriste en direct. Regarde la différence.",
];

export const SCRIPT_EXEMPLE = {
  premierePhrase: "Mon clone vient de lire ta bio. Et il n'a pas été tendre.",
  deroule: [
    { plan: "Plan 1", texte: "Toi face caméra, ton clone à côté. Ton clone lit à voix haute la bio d'une fleuriste : « Passionnée de fleurs depuis toujours, bienvenue dans mon univers. »" },
    { plan: "Plan 2", texte: "Le clone, les bras croisés : « Ok, mais tu fais quoi pour moi ? Je suis venue pour un bouquet de mariage, pas pour ton univers. »" },
    { plan: "Plan 3", texte: "Toi : « Il a raison. Une visiteuse décide en deux secondes si elle reste. Ta bio doit dire pour qui tu travailles et ce qu'elle va obtenir. »" },
    { plan: "Plan 4", texte: "Tu écris la nouvelle version à l'écran : « Bouquets de mariage sur mesure à Lyon. Livrés le jour J, sans stress. Réserve ta date ↓ »" },
    { plan: "Plan 5", texte: "Le clone hoche la tête : « Là, j'ai envie de cliquer. » Toi, regard caméra : « Tu veux que je regarde la tienne ? Commente BIO et je t'envoie ma méthode. »" },
  ],
  recadrage: "Ta bio n'est pas là pour te présenter. Elle est là pour donner envie de rester.",
  action: "Commente BIO et je t'envoie ma méthode pour réécrire ta bio en 10 minutes.",
  motCle: "BIO",
  duree: "25 à 30 secondes",
};

// ---- Ma semaine ----

export type StatutPlanning = "Idée validée" | "Tourné" | "Monté" | "Programmé" | "Publié";
export const STATUTS: StatutPlanning[] = ["Idée validée", "Tourné", "Monté", "Programmé", "Publié"];

export type CartePlanning = {
  id: string;
  jour: number; // 0 = lundi
  heure: string;
  titre: string;
  format: Format;
  statut: StatutPlanning;
  motCle?: string;
};

export const SEMAINE_DEBUT = "2026-12-07"; // lundi

export const PLANNING: CartePlanning[] = [
  { id: "p1", jour: 0, heure: "12:30", titre: "22 idées de Reels quand tu sèches", format: "Visuel + texte", statut: "Publié", motCle: "22" },
  { id: "p2", jour: 1, heure: "12:30", titre: "Te choisir, c'est aussi dire non", format: "Face caméra", statut: "Monté", motCle: "SOLEIL" },
  { id: "p3", jour: 2, heure: "18:00", titre: "5 signes que ton offre est trop floue", format: "Liste numérotée", statut: "Tourné", motCle: "CHIRAC" },
  { id: "p4", jour: 3, heure: "12:30", titre: "Mon clone démolit ta bio", format: "Duel avec mon clone", statut: "Idée validée", motCle: "BIO" },
  { id: "p5", jour: 4, heure: "12:30", titre: "La règle des 3 secondes", format: "How-to", statut: "Idée validée", motCle: "VIEW" },
  { id: "p6", jour: 5, heure: "10:00", titre: "Mes coulisses du samedi", format: "Storytelling", statut: "Idée validée" },
];

// ---- Mots-clés ManyChat (relevés sur tes captures du 8 déc. 2026) ----

export type MotCle = {
  motCle: string;
  variantes: string[];
  declenchements: number;
  tauxOuverture: number; // %
  actif: boolean;
  leadMagnet?: string; // à compléter par Maé
};

export const MOTS_CLES: MotCle[] = [
  { motCle: "50", variantes: [], declenchements: 6326, tauxOuverture: 68.6, actif: true, leadMagnet: "50 réels" },
  { motCle: "VIEW", variantes: ["views", "vieux"], declenchements: 720, tauxOuverture: 72.5, actif: true },
  { motCle: "MONTAGE", variantes: [], declenchements: 321, tauxOuverture: 73, actif: true },
  { motCle: "22", variantes: [], declenchements: 316, tauxOuverture: 79, actif: true },
  { motCle: "CHIRAC", variantes: [], declenchements: 301, tauxOuverture: 80.3, actif: true },
  { motCle: "LEVEL UP", variantes: ["levelup", "level"], declenchements: 224, tauxOuverture: 72, actif: true },
  { motCle: "20", variantes: [], declenchements: 202, tauxOuverture: 72.9, actif: true, leadMagnet: "20 hooks" },
  { motCle: "CERISE", variantes: [], declenchements: 146, tauxOuverture: 78.4, actif: true },
  { motCle: "BIO", variantes: [], declenchements: 138, tauxOuverture: 77.6, actif: true },
  { motCle: "MOLDU", variantes: [], declenchements: 134, tauxOuverture: 80.6, actif: true },
  { motCle: "CHOUCHOU", variantes: [], declenchements: 110, tauxOuverture: 76.1, actif: true },
  { motCle: "AVOCADO", variantes: ["avocat", "avoca"], declenchements: 94, tauxOuverture: 74.7, actif: true },
  { motCle: "PÊCHE", variantes: ["peche", "🍑"], declenchements: 83, tauxOuverture: 67.5, actif: true },
  { motCle: "CLAUDUS", variantes: ["claudius"], declenchements: 83, tauxOuverture: 81.9, actif: true },
  { motCle: "SOLEIL", variantes: [], declenchements: 82, tauxOuverture: 69.5, actif: true },
  { motCle: "OIGNON", variantes: ["oignons", "oinon"], declenchements: 68, tauxOuverture: 75, actif: true },
  { motCle: "ZOOM", variantes: ["zom", "zoum"], declenchements: 48, tauxOuverture: 57.4, actif: true },
  { motCle: "MOJITO", variantes: [], declenchements: 36, tauxOuverture: 91.7, actif: true },
  { motCle: "BONBON", variantes: ["bonbons"], declenchements: 33, tauxOuverture: 78.8, actif: true },
  { motCle: "ORANGE", variantes: ["🍊"], declenchements: 29, tauxOuverture: 75.9, actif: true },
  { motCle: "MARACAS", variantes: [], declenchements: 19, tauxOuverture: 63.2, actif: true },
  { motCle: "SOS", variantes: [], declenchements: 18, tauxOuverture: 55.6, actif: true },
  { motCle: "COOKIE", variantes: ["cooki", "cookies"], declenchements: 16, tauxOuverture: 87.5, actif: true },
  { motCle: "TOMATE", variantes: ["tomates", "tomato"], declenchements: 14, tauxOuverture: 42.9, actif: true },
  { motCle: "SALADE", variantes: [], declenchements: 12, tauxOuverture: 41.7, actif: true },
  { motCle: "CARBO", variantes: [], declenchements: 10, tauxOuverture: 70, actif: true },
  { motCle: "COCOTTE", variantes: ["cocote"], declenchements: 10, tauxOuverture: 90, actif: true },
  { motCle: "ZONE", variantes: [], declenchements: 9, tauxOuverture: 66.7, actif: true },
  { motCle: "OLIVE", variantes: ["olives"], declenchements: 9, tauxOuverture: 66.7, actif: true },
  { motCle: "POISSON", variantes: ["poison"], declenchements: 9, tauxOuverture: 77.8, actif: true },
  { motCle: "33", variantes: [], declenchements: 8, tauxOuverture: 87.5, actif: true },
  { motCle: "POULET", variantes: [], declenchements: 6, tauxOuverture: 83.3, actif: true },
  { motCle: "PASTA", variantes: ["paste"], declenchements: 5, tauxOuverture: 40, actif: true },
  { motCle: "BANANE", variantes: ["banana"], declenchements: 4, tauxOuverture: 25, actif: true },
  { motCle: "CHOCOLAT", variantes: [], declenchements: 4, tauxOuverture: 75, actif: true },
  { motCle: "BLENDER", variantes: ["blendeur"], declenchements: 3, tauxOuverture: 33.3, actif: true },
  { motCle: "CHIPS", variantes: ["chip"], declenchements: 3, tauxOuverture: 33.3, actif: true },
  { motCle: "LEVEL UP (funnel LUTB)", variantes: ["levelup"], declenchements: 472, tauxOuverture: 70.8, actif: false, leadMagnet: "Freebie LUTB (funnel arrêté)" },
];

export const DERNIERE_MAJ = {
  statistiques: "2026-12-08T06:02:00",
  winners: "2026-12-08T06:14:00",
  semaine: "2026-12-08T06:15:00",
};

// Lead magnets trouvés dans ton Google Drive (à relier aux mots-clés à l'étape 4)
export const LEAD_MAGNETS = [
  "50 Reels, le guide",
  "Les 5 prompts Claude",
  "Les 6 prompts GPT",
  "Stories : le prompt",
  "Les stories à la une",
  "Ta semaine en stories",
  "Transforme tes vues en clients",
];
