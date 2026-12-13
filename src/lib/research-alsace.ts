import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];
const tree = (label:string, query:string):Ref => [label,'https://gw.geneanet.org/'+query];
const benoit = {target:'431', name:'Benoit (Baruch) LEVY'};
const anna = {target:'432', name:'Anna (Hanna) DREYFUSS'};
const samuel = {target:'433', name:'Samuel (Hertzel Borich) LEVY'};
const esther = {target:'434', name:'Esther WEILL'};
const wallich = {target:'579', name:'Isaac WALLICH'};

const baruch = tree('Isabelle Merlet · Baruch Lévy','imerlet?lang=en&n=levy&p=baruch+benedict+benoit');
const benedict = tree('Jacques Libmann · Benoît Baruch Lévy','jlibmann?lang=en&n=levy&p=benoit+baruch');
const benedic = tree('Muriel Lévy · Benoit Benedic Baruch Levy','muriellise?lang=en&n=levy&p=benoit+benedic+baruch');
const hanne = tree('Isabelle Merlet · Hanne Dreyfus','imerlet?lang=en&n=dreyfus&p=hanne+anne');
const anne = tree('Jacques Libmann · Anne Dreyfuss','jlibmann?lang=en&n=dreyfuss&oc=1&p=anne');
const salman = tree('Isabelle Merlet · Salman Dreyfus','imerlet?lang=en&n=dreyfus&p=salman+salomon');
const salomon = tree('Jacques Libmann · Salomon Dreyfuss','jlibmann?lang=en&n=dreyfuss&oc=5&p=salomon');
const hirtzel = tree('Isabelle Merlet · Naftaly Hirtzel Lévy','imerlet?lang=en&n=levy&p=naftaly+hirtzel+hertzel+samuel');
const levi = tree('Jacques Libmann · Samuel Salomon Lévi','jlibmann?lang=en&n=levi&p=samuel+salomon');
const weil = tree('Isabelle Merlet · Esther Weil','imerlet?lang=en&n=weil&oc=3&p=esther');
const ester = tree('Jacques Libmann · Ester Weil','jlibmann?lang=en&n=weil&oc=1&p=ester');
const alsace:Ref = ['Zeydele · Registres de Lauterbourg','https://zeydele.com/towns/fr/lauterbourg'];
const frankfurt:Ref = ['Université de Francfort · Geschichte der Familie Wallich, p. 281–282 (PDF)','https://sammlungen.ub.uni-frankfurt.de/cm/download/pdf/2829791'];
const cgj:Ref = ['Cercle de généalogie juive · Ascendance Weil-Cahen, nos 186, 372 et 373','https://www.genealoj.org/fr/famille-weilcahen-paris'];
const josua = tree('Emmanuel Foa · Moses Moïse Josua Wallich','efoa10?lang=de&n=wallich&p=moses+moise+josua');
const isaac = tree('Raphaël Schoemann · Isaac Wallich','rschoemann?lang=en&n=wallich&p=isaac');
const seebach = 'Deux arbres identifient le couple Borig Lévy et Vogel Meyer comme parents de Samuel, époux d’Esther Weil et père de Rosine.';
const contract = 'Comparer le contrat de mariage du 27 novembre 1787 à Soultz-sous-Forêts avec le décès de Samuel. La fiche indique 1823, les arbres 1812.';
const estherCheck = 'Retrouver le contrat de mariage de 1787 cité par Isabelle Merlet. Jacques Libmann ne précise pas les parents d’Esther.';
const estherHold = 'Filiation issue d’un seul arbre. Le contrat reste à lire.';

