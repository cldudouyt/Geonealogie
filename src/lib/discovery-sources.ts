import type { Lead, Target } from './discoveries';

// Reference notes from the initial manual review. Only show them if the identity still matches.
const mercader = 'https://gw.geneanet.org/mispat58?lang=es&n=mercader+sacanella&p=narciso+modesto+juan';
const family = 'https://gw.geneanet.org/xaviercarrerasc?lang=es&n=mercader+sacanella&p=narciso';
const index = 'https://es.geneanet.org/fonds/individus/?go=1&nom=LEDOS&prenom=Eug%C3%A8ne&size=50';
const lorraine = 'https://www.genealogie-lorraine.fr/file/revue/161%20Genealogie%20Lorraine.pdf#page=49';
type Note = [string, string, string, string, string, string[][]];
const notes: Note[] = [
  ['Pablo MERCADER MARINA','1969','Rita Marina · mère possible',
    'Deux arbres associent Pablo à Narciso et Rita. FamilySearch indique une naissance à Barcelone en 1884.',
    'Un arbre indique 1885. Vérifier le registre de naissance avant de relier une fiche.',
    [['Geneanet · Carreras',family],['Geneanet · mispat58',mercader],['FamilySearch','https://ancestors.familysearch.org/es/G8N8-GH7/pablo-mercader-marina-1884-1969']]],
  ['Narciso MERCADER','1894','Bernarda Sacanella Mercè · mère possible',
    'Deux arbres citent le couple Juan Mercader Baguer et Bernarda Sacanella Mercè. Le lieu et l’année du décès de Narciso concordent avec les recherches à Barcelone.',
    'Ces arbres peuvent reprendre la même source. Chercher un acte original.',
    [['Geneanet · Carreras',family],['Geneanet · mispat58',mercader]]],
  ['Juan MERCADER BAGUER','1884','Un registre à rechercher à Celrà',
    'Un arbre propose une naissance le 23 novembre 1805 à Celrà et un décès le 15 août 1884 à Barcelone.',
    'Lieu de naissance à vérifier dans le registre paroissial.',
    [['Geneanet','https://gw.geneanet.org/mispat58?lang=es&n=mercader+baguer&p=juan']]],
  ...['Eugénie Emilie ROULAND','Joseph Honoré LEDOS'].map((name,i): Note => [name,i ? '1937':'1902',
    'Mariage à rechercher à Calleville', 'Un relevé de mariage dans l’Eure rapproche les noms Lédos et Rouland. Essayer aussi Roulland et Émélie.',
    'Le relevé seul ne confirme pas les parents. Consulter l’acte de mariage.', [['Index Geneanet',index]]]),
  ...['Beilla (Pauline) PICARD','Marc Arika Jacob DRENNEL'].map((name,i): Note => [name,i ? '1826':'1828',
    'Une variante du nom à Metz', 'La revue Généalogie Lorraine associe Beilla Picard à Marc Trénel. Les années du couple correspondent.',
    'Drennel et Trénel pourraient désigner des familles différentes. La filiation reste à établir.', [['Généalogie Lorraine · p. 49',lorraine]]]),
  ['Samuel TRENEL','1666','Une piste à Tragny', 'Le Cercle de généalogie juive associe Samuel Trénel à Catherine Wallich et à Metz, avec une origine possible à Tragny.',
    'L’année de naissance et le jour du décès diffèrent. Comparer les sources.', [['Cercle de généalogie juive','https://www.genealoj.org/fr/famille-weilcahen-paris']]],
  ['Isaac WALLICH','1632','Vérifier l’année de naissance', 'Une généalogie indique une naissance en 1570 et un décès en 1632 à Metz.',
    'L’année de naissance est incertaine.', [['Geneanet','https://gw.geneanet.org/rschoemann?lang=en&n=wallich&p=isaac']]],
  ['Isaac PICARD','1732','Variante à chercher avec Marie Traupe', 'Un index mentionne Isaac Moïse Picard, mort en 1732, et Marie Anne Traube ou Traupe, morte en 1724.',
    'Vérifier les actes avant de retenir les prénoms supplémentaires.', [['Geneanet','https://gw.geneanet.org/alanguggenheim?lang=fr&m=N&v=PICARD']]],
];
export function references(person: Target): Lead[] {
  return notes.filter(([name,death]) => name === person.name && death === person.death)
    .map(([,year,title,detail,caution,links]) => ({key:'note-'+year,title,detail,caution,links:links.map(([label,href])=>({label,href}))}));
}
