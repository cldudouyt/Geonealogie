// Only historical records. Stable keys identify an individual proposed change, never an entire batch.
type Ref = [title: string, url: string];
type Parent = { kind: 'parent'; sex: 'M' | 'F'; given: string; surname: string; existing?: string };
type DateChange = { kind: 'date'; field: 'birthDateRaw' | 'deathDateRaw'; from: string; to: string };
type Archive = { kind: 'archive'; title: string; image?: string; license?: string };
export type Proposal = {
  key: string; target: string; name: string; detail: string; caution: string; refs: Ref[];
} & (Parent | DateChange | Archive);

const geneanet = (label: string, query: string): Ref => [label, 'https://gw.geneanet.org/' + query];
const isaac = geneanet('arielc1 · Isaac Aron', 'arielc1?lang=fr&n=aron&oc=4&p=isaac');
const branch = geneanet('Alain Guggenheim · Branche Aron', 'alanguggenheim?lang=fr&m=N&v=ARON');
const malka = geneanet('arielc1 · Malka Hesse', 'arielc1?lang=fr&n=hesse&p=malka+malke');
const malke = geneanet('Raphaël Schoemann · Malke Hesse', 'rschoemann?lang=en&n=hesse&p=malke');
const moise = geneanet('arielc1 · Moïse Isaac Aron','arielc1?lang=fr&n=aron&p=moise+isaac');
const moyse = geneanet('Raphaël Schoemann · Moïse Isaac Aron','rschoemann?lang=en&n=aron&p=moise+isaac');
const spanish = geneanet('mispat58 · Narciso Mercader', 'mispat58?lang=es&n=mercader+sacanella&p=narciso+modesto+juan');
const family: Ref = ['FamilySearch · G8N8-GH7', 'https://ancestors.familysearch.org/es/G8N8-GH7/pablo-mercader-marina-1884-1969'];
const inventory: Ref = ['Maisons de Strasbourg · Me Auguste Weiss, Strasbourg 4 (127), 24 décembre 1867', 'https://www.maisons-de-strasbourg.fr/vieille-ville/s/rue-de-schiltigheim/12-rue-de-schiltigheim/'];
const gross = geneanet('Jacques Libmann · Isaac Gross', 'jlibmann?lang=en&n=gross&p=isaac');
const sabine = geneanet('Jacques Libmann · Sabine Bina Gross', 'jlibmann?lang=en&n=gross&p=sabine+bina');
const phalsbourg = 'Isaac est né en 1787 selon la fiche, en 1789 selon les arbres. Vérifier le mariage du 12 mars 1810 à Phalsbourg.';
const westhouse = 'Une seule généalogie. Rechercher le contrat de mariage du 1ᵉʳ septembre 1790 à Westhouse.';
const charles = { target:'58', name:'Charles Louis DUDOUYT FROMAGE' };
const ramon = { target:'69', name:'Ramon MERCADER del RIO' };
const commons = 'https://commons.wikimedia.org/wiki/File:';
const upload = 'https://upload.wikimedia.org/wikipedia/commons/';
const shop = 'La_Gentilhommi%C3%A8re_Paris_Dudouyt_1933.png';
const buffet = 'Buffet_designed_by_Dudouyt_1937.png';
const grave = 'Ramon_mercader_grave.jpeg';

