import { createHash } from 'node:crypto';
import type { PersonRecord } from './gedcom-store';
import type { Proposal } from './research-catalog';
import { parseStrictFullDate } from './gedcom/date-normalizer';

// Les identités et liens vers les fiches restent côté serveur. Un changement
// d’identité ou de dates invalide le rapprochement établi lors du dépouillement.
type Row = [identities:string[], file:string, birth:string, town:string, death:string,
            commune:string, code:string, number:string, check:string, review:boolean];
const rows: Row[] = [
  [["fc68a0f37faac05ea041122c93e5923e"], "1973", "15 JAN 1896", "Strasbourg", "21 FEB 1973", "Brumath", "67067", "60", "", false],
  [["b2fed7177e0e6bc4788dc19690d5348a"], "1977", "23 FEB 1891", "Paris 10e", "11 SEP 1977", "Paris 16e", "75116", "1283", "", false],
  [["a285a9a942db9b000138f36953818fbd"], "1978", "12 AUG 1891", "Paris 9e", "12 JUL 1978", "Paris 16e", "75116", "1074", "Deux fiches Willard partagent ces dates. Vérifier le doublon et les actes de mariage.", true],
  [["fb43898e56ee1a49df7b1dd059c581d0"], "1980", "13 FEB 1897", "Cesseville", "8 NOV 1980", "Pacy-sur-Eure", "27448", "51", "", false],
  [["90a92038620828f1a973441710ec6916"], "1980", "31 JUL 1895", "Paris 10e", "28 NOV 1980", "Paris 15e", "75115", "3028", "", false],
  [["f5e11fc3e79c4e5f39ffefd656691b89"], "1980", "25 FEB 1931", "Paris 16e", "16 DEC 1980", "Neuilly-sur-Seine", "92051", "673", "", false],
  [["3f3445d361ae78e0529af2a35dd93bd8"], "1981", "25 JAN 1898", "Paris 10e", "3 SEP 1981", "Paris 15e", "75115", "2131", "", false],
  [["b7db9502d33e0146ce8d0b4bcecbb76e", "5412dcec26fcf540716d79e61d8bf65a"], "1982", "19 JAN 1893", "Paris 8e", "26 JUL 1982", "Paris 10e", "75110", "1184", "La naissance est en 1893 dans le relevé. Comparer à l’acte de Paris 8e avant de corriger la fiche.", true],
  [["f0de25ffd93dad337a1dffc54f48339f"], "1984", "1 OCT 1900", "Berck", "28 JUL 1984", "Paris 7e", "75107", "550", "", false],
  [["1bc371a4bd2661e7e642da930573ba29"], "1984", "20 JAN 1902", "Soisy-sous-Montmorency", "14 MAR 1984", "Paris 16e", "75116", "439", "Le relevé donne les prénoms Marie Hélène.", false],
  [["dad253bfea98197d28f4a16af140d84c"], "1985", "14 SEP 1891", "Paris 2e", "15 JAN 1985", "Paris 12e", "75112", "149", "", true],
  [["8f8d5201137eb340e895e2d8146e8c75"], "1985", "21 FEB 1908", "Paris 14e", "6 DEC 1985", "Paris 7e", "75107", "873", "", true],
  [["74d6df5bbbf9283441534e89cfa91dcb"], "1988", "24 OCT 1894", "Paris 10e", "17 JUL 1988", "Paris 16e", "75116", "903", "Le relevé donne les prénoms Isaac Daniel.", false],
  [["e72a03ae9bf89cbb71bc49811f0f6a8d"], "1988", "30 MAY 1912", "Paris 17e", "12 JUL 1988", "Suresnes", "92073", "475", "", false],
  [["54ae32ebcb1779b69e30fec6a7f6920a"], "1989", "4 MAY 1923", "Mandeville", "6 MAY 1989", "Rouen", "76540", "894", "", true],
  [["bf7c80e9a85675936e5299d1c459fba8"], "1989", "9 NOV 1897", "Strasbourg", "21 SEP 1989", "Neuilly-sur-Seine", "92051", "522", "", false],
  [["37f4e4dc2da0ec773ccbcc032762c3a0"], "1991", "26 NOV 1911", "Strasbourg", "16 AUG 1991", "Castelnau-Magnoac", "65129", "9", "", false],
  [["d79ce47b85e60597a6d9cbf786e5b8e9"], "1994", "23 MAY 1909", "Paris 9e", "18 JUN 1994", "Marseille 4e", "13204", "2/R4", "", false],
  [["b02443141b52c57013cb6c416fa4f48a"], "1994", "6 AUG 1913", "Paris 9e", "23 OCT 1994", "Saint-Maurice", "94069", "143", "Les actes 143 et 144 sont consécutifs le même jour. Le mariage avec Lucette Coullet reste à contrôler.", true],
  [["cfcc73207235958275d22d6a9940ed44", "76cfb605ff964854c69b8938d064d997"], "1994", "29 SEP 1917", "Alger", "23 OCT 1994", "Saint-Maurice", "94069", "144", "Voir aussi le numéro 143 du même jour. La proximité des numéros ne démontre pas le mariage.", true],
  [["0d6d166ec39ecc90325a6c21967b868e", "63cbd54a61256961bfa2b07904e62252"], "1995", "30 MAY 1913", "Saint-Aquilin-de-Pacy", "3 APR 1995", "Mantes-la-Jolie", "78361", "162", "Comparer le domicile à Buchelay et la commune de décès.", true],
  [["c5078111180c73bafead7b94a0b476e7"], "1995", "7 MAR 1908", "Paris 11e", "1 DEC 1994", "Nice", "06088", "5320", "Le relevé donne Hippolyte et le 1er décembre. Vérifier la copie à Nice.", true],
  [["4a303f43d523d0686a9e0cca1a759346"], "1995", "30 APR 1943", "Nice", "1 MAR 1995", "Créteil", "94028", "421", "", true],
  [["a80101cce6f2644f646e81cd352240e5"], "1995", "15 MAR 1913", "Paris 17e", "27 AUG 1995", "Paris 12e", "75112", "1366", "", false],
  [["6d37aa06eaf4af2e3f20cf135c188c8f"], "1995", "7 NOV 1953", "Neuilly-sur-Seine", "24 SEP 1995", "Neuilly-sur-Seine", "92051", "782", "", false],
  [["4296bca1da2860226780188c83b70d9d"], "1996", "18 OCT 1916", "Sainte-Maxime", "2 FEB 1996", "Marseille 9e", "13209", "147/R1", "", false],
  [["b44d39d7d58add4b1c7ca803772412e5"], "1997", "23 AUG 1911", "Paris 17e", "28 MAY 1997", "Nice", "06088", "2324", "", false],
  [["e07378c6b723f11c9fcf623d83e299df"], "1997", "16 MAR 1949", "Évreux", "9 MAY 1997", "Vernon", "27681", "176", "", false],
  [["5922bba6ae6cc3ba825b2cd3e656ceb7"], "1999", "10 JUN 1925", "Metz", "18 FEB 1999", "Boulogne-Billancourt", "92012", "204", "Comparer le lieu de décès avec le domicile. Le relevé cite Boulogne-Billancourt.", true],
  [["34864133a71654996d68f110eefdb489"], "1999", "14 FEB 1925", "Paris 10e", "1 JUN 1999", "Neuilly-sur-Seine", "92051", "491", "", false],
  [["b2967b3ac720a0f267b7041129f175b4", "e66fca3f58611c9e2e05abb9de39f70c"], "1999", "1 MAY 1908", "Paris 16e", "15 SEP 1999", "Marseille 8e", "13208", "1501", "", false],
  [["976e1cdb3a1ed93adca72606ed7203bc"], "2000", "22 JAN 1916", "Paris 17e", "25 AUG 2000", "Montpellier", "34172", "2357", "", false],
  [["e23af38d5764b5fd6dc4780d236179d7"], "2001", "18 MAY 1914", "Barcelone", "26 MAR 2001", "Le Kremlin-Bicêtre", "94043", "284", "Le relevé emploie le seul patronyme Mercader.", false],
  [["fdf4165459475117b328e8167e1bc7b6"], "2002", "16 APR 1909", "Paris 13e", "13 APR 2002", "Paris 16e", "75116", "376", "", false],
  [["415d7beaf8e545e285734e04a2465b6d"], "2002", "2 APR 1925", "Mandeville", "4 SEP 2002", "Vernon", "27681", "287", "Vernon dans le relevé. Vérifier si Gaillon correspond au domicile.", true],
  [["0e3d520c91d117d6604da82f365cd957"], "2003", "13 DEC 1908", "Nassandres", "5 DEC 2002", "Saint-Michel-sur-Orge", "91570", "104", "Le relevé est dans la livraison de 2003 pour un décès de 2002.", false],
  [["bcbf3d382bdf3fee042e22e85f718224"], "2005", "5 MAR 1905", "Neuilly-sur-Seine", "5 JAN 2005", "Boulogne-Billancourt", "92012", "18", "", false],
  [["ed6fc9bd1f787b845ad534f95e928bab"], "2005", "31 AUG 1918", "Saint-Quay-Portrieux", "16 JAN 2005", "Paris 12e", "75112", "109", "Le relevé indique le 16 janvier à Paris 12e. Comparer la date et l’arrondissement avec l’original.", true],
  [["4249c03bff473a81c4087cf712888995"], "2005", "12 JUN 1920", "Paris 17e", "7 FEB 2005", "Neuilly-sur-Seine", "92051", "92", "", false],
  [["924594d805e46d08458eeef4e2f9d6c2"], "2007", "26 DEC 1931", "Boulogne-Billancourt", "8 NOV 2007", "Le Chesnay", "78158", "662", "", true],
  [["ca413a087f16b81e05a81c28de4525b7"], "2008", "2 APR 1969", "Neuilly-sur-Seine", "17 APR 2008", "Paris 12e", "75112", "578", "", true],
  [["89690065ff3abc7de5afc380deac7569"], "2010", "3 APR 1914", "Marseille", "19 JAN 2010", "Gassin", "83065", "12", "", false],
  [["49885f87dcfbab8b163b02c1dd19ae85"], "2010", "2 FEB 1914", "Paris 11e", "14 SEP 2010", "Pont-l'Abbé", "29220", "255", "Le relevé donne le 14 septembre. Comparer à la copie de Pont-l’Abbé.", true],
  [["002258470d050f4e72b81587082fe7e9"], "2010", "17 MAR 1941", "Périgueux", "30 AUG 2010", "Draveil", "91201", "426", "", false],
  [["b04291a442b726c575f9401417f1a49e"], "2011", "12 APR 1940", "Paris 16e", "6 MAR 2011", "Paris 16e", "75116", "265", "Vérifier la différence d’un jour sur la copie.", true],
  [["8fa2a579f1e9540c70190de7b488ea9d"], "2011", "21 FEB 1915", "Niederbronn-les-Bains", "23 APR 2011", "Pont-l'Abbé", "29220", "126", "", false],
  [["ca4d85d3b9c017fd62ba9ad690eed793"], "2012", "25 NOV 1928", "Paris 17e", "26 MAR 2012", "Provins", "77379", "105", "", true],
  [["9e08931bdfae07b8dc757a169b179541"], "2013", "25 FEB 1947", "Pacy-sur-Eure", "11 NOV 2013", "Paris 13e", "75113", "2160", "", false],
  [["1ece92ab44de95e870066aef2ffa38f7"], "2014", "12 MAR 1940", "Marseille", "20 JAN 2014", "Gassin", "83065", "13", "", true],
  [["249d04c7261ff09a1e39b64c8ae23d7c"], "2014", "2 SEP 1918", "Paris 9e", "30 JUN 2014", "Neuilly-sur-Seine", "92051", "487", "", true],
  [["bc3461ec0d0d5f137a2a082b95b5c7b8"], "2014", "26 AUG 1921", "Marseille", "18 OCT 2014", "Soisy-sous-Montmorency", "95598", "110", "", true],
  [["e3a7445f7f5f9ba511c4f969aeb6fe6f"], "2014", "17 FEB 1936", "Paris 16e", "13 DEC 2014", "Villeneuve-le-Roi", "94077", "118", "", true],
  [["bd5fb2ee740331419d7485f9ee0c0c87", "db89c1b1c5dceab21406f113f026f1dc"], "2015", "11 MAR 1911", "Nassandres", "10 JAN 2015", "La Colle-sur-Loup", "06044", "5", "", false],
  [["38b63ca1a83fd5dd3f9b5fa33193a61d"], "2015", "24 JAN 1948", "Saint-Pierre-la-Garenne", "16 JUL 2015", "Vernon", "27681", "231", "Comparer aussi avec un acte de naissance à Saint-Pierre-la-Garenne.", true],
  [["924426290f44427711dab37c3feaac17"], "2017", "25 AUG 1924", "Saint-Aquilin-de-Pacy", "27 FEB 2017", "Le Petit-Quevilly", "76498", "101", "", false],
  [["06686d5144e028a8b9f7bcd7f225f15a"], "2017", "11 DEC 1926", "Metz", "7 OCT 2017", "Paris 16e", "75116", "1185", "", true],
  [["22e0241e1ed84552d9608501e1b8ff97"], "2018", "5 MAR 1921", "Paris 11e", "26 APR 2018", "Paris 14e", "75114", "916", "", true],
  [["04e82fc3bf2cf3d2395d9e1a53b72a4b"], "2018", "20 JUL 1930", "Paris 17e", "29 SEP 2017", "Suisse", "99140", "129", "Le code correspond à la Suisse. Le fichier ne précise pas la ville du décès.", false],
  [["385be41b6ff5a25a093de65fb5bd6964", "08c63e821482d6425eafd286fb1c36cf"], "2019", "25 FEB 1929", "Saint-Aquilin-de-Pacy", "2 FEB 2019", "Les Mureaux", "78440", "53", "Le relevé donne Janine Lucienne Emilienne. Vérifier la variante Jeanine.", true],
  [["d711fe5748a67aec739b0fa858e11b5e"], "2020", "18 JUN 1937", "Paris 16e", "25 OCT 2020", "Nîmes", "30189", "2501", "", true],
  [["58bc9460a47820f1fe3512a7a9a651ff","62df89f800b677b5ffdf76dfc776aa8d"], "2022", "24 APR 1925", "Paris 17e", "18 FEB 2022", "Paris 15e", "75115", "587", "", true],
  [["5d0577d618ac4e486a1258789a114d4c"], "2022", "1 MAR 1927", "Paris 10e", "22 JUL 2022", "Paris 12e", "75112", "1088", "", true],
  [["5bc2d7479e7e52ac434ee3957ead502a"], "2023", "27 JUL 1929", "Cannes", "18 MAR 2023", "Paris 16e", "75116", "320", "", true],
  [["a62264859587e501693d41fc7332b216"], "2023", "25 MAY 1930", "Paris 9e", "29 JUL 2023", "Paris 12e", "75112", "1069", "", true],
  [["6f356ace0fcd0c49f84da63f4f5047db"], "2023", "9 MAR 1935", "Kolding", "24 DEC 2023", "Clamart", "92023", "1197", "", true],
  [["3ab0c5ec7fbd3b4b99ae6c22c91a0cc8"], "2024", "21 APR 1932", "Paris 17e", "30 JUN 2024", "Cabourg", "14117", "45", "", true],
  [["254218525392df8ac91eb5ef85a5c899"], "2025", "12 JAN 1949", "Brive-la-Gaillarde", "22 MAR 2025", "Limoges", "87085", "700", "", true],
  [["4558379303c28e86afb0cb0c4d55f60c"], "2025", "8 MAR 1954", "Paris 16e", "4 AUG 2025", "Allan", "26005", "24", "", true],
];
const additional: Row[] = [
  [["65953f8bdb4549e3e389116f12bee24a"], "1981", "25 JAN 1898", "Paris 10e", "3 SEP 1981", "Paris 15e", "75115", "2131", "Le fichier porte le seul nom Lajeunesse. Vérifier la filiation et le changement de nom.", true],
  [["31e09c61c666c150c3e6aa2bd1c3d411"], "1982", "2 FEB 1910", "Mont-de-Marsan", "30 OCT 1982", "Bordeaux", "33063", "1130/4", "Le relevé donne Andrea. Une homonyme née le même jour à Sauviac a été écartée. Comparer avec le mariage du 23 janvier 1932 à Bordeaux.", true],
  [["296d335e922f0af08c92c64ae2562d11"], "1994", "22 JUL 1921", "Brive-la-Gaillarde", "27 JAN 1994", "Brive-la-Gaillarde", "19031", "98", "Le mois et l’année concordent. Vérifier le conjoint sur la copie intégrale.", true],
  [["1de606abf97564a45116c023ecfb5045"], "1996", "25 DEC 1903", "Barcelone", "31 JAN 1996", "Issy-les-Moulineaux", "92040", "68", "Les deux prénoms et le double nom correspondent. La fiche ne donne aucune date. Comparer les noms des parents.", true],
  [["5456c51f7de5a3fe5e01fbeaa32c8f10"], "1998", "25 OCT 1914", "Pau", "18 JUN 1998", "Brésil", "99416", "", "Le fichier confirme les deux dates et le pays du décès. Ni la commune ni le numéro d’acte ne figurent dans ce relevé.", false],
  [["d146c8c014e2f84376ad125f4562774e"], "2000", "9 APR 1900", "Paris 4e", "3 FEB 2000", "Paris 5e", "75105", "88", "Le relevé donne Simonne avec deux n et le 3 février. La fiche porte le 4. Vérifier la copie et le doublon possible avant toute correction.", true],
  [["162c6fbfa955b815c14e1bb16cc3faf6"], "2001", "19 APR 1937", "Paris 14e", "23 SEP 2001", "Puteaux", "92062", "255", "Seule l’année de naissance est connue. Comparer les noms des parents sur l’acte.", true],
  [["dfa1f8d236fd002526cd6d98bcb47c84"], "2001", "14 JAN 1903", "Paris 10e", "17 AUG 2001", "Draguignan", "83050", "416", "Le relevé donne un second prénom, Daniel. Les deux années concordent. Vérifier les parents.", true],
  [["78f4400dd442c25b7da3b27c757e7afe"], "2004", "30 APR 1918", "Dammarie-les-Lys", "19 JAN 2004", "Neuilly-sur-Seine", "92051", "64", "Les prénoms supplémentaires sont Ernest Albert. Rechercher une mention de mariage pour distinguer les homonymes.", true],
  [["dce3f16ac9e195ac8c32dfe09ee20033"], "2006", "5 MAR 1898", "Paris 10e", "22 MAR 2006", "Grasse", "06069", "216", "Vérifier sur l’acte que Suzanne correspond au prénom usuel Suzy et comparer les parents.", true],
  [["66270dcfc8b20f32e4d881566360cd1f"], "2012", "30 MAY 1910", "Paris 10e", "12 MAR 2012", "Saint-Germain-en-Laye", "78551", "127", "Même jour de naissance, mais Weil avec un seul l. Vérifier la filiation avant de retenir cette variante.", true],
  [["40ea66c111109fe5969c8261f180384a"], "2021", "21 JUN 1934", "Paris 16e", "31 JAN 2021", "Paris 12e", "75112", "160", "Le mois et l’année concordent. Le relevé donne aussi le prénom Philippe. Comparer les parents.", true],
  [["ae77328d502a9f646c59003702170244"], "2023", "6 NOV 1921", "Paris 17e", "15 MAR 2023", "Paris 13e", "75113", "559", "Le second prénom du relevé est Françoise. Rechercher la mention du conjoint pour confirmer l’identité.", true],
  [["4a19efbb069f9690276b7db7a0560f32"], "2026-t1", "28 MAR 1967", "Levallois-Perret", "25 FEB 2026", "Le Kremlin-Bicêtre", "94043", "170", "La date de naissance concorde. Vérification familiale indispensable avant tout rattachement.", true],
];
const byIdentity = new Map([...rows,...additional].flatMap(row=>row[0].map(key=>[key,row] as const)));
const full = (raw:string) => new Date(parseStrictFullDate(raw)!.iso)
  .toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'UTC'});

