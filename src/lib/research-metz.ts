import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];
const samuel = {target:'570', name:'Samuel TRENEL'};
const fratche = {target:'516', name:'Fratché DENNERY'};
const suzanne = {target:'517', name:'Suzanne Cécile DENNERY'};
const isaac = {target:'574', name:'Isaac TRENEL'};
const cgj:Ref = ['Cercle de généalogie juive · Tableau Weil-Cahen, nos 92, 184–185 et 368–371','https://www.genealoj.org/fr/famille-weilcahen-paris'];
const anu:Ref = ['Musée ANU · Arbre 8533, Salomon Grotwohl','https://dbs.anumuseum.org.il/skn/en/c6/e23409080/Personalities/Grotwohl_Salomon_Schlomo_Zalman'];
const trenel:Ref = ['Joëlle Meyer · Samuel Trénel né Grotwohl','https://gw.geneanet.org/joelle241?lang=de&n=trenel+ne+grotwohl&p=samuel+salomon'];
const salomon:Ref = ['Joëlle Meyer · Salomon Grotwol dit Trénel','https://gw.geneanet.org/joelle241?lang=de&n=schuh+grotwol+dit+trenel&p=salomon+schlomo+zalman'];
const edel:Ref = ['Joëlle Meyer · Edel Oppenheim','https://gw.geneanet.org/joelle241?lang=de&n=oppenheim&p=edel'];
const revue:Ref = ['Généalogie Lorraine · nº 161, septembre 2011, p. 38–39','https://www.genealogie-lorraine.fr/file/revue/161%20Genealogie%20Lorraine.pdf'];
const fratie:Ref = ['Muriel Lévy · Fratié Fratche Fanny Ennery','https://gw.geneanet.org/muriellise?lang=en&n=ennery&p=fratie+fratche+fanny'];
const fanny:Ref = ['Sylvie Gavand · Fanny Dennery','https://gw.geneanet.org/sylviegavand?lang=en&n=dennery&p=fanny'];
const ennery:Ref = ['Raphaël Schoemann · Fratche Ennery','https://gw.geneanet.org/rschoemann?lang=en&n=ennery&p=fratche'];
const olry:Ref = ['Muriel Lévy · Isaac Olry Ennery','https://gw.geneanet.org/muriellise?lang=en&n=ennery&p=isaac+olry'];
const dennery:Ref = ['Raphaël Schoemann · Isaac Olry Dennery','https://gw.geneanet.org/rschoemann?lang=en&n=dennery&p=isaac+olry'];
const michelette:Ref = ['Muriel Lévy · Michelette Coblence','https://gw.geneanet.org/muriellise?lang=en&n=coblence&p=michelette+michelotte+garcon'];
const zay:Ref = ['Raphaël Schoemann · Michelette Zay Coblence','https://gw.geneanet.org/rschoemann?lang=en&n=zay+coblence&p=michelette'];
const cecile:Ref = ['Muriel Lévy · Cécile Suzanne Dennery','https://gw.geneanet.org/muriellise?lang=en&n=dennery&p=cecile+suzanne'];
const verte:Ref = ['arielc1 · Suzanne Cécile Dennery','https://gw.geneanet.org/arielc1?lang=es&n=dennery&p=suzanne+cecile'];
const rabbin:Ref = ['Muriel Lévy · Isaac Léon Trénel','https://gw.geneanet.org/muriellise?lang=en&n=trenel&p=isaac+leon'];
const encyclopedia:Ref = ['Jewish Encyclopedia · Isaac Trenel','https://www.jewishencyclopedia.com/articles/14496-trenel-isaac'];
const bnf:Ref = ['BnF · Isaac Léon Trénel, notice d’autorité','https://catalogue.bnf.fr/ark:/12148/cb12642949m'];
const marc:Ref = ['Musée de la Résistance en ligne · Marc Haguenau, notice de Fabrice Bourrée','https://www.museedelaresistanceenligne.org/media.php?expo=&media=11126'];
const david:Ref = ['arielc1 · David Haguenau','https://gw.geneanet.org/arielc1?lang=es&n=haguenau&p=david'];
const regine:Ref = ['arielc1 · Régine Milka Trénel','https://gw.geneanet.org/arielc1?lang=es&n=trenel&p=regine+milka'];
const postcard = 'Paris,_Temple_Isra%C3%A9lite,_rue_N.-D._de_Nazareth_(32754).jpg';
const records:Ref = ['Archives municipales de Metz · Recherche généalogique','https://archives.metz.fr/'];

