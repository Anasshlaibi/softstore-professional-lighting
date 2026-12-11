/**
 * GearShop.ma — Editable Search Synonyms, Model Aliases, Mounts & Typo Dictionary
 *
 * Edit this single file to add new French, English, Darija (Latin & Arabic script)
 * synonyms, camera/lens model aliases, mount mappings, or frequent brand typos.
 */

export interface SynonymGroup {
  /** Canonical search token used internally */
  canonical: string;
  /** Display label (French) */
  label: string;
  /** All equivalent terms across French, English, Darija (Latin) and Arabic */
  terms: string[];
}

/**
 * Bidirectional synonym groups (FR / EN / Darija Latin / Arabic script).
 * Searching ANY term in a group will match products containing ANY term in the same group.
 */
export const SEARCH_SYNONYMS: SynonymGroup[] = [
  {
    canonical: 'objectif',
    label: 'Objectifs',
    terms: [
      'objectif',
      'objectifs',
      'lens',
      'lenses',
      'lentille',
      'lentilles',
      'optique',
      'optiques',
      'prime',
      'zoom',
      'عدسة',
      'عدسات',
      '3adassa',
      '3adassat',
      'adassa',
    ],
  },
  {
    canonical: 'trepied',
    label: 'Trépieds',
    terms: [
      'trepied',
      'trépied',
      'trepieds',
      'trépieds',
      'tripod',
      'tripods',
      'monopode',
      'monopod',
      'pied',
      'حامل ثلاثي',
      'حامل كاميرا',
      'تريبيي',
      'tripi',
    ],
  },
  {
    canonical: 'eclairage',
    label: 'Éclairage & Flash',
    terms: [
      'eclairage',
      'éclairage',
      'light',
      'lighting',
      'lumiere',
      'lumière',
      'led',
      'torche',
      'projecteur',
      'spot',
      'spotlight',
      'cob',
      'softbox',
      'boite a lumiere',
      'boîte à lumière',
      'tube led',
      'إضاءة',
      'اضاءة',
      'ضوء',
      'مصباح',
      'dow',
      'do',
    ],
  },
  {
    canonical: 'flash',
    label: 'Flash',
    terms: ['flash', 'speedlite', 'speedlight', 'strobe', 'فلاش'],
  },
  {
    canonical: 'micro',
    label: 'Audio & Micros',
    terms: [
      'micro',
      'micros',
      'mic',
      'mics',
      'microphone',
      'microphones',
      'audio',
      'cravate',
      'lavalier',
      'intercom',
      'casque',
      'ميكرو',
      'ميكروفون',
      'مايك',
      'صوت',
      'mikro',
    ],
  },
  {
    canonical: 'sac',
    label: 'Sacs & Valises',
    terms: [
      'sac',
      'sacs',
      'bag',
      'bags',
      'backpack',
      'sac a dos',
      'sac à dos',
      'valise',
      'trolley',
      'housse',
      'etui',
      'étui',
      'case',
      'bandouliere',
      'bandoulière',
      'حقيبة',
      'صاك',
      'sak',
      'cartable',
    ],
  },
  {
    canonical: 'camera',
    label: 'Appareils Photo & Caméras',
    terms: [
      'appareil photo',
      'appareils photo',
      'camera',
      'cameras',
      'caméra',
      'caméras',
      'boitier',
      'boîtier',
      'hybride',
      'mirrorless',
      'reflex',
      'dslr',
      'vlog',
      'كاميرا',
      'كاميرات',
      'تصوير',
      'appareil',
      'kamira',
    ],
  },
  {
    canonical: 'filtre',
    label: 'Filtres',
    terms: [
      'filtre',
      'filtres',
      'filter',
      'filters',
      'nd',
      'vnd',
      'nd variable',
      'cpl',
      'polarisant',
      'polarizing',
      'uv',
      'black mist',
      'diffusion',
      'فلتر',
      'فلاتر',
    ],
  },
  {
    canonical: 'stabilisateur',
    label: 'Stabilisateurs & Gimbals',
    terms: [
      'stabilisateur',
      'stabilisateurs',
      'gimbal',
      'gimbals',
      'stab',
      'ronin',
      'rs4',
      'rs3',
      'flow',
      'مثبت',
      'ستابيليزاتور',
    ],
  },
  {
    canonical: 'batterie',
    label: 'Batteries & Chargeurs',
    terms: [
      'batterie',
      'batteries',
      'battery',
      'chargeur',
      'charger',
      'pile',
      'piles',
      'v-mount',
      'vmount',
      'np-f',
      'بطارية',
      'شاحن',
      'batri',
    ],
  },
  {
    canonical: 'carte memoire',
    label: 'Cartes Mémoire',
    terms: [
      'carte memoire',
      'carte mémoire',
      'carte sd',
      'sd card',
      'memory card',
      'microsd',
      'cfexpress',
      'ميموار',
      'كارت ميموار',
    ],
  },
  {
    canonical: 'cage',
    label: 'Cages & Rigging',
    terms: ['cage', 'rig', 'rigging', 'poignee', 'poignée', 'handle', 'support', 'plate', 'clamp'],
  },
  {
    canonical: 'instax',
    label: 'Instax & Instantané',
    terms: [
      'instax',
      'polaroid',
      'instantane',
      'instantané',
      'instant',
      'mini 12',
      'mini 11',
      'mini evo',
      'كاميرا فورية',
      'فوري',
    ],
  },
  {
    canonical: 'adaptateur',
    label: 'Adaptateurs & Bagues',
    terms: ['adaptateur', 'adapter', 'bague', 'bagues', 'step up', 'step down', 'mount adapter'],
  },
  {
    canonical: 'film',
    label: 'Papier & Film',
    terms: ['film', 'papier', 'paper', 'pellicule', 'recharge', 'feuilles', 'ورق'],
  },
];

