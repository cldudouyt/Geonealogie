import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];

const lucienneN: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · naissance n° 23 · 2 E 8567, vue 16',
  'https://archives.eure.fr/ark:/26335/4c796tj3sb05/bf8f0995-e31f-433c-9a3f-7470a69690fb'];
const lucienneD: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · décès n° 20 · 2 E 8567, vue 9',
  'https://archives.eure.fr/ark:/26335/z60nsbc3glrh/e9c59788-273b-4b6b-ad27-73103adf932f'];
const tableD: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · table des décès de 1925 · 2 E 8567, vue 10',
  'https://archives.eure.fr/ark:/26335/z60nsbc3glrh/d3427736-0987-421b-b220-745da106f969'];
const jack: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · naissance n° 10 · 2 E 8567, vue 6',
  'https://archives.eure.fr/ark:/26335/wfb6qvgp8j50/16a67086-0a1e-437d-8b7e-2a3210ea7475'];
const raymonde: Ref = ['AD 27 · Mandeville · naissance n° 1 · 2 E 8261, vue 2',
  'https://archives.eure.fr/ark:/26335/mxfv87rqwhln/10e4ce46-2923-4bb2-be50-9bbaeafb535f'];
const mariage: Ref = ['AD 27 · Venon · mariage n° 7 · 2 E 8763, vue 5',
  'https://archives.eure.fr/ark:/26335/1bm8c5d9f6vw/8ec6fd7d-9012-4cbb-b167-2cc589b3f517'];
const jeanne: Ref = ['AD 27 · Venon · naissance n° 2 · 8 Mi 5096, vue 384',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/249cc7e5-b3a2-4ba1-8e06-74c1599e10c9'];
const andre: Ref = ['AD 27 · Mandeville · naissance n° 5 · 2 E 8261, vue 3',
  'https://archives.eure.fr/ark:/26335/1mfvklt304hp/9fcca03e-7134-44d8-8d05-4f8a196a713c'];
const andreSuite: Ref = ['AD 27 · Mandeville · suite du n° 5 · 2 E 8261, vue 4',
  'https://archives.eure.fr/ark:/26335/1mfvklt304hp/c713c894-ff91-4f95-af42-8470e8919839'];
const emelie: Ref = ['AD 27 · Nassandres · naissance n° 38 · 2 E 6977, vue 23',
  'https://archives.eure.fr/ark:/26335/pvm93qcslxr6/d41925e6-c25a-4326-a175-4f9324bca0c7'];
const emelieSuite: Ref = ['AD 27 · Nassandres · suite du n° 38 · 2 E 6977, vue 24',
  'https://archives.eure.fr/ark:/26335/pvm93qcslxr6/fe0ab2a1-6d57-4978-b581-184c712dfe32'];
const therese: Ref = ['AD 27 · Nassandres · début de la naissance n° 7 · 2 E 6977, vue 4',
  'https://archives.eure.fr/ark:/26335/ktzbpf9l4q1g/0b857070-877b-485d-b6a1-0690317d6912'];
const thereseSuite: Ref = ['AD 27 · Nassandres · suite du n° 7 · 2 E 6977, vue 5',
  'https://archives.eure.fr/ark:/26335/ktzbpf9l4q1g/37e2d236-da48-4e2d-808b-4a21b09e0652'];
const lucien: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · naissance n° 13 · 2 E 8567, vue 9',
  'https://archives.eure.fr/ark:/26335/94bptwzlc8r3/a326b056-0cb9-45e5-a39d-a87f0b73cb2a'];
const tableN: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · table décennale des naissances de 1923 à 1932 · 2 E 8567, vue 2',
  'https://archives.eure.fr/ark:/26335/9tsgwm0j1q4n/67cd80bd-cda6-42a4-b36d-32c23ce301d7'];
const berthe: Ref = ['AD 27 · Douains · naissance n° 2 et mentions marginales · 8 Mi 4757, vue 523',
  'https://archives.eure.fr/ark:/26335/krbz26p8m3w1/bc684315-447d-44a3-b8c6-ef0a9d674ab3'];
const douains: Ref = ['AD 27 · Douains · table annuelle de 1891 · 8 Mi 4757, vue 512',
  'https://archives.eure.fr/ark:/26335/krbz26p8m3w1/4f15df42-5b15-4b87-a82f-895b5c933ce1'];