const couple = 'Le Cercle de généalogie juive et Joëlle Meyer donnent les mêmes parents à Samuel, époux de Catherine Wallich. L’arbre 8533 du musée ANU relie également Samuel Trénel à Salomon Grotwohl.';
const caution = 'Ces généalogies peuvent partager des sources. Vérifier la filiation à Metz ou à Francfort. Aucune année de naissance proposée pour Samuel.';
const metz = 'Trois arbres associent Fratché, aussi appelée Fanny, à Jacob Trénel et au couple Isaac Olry Ennery et Michelette Coblence.';
const metzCheck = 'Le mariage à Metz est signalé le 4 décembre 1794 ou 1795. Contrôler les deux années et les graphies Ennery et Dennery.';
const grot = {target:'research-salomon-grotwohl', name:'Salomon GROTWOHL'};
const oppenheim = {target:'research-edel-oppenheim', name:'Edel OPPENHEIM'};
const father = {target:'research-isaac-olry', name:'Isaac Olry ENNERY'};
const mother = {target:'research-michelette', name:'Michelette COBLENCE'};
const check1775 = 'Le mariage d’Isaac et Michelette est daté du 8 mai ou du 8 juin 1775. Comparer les noms des parents dans le contrat à Metz.';
const wrong = 'Les sources divergent. Retrouver l’acte avant de modifier la fiche.';

