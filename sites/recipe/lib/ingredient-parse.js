// Ingredient line parser: "amount unit name, note" — but the unit is
// only taken when it is a KNOWN unit. Otherwise the word belongs to the
// name: "2 garlic cloves" is amount 2, name "garlic", unit "clove"
// (normalized so it displays "2 cloves garlic"), never unit "garlic".
// "2 onions" is amount 2, unit "piece", name "onions".

// alias -> canonical unit stored in the DB / shown in the UI
export const KNOWN_UNITS = {
  g: 'g', gram: 'g', grams: 'g', gr: 'g',
  kg: 'kg', kilogram: 'kg', kilograms: 'kg',
  mg: 'mg',
  ml: 'ml', milliliter: 'ml', milliliters: 'ml', millilitre: 'ml', millilitres: 'ml',
  l: 'l', liter: 'l', liters: 'l', litre: 'l', litres: 'l',
  tbsp: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tbs: 'tbsp',
  tsp: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp',
  cup: 'cup', cups: 'cup',
  floz: 'floz',
  oz: 'oz', ounce: 'oz', ounces: 'oz',
  lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb',
  piece: 'piece', pieces: 'piece', pc: 'piece', pcs: 'piece', whole: 'piece',
  clove: 'clove', cloves: 'clove',
  slice: 'slice', slices: 'slice',
  can: 'can', cans: 'can',
  pinch: 'pinch', pinches: 'pinch',
  bunch: 'bunch', bunches: 'bunch',
  head: 'head', heads: 'head',
  stalk: 'stalk', stalks: 'stalk',
  sprig: 'sprig', sprigs: 'sprig',
  package: 'package', packages: 'package', pkg: 'package',
  packet: 'package', packets: 'package',
  stick: 'stick', sticks: 'stick',
  scoop: 'scoop', scoops: 'scoop',
  drop: 'drop', drops: 'drop',
};

const UNICODE_FRACTIONS = { '⅛': 0.125, '¼': 0.25, '⅓': 1 / 3, '½': 0.5, '⅔': 2 / 3, '¾': 0.75 };

// Amount at line start: "2", "1.5", "1/2", "1 1/2", "½", "1½".
const AMOUNT_RE = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?\s*[⅛¼⅓½⅔¾]?|[⅛¼⅓½⅔¾])\s+(.+)$/;

function parseAmount(text) {
  const t = text.trim();
  const mixed = t.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = t.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const uni = t.match(/^(\d+(?:\.\d+)?)?\s*([⅛¼⅓½⅔¾])$/);
  if (uni) return (uni[1] ? parseFloat(uni[1]) : 0) + UNICODE_FRACTIONS[uni[2]];
  return parseFloat(t);
}

export function parseIngredientLine(line) {
  const text = (line || '').trim();
  // "400g tofu" -> "400 g tofu" when the attached word is a known unit.
  const attached = text.match(/^(\d+(?:\.\d+)?)([a-zA-Z]+)\s+(.+)$/);
  const normalized = attached && KNOWN_UNITS[attached[2].toLowerCase()]
    ? `${attached[1]} ${attached[2]} ${attached[3]}` : text;
  const m = normalized.match(AMOUNT_RE);
  if (!m) return { amount: 1, unit: 'piece', name: text };
  const amount = parseAmount(m[1]);
  let rest = m[2].trim();

  // Note after the first comma: "butter, melted" / "garlic cloves, minced"
  let note;
  const comma = rest.indexOf(',');
  if (comma >= 0) {
    note = rest.slice(comma + 1).trim() || undefined;
    rest = rest.slice(0, comma).trim();
  }

  const words = rest.split(/\s+/);
  let unit = 'piece';
  let name = rest;
  const first = (words[0] || '').toLowerCase().replace(/\.$/, '');
  if (words.length > 1 && KNOWN_UNITS[first]) {
    unit = KNOWN_UNITS[first];
    name = words.slice(1).join(' ');
  }

  // "2 garlic cloves" / "1 piece garlic clove" -> 2 cloves garlic.
  // The countable word at the end of the name becomes the unit.
  if ((unit === 'piece') && /\bcloves?$/i.test(name)) {
    const stripped = name.replace(/\s*cloves?$/i, '').trim();
    if (stripped) { unit = 'clove'; name = stripped; }
  }

  return { amount, unit, name, ...(note ? { note } : {}) };
}

export function textToIngredients(text) {
  return (text || '').split('\n').map((l) => l.trim()).filter(Boolean).map(parseIngredientLine);
}