const raymond: Ref = ['AD 27 · Cesseville · naissance n° 4 · 8 Mi 4682, vue 424',
  'https://archives.eure.fr/ark:/26335/w2jhq0g7kpdm/3ab7e923-9920-4b25-9fc9-ae22665cdc3f'];
const college: Ref = ['Collège de France · François Gros, chaire de Biochimie cellulaire',
  'https://www.college-de-france.fr/fr/personne/francois-gros'];
const pasteur: Ref = ['Institut Pasteur · Portrait et parcours de François Gros',
  'https://www.pasteur.fr/fr/en-ce-moment/espace-presse/communiques-et-dossiers-de-presse/deces-du-professeur-francois-gros-le-18-fevrier-2022'];
const monde: Ref = ['Le Monde · Claude Maupomé, productrice à France Musique, 15 avril 2006',
  'https://www.lemonde.fr/disparitions/article/2006/04/15/claude-maupome-productrice-a-france-musique_762119_3382.html'];
const insee: Ref = ['Insee · deces-2006.txt · Maupomé, Claude Françoise Marie-Pierre · 65258, acte n° 53',
  'https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees'];
const lucienne = {target:'129',name:'Lucienne Henriette Émelie HOUDET'};
const gros = {target:'733',name:'François GROS'};
const maupome = {target:'910',name:'Claude MAUPOMÉ'};
const prenom = 'Les deux actes portent « Émilienne » en troisième prénom. La fiche conserve « Émelie » en attendant ta vérification.';
const rol = '%28Championnat_du_monde_de_ping-pong%2C_salle_Marbeuf%2C_le_joueur_fran%C3%A7ais_Michel%29_Haguenauer_-_%28photographie_de_presse%29_-_%28Agence_Rol%29_-_btv1b53288736k.jpg';
const mercader = 'Ram%C3%B3n_Mercader_%281953%29_%28cropped%29.jpg';
const commons = 'https://commons.wikimedia.org/wiki/File:';
const upload = 'https://upload.wikimedia.org/wikipedia/commons/';