export const metzResearch:Proposal[] = [
  { key:'salomon-grotwohl', ...samuel, kind:'parent', sex:'M', given:'Salomon', surname:'GROTWOHL',
    detail:couple, caution, refs:[cgj,trenel,anu,salomon] },
  { key:'edel-oppenheim', ...samuel, kind:'parent', sex:'F', given:'Edel', surname:'OPPENHEIM',
    detail:couple+' Edel est citée comme épouse de Salomon.', caution, refs:[cgj,trenel,edel,anu] },
  { key:'marc-beauvallon', target:'774', name:'Marc HAGUENAU', kind:'archive', title:'Marc Haguenau à Beauvallon · Photographie d’avril 1941',
    detail:'Le musée identifie Marc aux côtés de Samy Klein, Edmond Fleg et Robert Gamzon. Ses parents David Haguenau et Régine Trénel, sa naissance le 23 novembre 1904 et son décès le 20 février 1944 concordent avec la fiche. Le musée cite le dossier GR 16 P 283 407 à Vincennes.',
    caution:'© Mémorial de la Shoah, droits réservés. La photographie se consulte sur le site du musée. Le dossier de Vincennes reste à examiner.', refs:[marc,david,regine] },
  { key:'david-nazareth', target:'525', name:'David HAGUENAU', kind:'archive', title:'Synagogue de la rue Notre-Dame-de-Nazareth à Paris · 1900',
    image:'https://upload.wikimedia.org/wikipedia/commons/2/2b/'+postcard,
    detail:'La notice du musée consacrée à Marc situe son père David à la synagogue de Nazareth. La carte postale montre la façade de cet édifice parisien.',
    caution:'Document de contexte. David ne figure pas sur la carte.',
    refs:[['Auteur inconnu · Collection William A. Rosenthall, College of Charleston, nº 32754 · Domaine public','https://commons.wikimedia.org/wiki/File:'+postcard],marc,david] },
  { key:'isaac-dictionnaire', ...isaac, kind:'archive', title:'Dictionnaire hébreu-français · Paris, 1859',
    detail:'La Bibliothèque nationale de France attribue cet ouvrage à Nathaniel Philippe Sander et Isaac Léon Trénel. Le nom de son épouse Suzanne Dennery et celui de sa fille Régine permettent de le rattacher à cette branche.',
    caution:'Lien vers l’exemplaire numérisé signalé au catalogue. Les dates de la fiche restent inchangées.',
    refs:[['Gallica · Exemplaire numérisé','https://gallica.bnf.fr/ark:/12148/bpt6k6507608z'],['BnF · Notice bibliographique de 1859','https://catalogue.bnf.fr/ark:/12148/cb314930134'],rabbin,regine] },
  { key:'isaac-marmoutier', ...isaac, kind:'archive', title:'Isaac Trénel et son oncle Jacob Haguenauer à Marmoutier',
    detail:'La Jewish Encyclopedia rapporte qu’Isaac a étudié à Marmoutier auprès de son oncle Jacob Haguenauer avant de diriger l’école rabbinique. L’arbre rattache son père Jacob Trénel et Jeannette, épouse de Jacob Haguenau, aux mêmes parents.',
    caution:'Vérifier le lien d’oncle par alliance sur les actes de mariage. Le jour de naissance d’Isaac varie selon les sources.',
    refs:[encyclopedia,bnf,['Sylvie Gavand · Jacob Trénel et sa sœur Jeannette','https://gw.geneanet.org/sylviegavand?lang=en&n=trenel&p=lion+jacob+marc'],['Sylvie Gavand · Jeannette Trénel','https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=jeannette']] },
  { key:'trenel-lorraine', target:'576', name:'Marc TRENNEL', kind:'archive', title:'De Marc Trénel à son petit-fils Isaac · Généalogie Lorraine',
    detail:'Les pages 38 et 39 décrivent la branche de Marc et Beilla Picard, leur fils Jacob marié à Fanny Dennery et leur petit-fils Isaac. Rechercher « Beilla » dans le PDF.',
    caution:'Les variantes Trénel, Trennel et Drennel apparaissent dans l’arbre. Vérifier les doublons séparément. Aucune fusion ne sera effectuée.', refs:[revue,['Sylvie Gavand · Marc Akiba Jacob Trénel','https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=marc+akiba+jacob'],['Sylvie Gavand · Bella Pauline Picard','https://gw.geneanet.org/sylviegavand?lang=fr&n=picard&p=bella+pauline']] },
  { key:'isaac-olry', ...fratche, kind:'parent', sex:'M', given:'Isaac Olry', surname:'ENNERY',
    detail:metz, caution:metzCheck, refs:[fratie,fanny,ennery,records] },
  { key:'michelette', ...fratche, kind:'parent', sex:'F', given:'Michelette', surname:'COBLENCE',
    detail:metz+' La mère apparaît aussi sous le nom Zay Coblence.', caution:metzCheck, refs:[fratie,fanny,ennery,records] },
  { key:'fratche-1850', ...fratche, kind:'date', field:'deathDateRaw', from:'', to:'11 JAN 1850',
    detail:'Trois fiches et Généalogie Lorraine indiquent le même jour pour le décès de l’épouse de Jacob Trénel.',
    caution:'Paris et Metz sont cités. Seule la date est proposée. Contrôler les actes reconstitués de Paris et les registres de Metz.', refs:[fratie,fanny,ennery,revue] },
  { key:'israel-dennery', ...suzanne, kind:'parent', sex:'M', given:'Israël', surname:'DENNERY',
    detail:'Deux généalogies donnent Israël pour père de Suzanne, épouse d’Isaac Trénel. Toutes deux citent le mariage du 20 mars 1850 et le décès du 5 juillet 1892.',
    caution:'Vérifier le mariage à Paris. Rien ne permet encore de rattacher cet Israël à la famille de Fratché.', refs:[cecile,verte,revue] },
  { key:'grotwohl-1607', ...grot, kind:'date', field:'deathDateRaw', from:'', to:'21 MAY 1607',
    detail:'Le Cercle de généalogie juive, le musée ANU et Joëlle Meyer donnent la même date pour Salomon.',
    caution:'Le lieu varie entre Tragny et Francfort. Joëlle Meyer indique une inhumation le lendemain à Francfort. Vérifier la sépulture.', refs:[cgj,anu,salomon] },
  { key:'edel-1654', ...oppenheim, kind:'date', field:'deathDateRaw', from:'', to:'2 NOV 1654',
    detail:'Le Cercle et Joëlle Meyer situent le décès d’Edel le même jour à Francfort-sur-le-Main.',
    caution:'Rechercher l’inscription funéraire au cimetière de la Battonnstraße.', refs:[cgj,edel] },
  { key:'grotwohl-isaac', ...grot, kind:'parent', sex:'M', given:'Isaac', surname:'GROTWOHL',
    detail:'Le père de Salomon est nommé Isaac Grotwohl au nº 368 du tableau Weil-Cahen et Isaac Salomon Grotwohl dans les deux autres généalogies.',
    caution:'Comparer les noms à Metz et Francfort. Les années de naissance sont approximatives et aucun acte n’a été contrôlé.', refs:[cgj,anu,salomon] },
  { key:'grotwohl-sara', ...grot, kind:'parent', sex:'F', given:'Sara', surname:'',
    detail:'Les trois généalogies donnent Sara comme mère de Salomon. Le Cercle signale une incertitude sur son nom.',
    caution:'Seul le prénom sera inscrit. Vérifier si Salomon est un patronyme ou un prénom dans les documents d’origine.', refs:[cgj,anu,salomon] },
  { key:'oppenheim-joseph', ...oppenheim, kind:'parent', sex:'M', given:'Joseph', surname:'OPPENHEIM',
    detail:'Le nº 370 du tableau Weil-Cahen cite Joseph Joswel. Joëlle Meyer le nomme Joseph Juzbel Oppenheim.',
    caution:'Vérifier la chronologie de la famille à Francfort avant de retenir cette filiation. Les années de naissance sont incertaines.', refs:[cgj,edel,['Joëlle Meyer · Joseph Oppenheim','https://gw.geneanet.org/joelle241?lang=de&n=oppenheim+zum+weissen+lowen&p=joseph+juzbel']] },
  { key:'bingen-bella', ...oppenheim, kind:'parent', sex:'F', given:'Bella', surname:'BINGEN',
    detail:'Le nº 371 du tableau Weil-Cahen indique Bella Bingen. Joëlle Meyer donne les variantes Bejle et Bela.',
    caution:'Vérifier l’identité de l’épouse de Joseph dans les archives de Francfort.', refs:[cgj,edel,['Joëlle Meyer · Bejle Bela Bingen','https://gw.geneanet.org/joelle241?lang=de&n=bingen&p=bejle+bela+ancetre']] },
  { key:'olry-ephraim', ...father, kind:'parent', sex:'M', given:'Olry Ephraïm', surname:'DENNERY',
    detail:'Les deux arbres nomment le père d’Isaac Olry ou Oury, et situent sa mort en 1755.', caution:check1775, refs:[olry,dennery,['Raphaël Schoemann · Olry Ephraïm','https://gw.geneanet.org/rschoemann?lang=en&n=dennery&p=olry+ephraim']] },
  { key:'sybille-1750', ...father, kind:'parent', sex:'F', given:'Sybille', surname:'HALPHEN',
    detail:'Les deux arbres associent la mère d’Isaac à Olry Ephraïm et à l’année de décès 1750.',
    caution:'Distinguer cette Sybille de la mère de Michelette, morte en 1775 selon ces arbres. '+check1775, refs:[olry,dennery,['Raphaël Schoemann · Sybille Halphen, décès en 1750','https://gw.geneanet.org/rschoemann?lang=en&n=halphen&p=sybille']] },
  { key:'garcon-coblence', ...mother, kind:'parent', sex:'M', given:'Garçon Israël', surname:'ZAY COBLENCE',
    detail:'Les deux arbres identifient le père de Michelette comme Garçon Israël. Les noms Zay et Coblence sont inversés selon les auteurs.', caution:check1775, refs:[michelette,zay,['Raphaël Schoemann · Garçon Israël','https://gw.geneanet.org/rschoemann?lang=en&n=zay+coblence&p=garcon+israel']] },
  { key:'sibylle-1775', ...mother, kind:'parent', sex:'F', given:'Sibylle', surname:'HALPHEN',
    detail:'La mère de Michelette, épouse de Garçon Israël, est donnée comme décédée en 1775.',
    caution:'Son nom est presque identique à celui de la mère de son gendre. Comparer les époux, les dates de décès et le mariage de 1775.',
    hold:'Écarter le risque de confusion entre les deux femmes nommées Halphen avant de créer cette fiche.', refs:[michelette,zay,['Raphaël Schoemann · Sibylle Halphen, décès en 1775','https://gw.geneanet.org/rschoemann?lang=en&n=halphen&oc=1&p=sibylle']] },
  { key:'samuel-1666', ...samuel, kind:'date', field:'deathDateRaw', from:'11 JUL 1666', to:'10 JUL 1666',
    detail:'Joëlle Meyer distingue le décès le 10 juillet et l’inhumation le 11 à Metz. Le Cercle retient le 10 pour le décès.',
    caution:'Comparer avec une inscription funéraire ou un relevé de sépulture avant de changer la date familiale.', hold:wrong, refs:[trenel,cgj] },
  { key:'sarah-hellimer', target:'533', name:'Sarah TRENEL', kind:'date', field:'deathDateRaw', from:'1794', to:'25 APR 1820',
    detail:'Deux généalogies associent au mariage avec Salomon Haguenau du 27 février 1765 le décès de Sarah à Hellimer en 1820. Le 5 janvier 1794 correspond au décès de Salomon.',
    caution:'Les sources donnent le 19 ou le 29 juillet 1744 pour la naissance de Sarah. Vérifier le conjoint et les parents dans l’acte de décès de Hellimer.', hold:wrong,
    refs:[['Sylvie Gavand · Sara Zerlé Sorlé','https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=sara+zerle+sorle'],['Muriel Lévy · Sara Zerlé Serlet','https://gw.geneanet.org/muriellise?lang=en&n=trenel&p=sara+zerle+serlet'],['Muriel Lévy · Salomon Jacob Haguenau','https://gw.geneanet.org/muriellise?lang=en&n=haguenau&p=salomon+jacob'],revue] },
  { key:'strasbourg-salomon', target:'190', name:'Salomon Jacob HAGUENAUER', kind:'date', field:'deathDateRaw', from:'', to:'24 FEB 1882',
    detail:'Les quatre arbres retrouvent la naissance du 25 octobre 1808 et Rosine Aron. Deux situent le décès à Strasbourg le 24 février 1882 et deux le 24 février 1884.',
    caution:'Comparer les deux registres strasbourgeois. La fiche familiale comporte aussi deux couples de parents à rapprocher. Aucune fusion ne sera effectuée.', hold:wrong,
    refs:[['Sylvie Gavand · 1882','https://gw.geneanet.org/sylviegavand?lang=fr&n=haguenauer&oc=2&p=salomon'],['Raphaël Schoemann · 1882','https://gw.geneanet.org/rschoemann?lang=en&n=haguenauer&p=salomon'],['arielc1 · 1884','https://gw.geneanet.org/arielc1?lang=en&n=haguenauer&p=salomon'],['Muriel Lévy · 1884','https://gw.geneanet.org/muriellise?lang=en&n=haguenau&oc=1&p=salomon+jacob']] },
  { key:'fratche-1779', ...fratche, kind:'date', field:'birthDateRaw', from:'', to:'1 NOV 1779',
    detail:'Le 1ᵉʳ novembre à Metz figure dans la revue et deux arbres. Sylvie Gavand indique le 11 novembre à Paris.',
    caution:'Vérifier le lieu et la date sur le registre de naissance ou le mariage de Fratché.', hold:wrong, refs:[fratie,ennery,revue,fanny] },
  { key:'suzanne-1825', ...suzanne, kind:'date', field:'birthDateRaw', from:'1825', to:'30 DEC 1825',
    detail:'La revue et deux arbres donnent le 30 décembre 1825 à Paris pour Suzanne. Un autre arbre donne le 20 décembre.',
    caution:'Rechercher le dossier de naissance dans l’état civil reconstitué de Paris.', hold:wrong, refs:[cecile,['Connexions · Suzanne Dennery','https://gw.geneanet.org/connexions?lang=en&n=dennery&p=suzanne'],revue,verte] },
  { key:'suzanne-verte', ...suzanne, kind:'parent', sex:'F', given:'Minette', surname:'VERTE',
    detail:'La mère de Suzanne est appelée Minette Verte par Muriel Lévy et Sarah Verté par arielc1.',
    caution:'Contrôler le prénom dans les pièces du mariage avec Isaac Trénel en 1850.', hold:wrong, refs:[cecile,verte] },
];