export function deathIndex(person:PersonRecord):Proposal[] {
  const identity=createHash('sha256').update([person.id,person.displayName,person.birthDateRaw,person.deathDateRaw].join('|')).digest('hex').slice(0,32);
  const row=byIdentity.get(identity);
  if (!row) return [];
  const [,file,birth,town,death,commune,code,number,check,review]=row;
  const locator='Insee · deces-'+file+'.txt · '+commune+' ('+code+')'+(number?', acte n° '+number:'');
  return [{
    key:'insee-'+file+'-'+code+'-'+(number || 'sans-numero').replaceAll('/','-')+'-'+person.id,
    batch:additional.includes(row)?'familles':'branches', target:person.id, name:person.displayName, kind:'archive', indexEntry:true,
    title:'Référence de décès · '+commune+' · '+full(death), locator,
    detail:'Le fichier des personnes décédées indique une naissance le '+full(birth)+' à '+town+
      ' et un décès le '+full(death)+(commune==='Brésil'?' au ':' à ')+commune+'.',
    caution:[check,'Cet index permet de demander une copie. Son ajout ne modifie aucune date ni filiation.'].filter(Boolean).join(' '),
    ...(review?{hold:'Identité ou événement à confirmer. Indique une seconde source qui relie ce relevé à la bonne personne.'}:{}),
    refs:[[locator+' · consulter le catalogue des fichiers','https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees']],
  }];
}