/**
 * Exact phrase / model aliases mapped to normalized canonical model strings.
 * Longer keys are matched before shorter ones.
 */
export const MODEL_ALIASES: Record<string, string> = {
  // Sony Alpha 7 family
  'a7m5': 'alpha 7 v',
  'a7 v': 'alpha 7 v',
  'a7v': 'alpha 7 v',
  'a7 5': 'alpha 7 v',
  'ilce 7m5': 'alpha 7 v',
  'ilce-7m5': 'alpha 7 v',

  'a7m4': 'alpha 7 iv',
  'a7 iv': 'alpha 7 iv',
  'a7iv': 'alpha 7 iv',
  'a7 4': 'alpha 7 iv',
  'alpha 7 4': 'alpha 7 iv',
  'ilce 7m4': 'alpha 7 iv',
  'ilce-7m4': 'alpha 7 iv',

  'a7m3': 'alpha 7 iii',
  'a7 iii': 'alpha 7 iii',
  'a7iii': 'alpha 7 iii',
  'a7 3': 'alpha 7 iii',
  'alpha 7 3': 'alpha 7 iii',
  'ilce 7m3': 'alpha 7 iii',
  'ilce-7m3': 'alpha 7 iii',

  'a7s3': 'alpha 7s iii',
  'a7s iii': 'alpha 7s iii',
  'a7siii': 'alpha 7s iii',
  'a7s 3': 'alpha 7s iii',

  'a7r5': 'alpha 7r v',
  'a7rv': 'alpha 7r v',
  'a7r v': 'alpha 7r v',
  'a7c2': 'alpha 7c ii',
  'a7cii': 'alpha 7c ii',

  'a6700': 'alpha 6700',
  'a6400': 'alpha 6400',
  'zve10': 'zv-e10',
  'zv e10': 'zv-e10',

  // Canon EOS R family
  'r6 2': 'r6 mark ii',
  'r6 ii': 'r6 mark ii',
  'r6ii': 'r6 mark ii',
  'r6 mk2': 'r6 mark ii',
  'r6 mkii': 'r6 mark ii',
  'r6 mark 2': 'r6 mark ii',
  'r6m2': 'r6 mark ii',

  'r6 3': 'r6 mark iii',
  'r6 iii': 'r6 mark iii',
  'r6iii': 'r6 mark iii',
  'r6 mk3': 'r6 mark iii',
  'r6 mark 3': 'r6 mark iii',

  'r5 2': 'r5 mark ii',
  'r5 ii': 'r5 mark ii',
  'r5ii': 'r5 mark ii',
  'r5 mk2': 'r5 mark ii',
  'r5 mark 2': 'r5 mark ii',

  // Nikon Z family
  'z6 2': 'z6 ii',
  'z6ii': 'z6 ii',
  'z6 3': 'z6 iii',
  'z6iii': 'z6 iii',
  'z5 2': 'z5 ii',
  'z5ii': 'z5 ii',
  'z50 2': 'z50 ii',
  'z50ii': 'z50 ii',

  // DJI Osmo Pocket / Action
  'pocket3': 'pocket 3',
  'pocket4': 'pocket 4',
  'osmo3': 'osmo pocket 3',
  'osmo4': 'osmo pocket 4',

  // Fujifilm Instax Mini
  'mini12': 'mini 12',
  'mini11': 'mini 11',
  'mini41': 'mini 41',
  'instax12': 'instax mini 12',
  'instax11': 'instax mini 11',
  'instaxevo': 'instax mini evo',
};

