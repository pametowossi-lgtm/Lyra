import { classics } from "@/data/classics";
import type { Book, Category, EditorialRow } from "@/types/book";

// Livres fictifs, textes originaux et chiffres inventés pour la démonstration
type Seed = [
  id: string,
  title: string,
  author: string,
  colors: [string, string],
  categories: Category[],
  rows: EditorialRow[],
  progress: number,
  rating: number,
  reads: number,
  likes: number,
  excerpt: string,
  first: string,
  second: string,
];

const R: EditorialRow = "Reprendre la lecture";
const M: EditorialRow = "Ceux du moment";
const L: EditorialRow = "Les plus lus";
const A: EditorialRow = "Les plus aimés";
const P: EditorialRow = "Recommandés pour vous";
const C: EditorialRow = "Coups de cœur";
const N: EditorialRow = "Nouveautés";

const seeds: Seed[] = [
  ["phare", "Le Phare des absents", "Maëlle Corvin", ["#0f4c75", "#1b262c"], ["Roman"], [R, M, C], 0.42, 4.6, 12400, 3100,
    "Depuis douze ans, personne n'allume le phare. Ce soir, il brille.",
    "Nina arriva sur l'île par le dernier bateau. Au-dessus des rochers, la lanterne tournait lentement.",
    "La porte du phare n'était pas fermée. Sur la table, une tasse de café fumait encore."],
  ["quai9", "Minuit, quai numéro 9", "Hugo Lantier", ["#7b1e1e", "#161616"], ["Polar & Thriller"], [R, L, M], 0.71, 4.4, 22800, 4050,
    "Un billet de train, une valise vide et un témoin qui ment.",
    "Le commissaire Ferrand trouva la valise à minuit cinq. Elle ne contenait qu'un billet pour le lendemain.",
    "Le chef de gare jurait n'avoir rien vu. Ses chaussures, pourtant, étaient couvertes de craie."],
  ["orbite", "L'Orbite de Sel", "Ines Kaddour", ["#3a1c71", "#0f9b8e"], ["SF"], [M, P, N], 0, 4.7, 9800, 2900,
    "Sur la station Sel, l'eau est la seule monnaie qui compte.",
    "Chaque matin, Tavi pesait sa ration. Trois cents millilitres, pas une goutte de plus.",
    "Le signal venait d'une lune déclarée morte. Il demandait de l'eau."],
  ["braise", "La Couronne de braise", "Aurélien Voss", ["#b4531a", "#3b0d0d"], ["Fantasy"], [L, A, C], 0, 4.8, 31500, 7600,
    "La reine est morte. Sa couronne, elle, brûle toujours.",
    "Personne n'osait toucher la couronne. Elar, apprenti forgeron, la ramassa à mains nues.",
    "La braise ne le brûla pas. Ce fut le début de ses ennuis."],
  ["pluie", "Lettres sous la pluie", "Clara Ménard", ["#c94b7c", "#4a1942"], ["Romance"], [A, P], 0, 4.3, 17600, 5200,
    "Deux inconnus, une boîte aux lettres, un automne entier.",
    "La première lettre n'était pas pour Lise. Elle y répondit quand même.",
    "Il signait d'une initiale. Elle commença à regarder tous les passants qui portaient un parapluie vert."],
  ["jardin", "Le Jardin de la rue Basse", "Edmond Rivière", ["#3f6b3a", "#14210f"], ["Classiques", "Roman"], [L, P], 0.15, 4.5, 26900, 3900,
    "Au numéro trois, un vieil homme cultive des souvenirs.",
    "Monsieur Aubin arrosait ses roses à six heures. La rue entière réglait ses montres sur lui.",
    "Un matin d'avril, les volets restèrent clos. Le petit Jules prit l'arrosoir."],
  ["kaze", "Kaze, le messager", "Studio Hiba", ["#e8462c", "#1c1c3c"], ["BD/Manga", "Fantasy"], [M, N], 0, 4.6, 14300, 4400,
    "Il court plus vite que les nouvelles, sauf les mauvaises.",
    "Case 1. Kaze bondit de toit en toit, le rouleau scellé serré contre lui.",
    "Case 2. Le sceau se brise. À l'intérieur, son propre nom."],
  ["matin", "Vingt minutes le matin", "Sarah Deloy", ["#f0a202", "#8a4b08"], ["Développement personnel"], [L, P], 0.88, 4.1, 28700, 2600,
    "Une méthode modeste pour reprendre la main sur ses journées.",
    "Commencez petit. Vingt minutes suffisent si vous les protégez.",
    "Notez une seule priorité. Terminez-la avant d'ouvrir vos messages."],
  ["caisse", "La Caisse claire", "Yanis Okoro", ["#14665b", "#0b1f2a"], ["Business & Finance"], [N, P], 0, 4.2, 7200, 1100,
    "Comprendre sa trésorerie avant qu'elle ne vous surprenne.",
    "Un bénéfice n'est pas de l'argent disponible. La date d'encaissement change tout.",
    "Tenez un tableau à treize semaines : ce qui entre, ce qui sort, ce qui reste."],
  ["sel", "Les Routes du sel", "Abla Mensah", ["#a98044", "#3a2a14"], ["Histoire"], [A, C], 0, 4.5, 8600, 2300,
    "Comment un cristal blanc a dessiné des villes et des frontières.",
    "Avant le réfrigérateur, le sel gardait la viande et le poisson. Il valait donc très cher.",
    "Là où passaient les caravanes, des marchés sont nés, puis des cités."],
  ["ada", "Ada Ferro, inventrice", "Paul Estève", ["#5b4b8a", "#1d1830"], ["Biographies"], [N, C], 0, 4.4, 5400, 1500,
    "La vie imaginée d'une horlogère qui voulait mesurer le vent.",
    "À huit ans, Ada démonta la pendule familiale. Il resta trois vis.",
    "Son premier anémomètre s'envola à la première bourrasque. Elle en riait encore à soixante ans."],
  ["echos", "Nos échos intérieurs", "Dr Lina Faure", ["#2a7ab0", "#16213e"], ["Psychologie"], [P, A], 0.3, 4.3, 19100, 3300,
    "Pourquoi certaines phrases nous suivent toute une journée.",
    "Une remarque dure quelques secondes. Sa répétition dans notre tête, des heures.",
    "La nommer aide à la regarder comme une phrase, et non comme un verdict."],
  ["code", "Le Code et la Lune", "Noa Berthier", ["#1f3b73", "#05070f"], ["Sciences & Tech"], [N, M], 0, 4.6, 6900, 1800,
    "Petite histoire des programmes qui font voler des machines.",
    "Un programme de vol doit savoir quoi abandonner quand tout arrive en même temps.",
    "Trier les priorités : voilà l'idée la plus précieuse de l'informatique embarquée."],
  ["marche", "Penser en marchant", "Théo Marant", ["#57606f", "#1e272e"], ["Philosophie"], [C, A], 0, 4.7, 11200, 4100,
    "Une idée par kilomètre, sans se presser d'arriver.",
    "Assis, je défends mes opinions. En marchant, je les examine.",
    "Le chemin ne répond à rien. Il laisse aux questions le temps de changer."],
  ["gare", "Sept minutes d'attente", "Nora Sillim", ["#d35f5f", "#2d1e2f"], ["Lectures courtes", "Roman"], [N, L], 0, 4.2, 23400, 3000,
    "Une nouvelle à lire avant le prochain train.",
    "Le panneau annonçait sept minutes de retard. L'homme au chapeau me demanda ce que j'en ferais.",
    "Je lui racontai mon enfance. Le train arriva trop tôt."],
  ["verre", "La Ville de verre", "Ines Kaddour", ["#00a8a8", "#102a43"], ["SF", "Polar & Thriller"], [A, P], 0, 4.5, 15800, 4700,
    "Dans une ville transparente, quelqu'un a réussi à disparaître.",
    "Les murs ne cachaient rien. Pourtant, l'appartement 212 était vide depuis mardi.",
    "Sur la vitre, un doigt avait tracé une flèche vers le sol."],
  ["the", "Un thé à Kpalimé", "Kossi Adjo", ["#6a8d2f", "#22300f"], ["Lectures courtes", "Romance"], [C, M], 0, 4.8, 10300, 3800,
    "Une averse, deux tasses et une promesse.",
    "La pluie les retint sous le même auvent. Elle proposa du thé à la citronnelle.",
    "Il promit de rendre la tasse. Il mit trois ans, et la rapporta pleine de fleurs."],
  ["cartes", "L'Atlas des royaumes perdus", "Aurélien Voss", ["#8e5a9f", "#1f1147"], ["Fantasy", "Histoire"], [R, L], 0.56, 4.4, 20500, 3500,
    "Chaque carte effacée emporte un pays avec elle.",
    "La cartographe gomma une rivière par erreur. Au matin, le moulin n'avait plus d'eau.",
    "Elle reprit sa plume. Il fallait maintenant redessiner de mémoire."],
];

const demoBooks: Book[] = seeds.map(
  ([id, title, author, coverGradient, categories, editorialRows, progress,
    rating, readsCount, likesCount, excerpt, first, second]) => ({
    id, title, author, coverGradient, categories, editorialRows, progress,
    rating, readsCount, likesCount, excerpt,
    chapters: [
      { id: `${id}-1`, title: "Chapitre 1", content: first },
      { id: `${id}-2`, title: "Chapitre 2", content: second },
    ],
  }),
);

export const books: Book[] = [...classics, ...demoBooks];