export const alsaceResearch: Proposal[] = [
  { key:'borig-levy', ...samuel, kind:'parent', given:'Borig', surname:'LEVY', sex:'M',
    detail:seebach+' Le père est aussi appelé Baruch.', caution:contract, refs:[hirtzel,levi] },
  { key:'vogel-meyer', ...samuel, kind:'parent', given:'Vogel', surname:'MEYER', sex:'F',
    detail:seebach, caution:contract, refs:[hirtzel,levi] },
  { key:'salomon-ried', ...anna, kind:'parent', given:'Salomon', surname:'DREYFUSS', sex:'M',
    detail:'Deux généalogies rattachent Anne, épouse de Benoît Lévy, à Salomon ou Salman Dreyfus et à Rosine. Toutes deux situent le décès du père à Riedseltz en 1816.',
    caution:'Comparer les noms des parents dans l’acte de décès d’Anne à Lauterbourg. Le patronyme varie entre Dreyfus et Dreyfuss.', refs:[hanne,anne,salman,salomon] },
  { key:'rosele-ried', ...anna, kind:'parent', given:'Rosine', surname:'', sex:'F',
    detail:'Roselé ou Rosine est donnée comme mère d’Anne et compagne de Salomon Dreyfus dans les deux arbres.',
    caution:'La fiche proposée conserve uniquement le prénom. Seul Jacques Libmann donne le nom Loebel. Vérifier le mariage signalé à Soultz-sous-Forêts le 4 juin 1762.',
    refs:[hanne,anne,tree('Jacques Libmann · Rosine Loebel','jlibmann?lang=en&n=loebel&p=rosine'),salman] },
  { key:'baruch-1825', ...benoit, kind:'date', field:'deathDateRaw', from:'', to:'25 DEC 1825',
    detail:'Trois arbres indiquent le même jour à Lauterbourg pour Benoît Baruch Lévy, père de Mathieu. Isabelle Merlet précise la maison nº 106 et cite le neveu Emmanuel.',
    caution:'Contrôler les témoins sur l’acte de décès. Le nom des parents reste incertain.', refs:[baruch,benedict,benedic] },
  { key:'hanne-1837', ...anna, kind:'date', field:'deathDateRaw', from:'', to:'18 MAR 1837',
    detail:'Deux arbres donnent cette date à Lauterbourg pour Hanne ou Anne, épouse de Benoît Lévy et mère de Mathieu.',
    caution:'Isabelle Merlet cite le registre des décès de 1837. L’acte original reste à lire.', refs:[hanne,anne] },
  { key:'rosine-1871', target:'430', name:'Rosine LEVY', kind:'date', field:'deathDateRaw', from:'', to:'24 APR 1871',
    detail:'La naissance du 24 novembre 1798 à Niederseebach et le mariage avec Mathieu Lévy le 23 avril 1823 à Lauterbourg concordent avec la fiche familiale.',
    caution:'Seul Jacques Libmann donne le jour du décès. Consulter l’acte de Lauterbourg avant de retenir cette date.',
    refs:[tree('Jacques Libmann · Rosine Lévi','jlibmann?lang=en&n=levi&oc=22&p=rosine'),tree('Isabelle Merlet · Rosine Lévy','imerlet?lang=en&n=levy&oc=4&p=rosine')] },
  { key:'lauterbourg-1786', ...anna, kind:'archive', title:'Lauterbourg · Registre de la communauté israélite, 1784–1789',
    detail:'Chercher la transcription du mariage de Baruch Lévy et Hanne Dreyfus du 5 juillet 1786. Isabelle Merlet renvoie à la vue 2 sur 7.',
    caution:'Lien vers le registre complet. La vue indiquée reste à vérifier. Aucune date de mariage ne sera ajoutée.',
    refs:[['Archives d’Alsace · 8 E 261/167','https://archives67.alsace.eu/ark:/78665/1993601/dao/0'],alsace,baruch] },
  { key:'lauterbourg-1808', ...benoit, kind:'archive', title:'Lauterbourg · Prise de nom de 1808',
    detail:'Isabelle Merlet signale la famille le 27 octobre 1808. Comparer les prénoms Baruch et Bénédict et relever les membres du foyer.',
    caution:'Lien vers le registre complet. La déclaration originale reste à vérifier.',
    refs:[['Archives d’Alsace · 5 E 544/2','https://archives67.alsace.eu/ark:/78665/1994107/dao/0'],alsace,baruch,hanne] },
  { key:'wallich-tables', ...wallich, kind:'archive', title:'Les Wallich de Worms et de Metz · Tableaux généalogiques',
    detail:'Page imprimée 281, section IV, le tableau de Worms place Isaak sous Moses Josua Rofe Wallich. La page 282 permet de comparer avec la branche de Metz.',
    caution:'Le tableau de Metz comporte une incertitude sur la filiation d’Isaak. Le document seul ne permet pas de réunir ces deux mentions.', refs:[frankfurt,cgj,josua] },
  { key:'salomon-1816', target:'research-salomon-ried', name:'Salomon DREYFUSS', kind:'date', field:'deathDateRaw', from:'', to:'20 JAN 1816',
    detail:'Les deux généalogies donnent ce jour à Riedseltz pour le père d’Anne.', caution:'Consulter le registre des décès de Riedseltz en 1816. Les lieux de naissance proposés divergent.', refs:[salman,salomon] },
  { key:'hertzel-1812', ...samuel, kind:'date', field:'deathDateRaw', from:'1823', to:'16 APR 1812',
    detail:'Les deux arbres situent le décès à Niederseebach le 16 avril 1812. Isabelle Merlet indique la vue 3 sur 4 du registre de Seebach.',
    caution:'Comparer l’acte avec le mariage de sa fille Rosine en 1823 pour vérifier si Samuel y est dit décédé.',
    hold:'La fiche indique 1823. Conserver cette année en attendant la lecture des actes.', refs:[hirtzel,levi] },
  { key:'goetschel-lauterbourg', ...benoit, kind:'parent', given:'Goetschel', surname:'LEVY', sex:'M',
    detail:'Isabelle Merlet et Muriel Lévy proposent Goetschel Lévy. Jacques Libmann indique Götschel Feis.',
    caution:'Rechercher le nom du père dans le mariage de 1786 et le décès de 1825.', hold:'Le patronyme du père reste à établir.', refs:[baruch,benedic,benedict] },
  { key:'menel-lauterbourg', ...benoit, kind:'parent', given:'Menel', surname:'MEYER', sex:'F',
    detail:'La mère porte le nom Meyer, avec les prénoms Mena ou Menel, Nennel ou Nenna, voire Marie Anne selon les arbres.',
    caution:'Vérifier l’identité du couple parental dans les actes de Benoît.', hold:'Les prénoms et l’identité du conjoint divergent.', refs:[baruch,benedic,benedict] },
  { key:'moise-baruch', ...esther, kind:'parent', given:'Moïse', surname:'BARUCH', sex:'M',
    detail:'Isabelle Merlet cite Mausche ou Moïse Baruch comme père d’Esther Weil, épouse de Samuel.', caution:estherCheck, hold:estherHold, refs:[weil,ester,hirtzel] },
  { key:'dreine-isaac', ...esther, kind:'parent', given:'Dreiné', surname:'ISAAC', sex:'F',
    detail:'Isabelle Merlet nomme Dreiné Isaac, également appelée Krainé ou Dreinel, comme mère d’Esther.', caution:estherCheck, hold:estherHold, refs:[weil,ester,hirtzel] },
  { key:'gulben-schwann', ...wallich, kind:'parent', given:'Gulben', surname:'SCHWANN', sex:'F',
    detail:'Le Cygne d’Or de Worms, mentionné sur la fiche de Josué, apparaît chez Emmanuel Foa sous le nom « zum goldenen Schwan ». Le Cercle de généalogie juive et Raphaël Schoemann indiquent Gulben Schwann pour mère d’Isaac.',
    caution:'Le Cercle situe le décès d’Isaac en 1620, Raphaël Schoemann en 1632 et Emmanuel Foa en 1636.',
    hold:'Distinguer les homonymes de Worms et de Metz avant d’ajouter une mère.', refs:[cgj,isaac,josua,frankfurt] },
];