export const heritage: Proposal[] = [
  {key:'haguenauer-marbeuf',target:'825',name:'Michel HAGUENAUER',kind:'archive',title:'Michel Haguenauer aux championnats du monde de 1933',
    image:upload+'5/52/'+rol, locator:'Paris · salle Marbeuf · décembre 1933 · Agence Rol, 177155',
    detail:'La légende identifie Michel Haguenauer. Il représente la France aux huitièmes championnats du monde de tennis de table, organisés à Paris du 2 au 10 décembre 1933. L’équipe masculine termine cinquième.',
    caution:'La photographie documente sa carrière sportive. La date de naissance de la fiche reste inchangée.',
    refs:[['Agence Rol · BnF · Domaine public · Wikimedia Commons',commons+rol],['BnF · Gallica, photographie de presse','https://gallica.bnf.fr/ark:/12148/btv1b53288736k'],['FFTT · Les premiers championnats à Paris','https://www.fftt.com/gouvernance-federale/']]},
  {key:'lucienne-houdet-1919',...lucienne,kind:'archive',civilEvent:'Naissance',title:'Naissance de Lucienne Henriette Émilienne Houdet',
    locator:'Saint-Aquilin-de-Pacy · 27 octobre 1919 · vue 16 à droite',
    detail:'Lucienne naît à trois heures du matin. Son père Joseph Alphonse Émile Houdet est journalier. Sa mère Émilienne Lédos est ménagère.',
    caution:prenom,refs:[lucienneN,lucienneD]},
  {key:'lucienne-houdet-1925',...lucienne,kind:'archive',civilEvent:'Décès',title:'Décès de Lucienne Houdet à cinq ans',
    locator:'Saint-Aquilin-de-Pacy · 7 octobre 1925 · vue 9 en haut à gauche',
    detail:'L’acte dressé le 8 octobre situe le décès la veille à quatorze heures. Il nomme Joseph Alphonse Émile Houdet, ouvrier chocolatier, et Émilienne Lédos. L’âge concorde avec le registre de 1919.',
    caution:prenom,refs:[lucienneD,tableD,lucienneN]},
  {key:'langlois-duchesne-1922',target:'124',name:'Raymond Albert LANGLOIS',kind:'archive',civilEvent:'Mariage',title:'Mariage de Raymond Albert Langlois et Jeanne Joséphine Irène Duchesne',
    locator:'Venon · 13 mai 1922 · vue 5 en bas à gauche puis à droite',
    detail:'Raymond, cultivateur à Mandeville, est le fils de César Sénateur Langlois et d’Albertine Eugénie Barge. Jeanne, domestique à Venon, est la fille de Désiré Timothée Duchesne et de Léontine Adeline Crestey. Les époux déclarent ne pas avoir fait de contrat de mariage.',
    caution:'Le mariage indique le 12 mai 1902 pour la naissance de Jeanne. Son acte de naissance, dressé le 3 mai, indique le 2 mai. Sa marge confirme le mariage du 13 mai 1922. Aucune date ne sera remplacée.',
    refs:[mariage,jeanne,raymond]},
  {key:'jack-houdet-1924',target:'120',name:'Jack Gaston Emile HOUDET',kind:'archive',civilEvent:'Naissance',title:'Naissance de Jack Gaston Émile Houdet',
    locator:'Saint-Aquilin-de-Pacy · 25 août 1924 · vue 6 à gauche',
    detail:'Jack est né à 18 h 30. La déclaration du 26 nomme Joseph Alphonse Émile Houdet, ouvrier chocolatier né à Manneville-sur-Risle, et Émilienne Lédos, née à Douains. La marge indique son mariage avec Raymonde Marie Langlois le 7 septembre 1946 à Pacy-sur-Eure.',
    caution:'La mention en marge donne une piste pour retrouver le registre des mariages de 1946.',refs:[jack,raymonde]},
  {key:'raymonde-langlois-1925',target:'121',name:'Raymonde Marie LANGLOIS',kind:'archive',civilEvent:'Naissance',title:'Naissance de Raymonde Marie Langlois',
    locator:'Mandeville · 2 avril 1925 · vue 2 à gauche',
    detail:'Raymonde est née à une heure du matin. Raymond Albert Langlois, ouvrier agricole, déclare la naissance à dix heures. La mère est Jeanne Joséphine Irène Duchesne, domestique. Leur mariage figure au registre de Venon.',
    caution:'Le lieu de décès reste à vérifier entre Gaillon et Vernon.',refs:[raymonde,mariage,jack]},
  {key:'andre-langlois-1923',target:'142',name:'André LANGLOIS',kind:'archive',civilEvent:'Naissance',title:'Naissance d’André Gaston Jean Langlois',
    locator:'Mandeville · 4 mai 1923 · vue 3 en bas à droite puis vue 4 à gauche',
    detail:'Né à 23 heures, André est déclaré le 5 mai par Raymond Albert Langlois, ouvrier agricole. L’acte nomme sa mère Jeanne Joséphine Irène Duchesne. Les mêmes parents figurent sur la naissance de Raymonde en 1925.',
    caution:'La fiche porte le seul prénom André. Les autres prénoms pourront aider à vérifier le décès.',refs:[andre,andreSuite,raymonde,mariage]},
  {key:'emelie-houdet-1908',target:'128',name:'Émelie Charlotte HOUDET',kind:'archive',civilEvent:'Naissance',title:'Naissance d’Émelie Charlotte Houdet',
    locator:'Nassandres · 13 décembre 1908 · vue 23 en bas à droite puis vue 24 à gauche',
    detail:'Née à 21 heures, Émelie est déclarée le lendemain. Ses parents Joseph Alphonse Émile Houdet et Émilienne Lédos sont journaliers. L’acte rappelle leur mariage du 7 septembre 1907.',
    caution:'La mention marginale du mariage avec Gaston Falourd complète la lecture de la fiche.',refs:[emelie,emelieSuite]},
  {key:'therese-houdet-1911',target:'130',name:'Marie-Thérèse HOUDET',kind:'archive',civilEvent:'Naissance',title:'Naissance de Marie-Thérèse Houdet et mentions de ses unions',
    locator:'Nassandres · 11 mars 1911 · vue 4 tout en bas à droite puis vue 5 à gauche',
    detail:'Marie-Thérèse naît à trois heures de l’après-midi. L’acte nomme Joseph Alphonse Émile Houdet et Émilienne Lédos, mariés le 7 septembre 1907. La marge mentionne deux mariages et un divorce.',
    caution:'Rechercher les mariages à Amiens et à Mantes-la-Ville avant de créer les fiches des conjoints.',refs:[therese,thereseSuite]},
  {key:'lucien-houdet-1913',target:'132',name:'Lucien Joseph Marcel HOUDET',kind:'archive',civilEvent:'Naissance',title:'Naissance de Lucien Joseph Marcel Houdet',
    locator:'Saint-Aquilin-de-Pacy · 30 mai 1913 · vue 9 en bas à gauche',
    detail:'Lucien est né à 19 heures. Joseph Alphonse Émile Houdet est ouvrier chocolatier et Émilienne Lédos ménagère. Parmi les témoins figure Eugène Joseph Honoré Lédos, journalier de 53 ans.',
    caution:'Le nom et l’âge du témoin concordent avec ceux du grand-père maternel. La qualité de grand-père reste à vérifier séparément.',refs:[lucien]},
  {key:'berthe-juliette-ledos',target:'148',name:'Juliette LEDOS',kind:'archive',civilEvent:'Naissance',title:'Berthe et Juliette Lédos seraient-elles la même personne ?',
    locator:'Douains · 11 février 1892 · vue 523 en bas à gauche et marge de la page droite',
    detail:'L’acte du 12 février donne Berthe, née la veille à 21 heures de Joseph Honoré Lédos et Eugénie Émilie Rouland. La marge indique un décès à Drancy le 8 décembre 1969, comme pour Juliette. Une autre mention renvoie à un mariage à Paris 18ᵉ le 17 juin 1919.',
    caution:'Le prénom et l’année diffèrent de la fiche Juliette, née en 1891. La table de Douains de 1891 ne mentionne pas de naissance Lédos. Éviter de créer une seconde sœur.',
    hold:'Comparer les prénoms, les parents et le conjoint sur le mariage de Paris 18ᵉ ou sur le décès de Drancy avant de rattacher cet acte.',
    refs:[berthe,douains,['Archives de Paris · Mariages, 18ᵉ arrondissement, juin 1919','https://archives.paris.fr/archives-numerisees/etat-civil-de-paris/etat-civil-a-partir-de-1860/actes-detat-civil']]},
  {key:'jean-houdet-table',target:'131',name:'Jean Marie HOUDET',kind:'archive',title:'Un Jean Houdet dans la table des naissances de 1926',
    locator:'Saint-Aquilin-de-Pacy · vue 2 · colonne de gauche, sous Jack',
    detail:'Une naissance Houdet du 16 décembre 1926 correspond à la date et à la commune de Jean. On lit Jean et Roger parmi les prénoms.',
    caution:'Les prénoms suivants diffèrent de la fiche. La table ne donne pas les parents.',hold:'Vérifier les prénoms et les parents dans l’acte du 16 décembre 1926.',refs:[tableN]},
  {key:'jeanine-houdet-table',target:'133',name:'Jeanine HOUDET',kind:'archive',title:'Une naissance Houdet du 25 février 1929',
    locator:'Saint-Aquilin-de-Pacy · vue 2 · haut de la colonne de droite',
    detail:'La table mentionne les prénoms Lucienne et Émilienne pour une naissance à la date de la fiche de Jeanine. Ces prénoms apparaissent aussi dans le relevé de décès de Janine aux Mureaux.',
    caution:'La table seule ne prouve pas l’identité de Jeanine ou sa filiation.',hold:'Comparer la naissance du 25 février 1929 au décès n° 53 des Mureaux en 2019.',refs:[tableN,['Insee · deces-2019.txt · Les Mureaux, acte n° 53',insee[1]]]},
  {key:'ramon-portrait-1953',target:'69',name:'Ramon MERCADER del RIO',kind:'archive',title:'Portrait de Ramón Mercader publié en 1953',
    image:upload+'7/71/'+mercader,detail:'Portrait reproduit par le journal brésilien Correio Paulistano dans son édition du 25 août 1953. La notice permet de consulter la photographie avant recadrage.',
    caution:'1953 est l’année de publication. La date de prise de vue est inconnue.',
    refs:[['Auteur inconnu · Correio Paulistano · Recadrage Wikimedia Commons · Domaine public au Brésil et aux États-Unis',commons+mercader]]},
  {key:'simone-weil-photo-1921',target:'317',name:'Simone WEILL',kind:'archive',title:'Simone Weil en 1921',
    image:upload+'1/1c/Simone_Weil_-_1921.jpg',
    detail:'Ce portrait de Simone enfant, daté de 1921, complète la photographie familiale de 1916 en Mayenne. La notice cite la biographie La Vie de Simone Weil de Simone Pétrement.',
    caution:'Le photographe est inconnu. La notice et la BnF écrivent Weil avec un seul l. La graphie de la fiche est conservée.',
    refs:[['Auteur inconnu · Wikimedia Commons · Domaine public selon la notice',commons+'Simone_Weil_-_1921.jpg'],['BnF · Simone Weil','https://catalogue.bnf.fr/ark:/12148/cb119290024']]},
  {key:'andre-weil-photo',target:'318',name:'Andre WEILL',kind:'archive',title:'Portrait du mathématicien André Weil par Konrad Jacobs',
    image:upload+'a/af/Weil.jpg',license:'https://creativecommons.org/licenses/by-sa/2.0/de/',
    detail:'La collection photographique du centre de recherches mathématiques d’Oberwolfach conserve ce portrait sous le numéro 4448. La biographie de St Andrews permet de recouper l’identité du frère de Simone Weil.',
    caution:'La fiche utilise la graphie Weill et une autre date de naissance. La correction de date est proposée séparément.',
    refs:[['Konrad Jacobs · MFO, Oberwolfach · Wikimedia Commons',commons+'Weil.jpg'],['Oberwolfach · photographie 4448','https://opc.mfo.de/detail?photo_id=4448'],['St Andrews · La famille Weil','https://mathshistory.st-andrews.ac.uk/HistTopics/Weil_family/']]},
  {key:'delrieu-brevets',target:'425',name:'Louis DELRIEU',kind:'archive',title:'Louis Delrieu, de l’école au pilotage · Biographie illustrée',
    detail:'Né à Lavardac, Louis Delrieu exerce comme instituteur avant de devenir pilote. À Avord, il obtient le brevet militaire n° 1218 le 19 juillet 1915, puis le brevet de la Fédération aéronautique internationale n° 2250 le 14 août. Le récit illustré retrace ses débuts dans l’aviation.',
    caution:'Consulter les photographies sur le site de l’association. Ce parcours ne permet pas de confirmer un mariage avec Caridad del Río.',
    refs:[['Les Amis de L’Envol des Pionniers · Louis Delrieu, « Don Luis »','https://amis-envol-pionniers.fr/louis-delrieu-don-luis/']]},
  {key:'francois-gros-parcours',...gros,kind:'archive',title:'François Gros et la découverte de l’ARN messager · Biographie',
    detail:'En 1961, François Gros participe à la découverte de l’ARN messager. Il occupe ensuite la chaire de biochimie cellulaire au Collège de France de 1973 à 1996. L’Institut Pasteur publie un portrait et retrace ses travaux.',
    caution:'Le 24 avril 1925 et la profession concordent avec la fiche. Le décès fait l’objet d’une proposition distincte.',refs:[pasteur,college]},
  {key:'francois-gros-2022',...gros,kind:'date',field:'deathDateRaw',from:'',to:'18 FEB 2022',
    detail:'Le Collège de France donne la naissance du 24 avril 1925 et le décès du 18 février 2022. L’Institut Pasteur confirme ce décès.',
    caution:'La fiche décrit bien le professeur de biologie moléculaire. Seule la date de décès sera ajoutée.',refs:[college,pasteur]},
  {key:'maupome-radio',...maupome,kind:'archive',title:'Claude Maupomé, quinze ans de rendez-vous le dimanche · Biographie',
    detail:'Productrice à France Musique, Claude Maupomé reçoit ses invités le dimanche pendant quinze ans. Le portrait publié par Le Monde en avril 2006 évoque sa voix et l’art avec lequel elle menait ses entretiens.',
    caution:'L’article confirme le métier et le mois de décès de la fiche. Il ne documente pas ses liens familiaux.',refs:[monde]},
  {key:'maupome-2006',...maupome,kind:'date',field:'deathDateRaw',from:'MAR 2006',to:'31 MAR 2006',
    detail:'Le Monde annonce le décès de la productrice le vendredi 31 mars. Le fichier Insee recense Claude Françoise Marie-Pierre Maupomé, décédée le 31 mars 2006 à Lannemezan, acte n° 53.',
    caution:'Seul le jour sera précisé. Pour confirmer l’état civil complet, demander l’acte à Lannemezan.',refs:[monde,insee]},
];