export const catalog: Proposal[] = [
  { key:'rita', target:'67', name:'Pablo MERCADER MARINA', kind:'parent', existing:'404', given:'Rita', surname:'MARINA', sex:'F',
    detail:'FamilySearch retrouve Caridad del Río, Montserrat et le décès du 21 novembre 1969. Rita Marina Bringas est aussi citée avec Narciso par Geneanet.',
    caution:'1884 ou 1885 pour Pablo, 1939 ou 1942 pour Rita. Seul le lien est proposé, aucun nom ni date ne change.', refs:[family,spanish] },
  { key:'bernarda', target:'403', name:'Narciso MERCADER', kind:'parent', given:'Bernarda', surname:'SACANELLA MERCÈ', sex:'F',
    detail:'Trois arbres associent Narciso à Joan ou Juan Mercader Baguer et Bernarda Sacanella Mercè.',
    caution:'Vérifier le baptême à Barcelone autour du 15 mai 1844. Les arbres peuvent avoir une source commune.',
    refs:[spanish,geneanet('Xavier Carreras · Narciso','xaviercarrerasc?lang=es&n=mercader+sacanella&p=narciso'),geneanet('jmascaror · Narciso','jmascaror?lang=es&n=mercader+sacanella&p=narciso')] },
  { key:'rosette', target:'196', name:'Thérèse GOUGENHEIM', kind:'parent', given:'Rosette', surname:'ARON', sex:'F',
    detail:'Le musée ANU et Geneanet donnent Baruch Gougenheim, déjà présent, et Rosette Aron comme parents de Thérèse.',
    caution:'Naissance de Thérèse en 1787 ou 1790. Les sources divergent sur le mois du décès de Rosette en 1846.',
    refs:[geneanet('arielc1 · Thérèse Gugenheim','arielc1?lang=fr&n=gugenheim&p=therese'),['Musée ANU · Arbre 8533','https://dbs.anumuseum.org.il/skn/e23402133']] },
  { key:'moise', target:'195', name:'Isaac ARON', kind:'parent', given:'Moïse Isaac', surname:'ARON', sex:'M',
    detail:'Deux généalogies remontent de Rosine et Salomon Haguenauer à Isaac, puis à Moïse Isaac Aron et Malka Hesse.', caution:phalsbourg, refs:[isaac,branch,moise] },
  { key:'malka', target:'195', name:'Isaac ARON', kind:'parent', given:'Malka', surname:'HESSE', sex:'F',
    detail:'Deux arbres relient Isaac à Malka, aussi appelée Malké. La fiche de Malka indique un mariage à Puttelange en 1779.', caution:phalsbourg, refs:[isaac,branch,malka] },
  { key:'mordekhai', target:'450', name:'Isaac GROSS', kind:'parent', given:'Moïse Mordekhaï', surname:'GROSS', sex:'M',
    detail:'La fiche de Sabine cite Isaac Gross et Jeannette Weil. Celle de cet Isaac indique Moïse Mordekhaï comme père.', caution:westhouse, refs:[gross,sabine] },
  { key:'beyle', target:'450', name:'Isaac GROSS', kind:'parent', given:'Beylé', surname:'', sex:'F',
    detail:'Jacques Libmann cite Beylé comme mère d’Isaac dit « le vieux ». Son nom de famille restera vide.', caution:westhouse, refs:[gross] },
  { key:'eugenie-date', target:'216', name:'Eugénie WEILL', kind:'date', field:'birthDateRaw', from:'', to:'15 JUL 1860',
    detail:'L’inventaire après décès de Nanette Lévy nomme les quatre enfants d’Abraham Weill. Clotilde et Isidore ont les mêmes dates que dans l’arbre.',
    caution:'Transcription à comparer à l’original. Ne pas confondre Eugénie Weill et sa tante Eugénie Lévy.', refs:[inventory] },
  { key:'rosine-date', target:'191', name:'Rosine ARON', kind:'date', field:'deathDateRaw', from:'', to:'28 OCT 1899',
    detail:'Les deux arbres retrouvent la naissance du 8 avril 1812, le mariage du 28 avril 1835 et le décès à Paris 10ᵉ.', caution:'Contrôler le registre parisien de 1899.',
    refs:[geneanet('Sylvie Gavand · Rosine Aron','sylviegavand?lang=en&n=aron&oc=1&p=rosine'),geneanet('arielc1 · Rosine Aron','arielc1?lang=fr&n=aron&oc=2&p=rosine')] },
  { key:'benjamin-date', target:'204', name:'Benjamin WEILL', kind:'date', field:'birthDateRaw', from:'1788', to:'1 APR 1788',
    detail:'Même épouse, même commune de naissance et même décès à Strasbourg le 22 juillet 1863.', caution:'Vérifier le jour dans une pièce originale de Wolfisheim.',
    refs:[geneanet('Jacques Libmann · Benjamin Wolff Weill','jlibmann?lang=en&n=weill&p=benjamin+wolff')] },
  { key:'sabine-date', target:'205', name:'Sabine Ghina GROSS', kind:'date', field:'birthDateRaw', from:'1798', to:'30 MAR 1798',
    detail:'Sabine Bina Gross, épouse de Benjamin Weill, serait née le 10 germinal an VI à Westhouse. Son décès du 8 mai 1867 concorde.',
    caution:'Vérifier la variante Ghina ou Bina dans le registre.', refs:[sabine] },
  { key:'pablo-date', target:'67', name:'Pablo MERCADER MARINA', kind:'date', field:'birthDateRaw', from:'1884', to:'1 SEP 1884',
    detail:'FamilySearch donne le jour, le mois et la même année que la fiche de Pablo. Sa conjointe et son décès concordent.',
    caution:'Geneanet indique 1885. Vérifier la naissance à Barcelone avant de préciser la date.', refs:[family,spanish] },
  { key:'bio-charles', ...charles, kind:'archive', title:'Charles Dudouyt raconté par son petit-fils',
    detail:'Lettre biographique et dossier illustré. La première page cite la naissance du 27 mars 1885 à Paris, Charles-Louis Dudouyt et Gabrielle Fromage.',
    caution:'PDF consultable chez l’éditeur. Aucun portrait ne sera remplacé.',refs:[['Sculpture 1940 · Biographie, p. 1','https://sculpture1940.com/wp-content/uploads/2020/08/Ch.-DUDOUYT_01-Biographie-2.pdf#page=1']] },
  { key:'shop1933', ...charles, kind:'archive', title:'La Gentilhommière, Paris, 1933', image:upload+'b/bc/'+shop,
    detail:'La boutique de Charles Dudouyt dans Comœdia, 18 février 1933. Collection Gallica, BnF.', caution:'Wikimedia Commons indique le domaine public.',refs:[['Comœdia · Gallica via Wikimedia Commons',commons+shop]] },
  { key:'buffet1937', ...charles, kind:'archive', title:'Buffet de Charles Dudouyt, 1937', image:upload+'5/57/'+buffet,
    detail:'Meuble de Charles Dudouyt avec une sculpture de Jean Debarre. Mobilier et Décoration, automne 1937, p. 392.',
    caution:'Wikimedia Commons indique le domaine public.',refs:[['Charles Dudouyt · Gallica via Wikimedia Commons',commons+buffet]] },
  { key:'inventory1867', target:'198', name:'Nanette Rosine LEVY', kind:'archive', title:'Inventaire de succession de Nanette Lévy, 1867',
    detail:'La transcription cite Abraham, Clotilde, Isidore, Eugénie et Camille. Rechercher « Nanette Levy » dans la page.',
    caution:'La transcription indique mars au lieu de mai pour sa naissance. Aucune date ne sera modifiée.', refs:[inventory] },
  { key:'caridad', target:'66', name:'Caridad Eustacia María DEL RIO HERNANDEZ', kind:'archive', title:'Caridad del Río dans la presse historique catalane',
    detail:'Soledad Bengoechea, Catxipanda, 30 mars 2023, section Caridad del Río. Le mariage du 7 janvier 1911 concorde.',
    caution:'Le jour de naissance et le nom du conjoint diffèrent de la fiche. Article de contexte uniquement.',refs:[['Catxipanda · Article en catalan','https://catxipanda.tothistoria.cat/blog/2023/03/30/algunes-mai-tornaren-una-mirada-a-les-milicianes-catalanes-2-per-soledad-bengoechea/']] },
  { key:'grave2016', ...ramon, kind:'archive', title:'Sépulture de Ramón Mercader à Moscou', image:upload+'7/79/'+grave,
    detail:'Cimetière de Kountsevo, cliché d’amadalvarez, 2016. Photographie présentée sans modification.',
    caution:'amadalvarez · CC BY-SA 3.0', license:'https://creativecommons.org/licenses/by-sa/3.0/',refs:[['amadalvarez · Wikimedia Commons',commons+grave]] },
  { key:'presse1940', ...ramon, kind:'archive', title:'Ramón Mercader dans Socialist Appeal, 1940',
    detail:'Document de presse du 14 septembre 1940, The Militant. La légende mentionne plusieurs identités de Ramón Mercader.',
    caution:'Lien vers la notice uniquement. Le statut de domaine public indiqué concerne les États-Unis.',refs:[['The Militant · Wikimedia Commons',commons+'Frank_Jackson_aka_Jacques_Mornard_Vandendresched_aka_Jaime_Ram%C3%B3n_Mercader_del_R%C3%ADo.jpg']] },
  { key:'simon', target:'research-malka', name:'Malka HESSE', kind:'parent', given:'Simon Mendel', surname:'HESSE', sex:'M',
    detail:'Deux généalogies citent le père de Malka et le même décès le 14 septembre 1808.', caution:'Variante Simon Abraham Mendel. Vérifier la filiation à Puttelange.',
    refs:[malka,malke,geneanet('Raphaël Schoemann · Simon','rschoemann?lang=en&n=hesse&p=simon+mendel')] },
  { key:'egle', target:'research-malka', name:'Malka HESSE', kind:'parent', given:'Eglé', surname:'EMMERICH', sex:'F',
    detail:'Deux arbres donnent le même couple et la naissance d’Eglé à Metz le 22 avril 1731.', caution:'Vérifier le mariage avec Simon en 1753.',
    refs:[malka,malke,geneanet('Raphaël Schoemann · Eglé','rschoemann?lang=en&n=emmerich&p=egle'),geneanet('arielc1 · Eglé','arielc1?lang=fr&n=emmerich&p=egle+oegle')] },
  { key:'marx', target:'research-moise', name:'Moïse Isaac ARON', kind:'parent', given:'Isaac Marx', surname:'ARON', sex:'M',
    detail:'Deux arbres relient Moïse Isaac à Isaac Marx Aron, mort en 1772.', caution:'Les arbres divergent sur la commune de naissance du fils. Contrôler Fénétrange et Puttelange.', refs:[moise,moyse] },
  { key:'knendel', target:'research-moise', name:'Moïse Isaac ARON', kind:'parent', given:'Knendel Goudchaux', surname:'LEVY', sex:'F',
    detail:'Les deux fiches de Moïse Isaac donnent Knendel Goudchaux Levy pour mère.', caution:'Vérifier les variantes du prénom et les unions du père.',refs:[moise,moyse] },
];