/**
 * Mount aliases: maps user mount queries to canonical mount identifiers.
 */
export const MOUNT_ALIASES: Record<string, { canonical: string; label: string; patterns: string[] }> = {
  'sony e': {
    canonical: 'sony e',
    label: 'Sony E',
    patterns: ['sony e', 'e mount', 'e-mount', 'monture e', 'monture sony e', 'sony fe', 'fe mount'],
  },
  'nikon z': {
    canonical: 'nikon z',
    label: 'Nikon Z',
    patterns: ['nikon z', 'z mount', 'z-mount', 'monture z', 'monture nikon z', 'nikkor z'],
  },
  'canon rf': {
    canonical: 'canon rf',
    label: 'Canon RF',
    patterns: ['canon rf', 'rf mount', 'rf-mount', 'eos-r', 'eos r', 'monture rf', 'monture canon rf', 'rf-s'],
  },
  'canon ef': {
    canonical: 'canon ef',
    label: 'Canon EF',
    patterns: ['canon ef', 'ef mount', 'ef-mount', 'monture ef', 'ef-m'],
  },
  'fuji x': {
    canonical: 'fuji x',
    label: 'Fuji X',
    patterns: ['fuji x', 'fuji fx', 'fx mount', 'x mount', 'x-mount', 'fujifilm x', 'monture x'],
  },
  'l mount': {
    canonical: 'l mount',
    label: 'L Mount',
    patterns: ['l mount', 'l-mount', 'monture l', 'leica l', 'lumix l'],
  },
  'm43': {
    canonical: 'm43',
    label: 'M43',
    patterns: ['m43', 'mft', 'micro 4/3', 'micro 43', 'micro four thirds', 'olympus'],
  },
  'pl': {
    canonical: 'pl',
    label: 'PL Mount',
    patterns: ['pl mount', 'pl-mount', 'monture pl'],
  },
};

/**
 * Common typos and shorthand brand spellings.
 * Used for instant correction and "Did you mean: ...?" suggestions alongside fuzzy matching.
 */
export const KNOWN_TYPOS: Record<string, string> = {
  // Brands
  sonny: 'sony',
  soni: 'sony',
  soney: 'sony',
  cannon: 'canon',
  canone: 'canon',
  nikkon: 'nikon',
  nicon: 'nikon',
  godx: 'godox',
  godoox: 'godox',
  godoxe: 'godox',
  vangard: 'vanguard',
  vanguarde: 'vanguard',
  vengard: 'vanguard',
  '7artisant': '7artisans',
  '7artisan': '7artisans',
  '7artisants': '7artisans',
  sevenartisans: '7artisans',
  kf: 'k&f',
  'k&f': 'k&f',
  kfconcept: 'k&f concept',
  fuji: 'fujifilm',
  fujiflim: 'fujifilm',
  smallring: 'smallrig',
  smalrig: 'smallrig',
  tamrom: 'tamron',
  holyland: 'hollyland',
  hollylande: 'hollyland',
  insta36: 'insta360',
  instaxmini: 'instax mini',
  intax: 'instax',
  instaxe: 'instax',
  instx: 'instax',
  // Product words
  poket: 'pocket',
  pokett: 'pocket',
  pockt: 'pocket',
  osmoo: 'osmo',
  trepie: 'trepied',
  trepieds: 'trepied',
  tripode: 'tripod',
  objetif: 'objectif',
  obectif: 'objectif',
  flahs: 'flash',
  flach: 'flash',
  filtr: 'filtre',
  filtree: 'filtre',
  stablisateur: 'stabilisateur',
  stabilisater: 'stabilisateur',
  gimball: 'gimbal',
  baterie: 'batterie',
  batery: 'battery',
  mickro: 'micro',
  camra: 'camera',
  kamira: 'camera',
};
