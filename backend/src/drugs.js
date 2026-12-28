// Noms de marque présents sans nom générique dans les données.
const BRANDS = {
  camila: 'norethindrone', errin: 'norethindrone', jolivette: 'norethindrone',
  'estrostep fe': 'ethinyl estradiol / norethindrone', levora: 'ethinyl estradiol / levonorgestrel',
  seasonique: 'ethinyl estradiol / levonorgestrel', natazia: 'dienogest / estradiol valerate',
  norinyl: 'mestranol / norethindrone', nuvaring: 'ethinyl estradiol / etonogestrel',
  'ortho tri-cyclen': 'ethinyl estradiol / norgestimate', trinessa: 'ethinyl estradiol / norgestimate',
  yaz: 'drospirenone / ethinyl estradiol', kyleena: 'levonorgestrel', liletta: 'levonorgestrel',
  mirena: 'levonorgestrel', verzenio: 'abemaciclib', pulmozyme: 'dornase alfa',
};
const brandPattern = new RegExp(`^(${Object.keys(BRANDS).join('|')})\\b`);

// Sels et formes : « metformin hydrochloride » et « metformin » sont le même médicament.
const SALTS = /\s+(hydrochloride|hydrocholoride|hydrobromide|bitartrate|bromide|maleate|succinate|propionate|acetate|monohydrate|sodium|potassium|sulfate|transdermal patch)$/;
const KEEP = new Set(['ferrous sulfate']);
const ALIASES = { 'regular insulin': 'insulin human' };

const DURATION = /^(abuse-deterrent |nda\d+ |[\d.]+ ?(hr|ml|actuat) )+/;
const STRENGTH = /\s[\d.]+\s*(mg|mcg|ug|g|unt|meq|ml)\b.*$/;

function cleanIngredient(text) {
  let name = text.replace(STRENGTH, '').split(/\s{2,}/)[0].trim(); // « insulin human  isophane » → « insulin human »
  while (!KEEP.has(name) && SALTS.test(name)) name = name.replace(SALTS, '');
  return ALIASES[name] ?? name;
}
const split = (text) => text.split('/').map(cleanIngredient);

const cache = new Map();

/** « 24 HR Metformin hydrochloride 500 MG … Tablet » → ['metformin'] */
export function genericIngredients(description) {
  if (cache.has(description)) return cache.get(description);
  const text = description.toLowerCase().trim().replace(DURATION, '');
  const brand = brandPattern.exec(text)?.[1];
  const parts = brand
    ? BRANDS[brand].split(' / ')
    : text.replace(/\s*\[[^\]]*\]\s*$/, '').split(' / ').flatMap((part) => split(part.replace(STRENGTH, '')));
  const ingredients = [...new Set(parts.filter(Boolean))].sort();
  cache.set(description, ingredients);
  return ingredients;
}
