// Structured ingredients: { amount, unit, name } — conversion is just math.
// Volume units convert exactly. Weight <-> volume needs density (grams per cup).

export const UNITS = ['cup', 'ml', 'floz', 'tbsp', 'tsp', 'g', 'oz'];

export const UNIT_LABELS = {
  cup: 'cup', ml: 'ml', floz: 'fl oz', tbsp: 'tbsp', tsp: 'tsp', g: 'g', oz: 'oz', piece: '',
  clove: 'clove', kg: 'kg', l: 'l', lb: 'lb',
};

/** Display label with plural for countables: 1 clove, 2 cloves. */
export function unitLabel(unit, value) {
  if (unit === 'clove') return value === 1 ? 'clove' : 'cloves';
  return UNIT_LABELS[unit] ?? unit ?? '';
}

// Countable ingredients with a known size, so tapping the measurement
// can cycle cloves -> g -> tbsp -> tsp. Extensible: add an entry with
// grams and teaspoons per countable unit.
// Garlic: 1 clove = 3 g (recipes already use 3 g/clove, 4 cloves = 12 g)
// and about 1 tsp minced (3 cloves = 1 tbsp).
export const COUNTABLES = [
  { match: /garlic/, unit: 'clove', gramsPer: 3, tspPer: 1 },
];

export function countableFor(name, unit) {
  const n = (name || '').toLowerCase();
  // "garlic" unit clove, legacy "garlic cloves" unit piece, and the old
  // misparsed unit "garlic" name "cloves" all mean garlic cloves.
  return COUNTABLES.find((c) =>
    (unit === c.unit && c.match.test(n)) ||
    (unit === 'piece' && c.match.test(n) && new RegExp(`${c.unit}s?$`).test(n)) ||
    (c.match.test(unit || '') && new RegExp(`^${c.unit}s?$`).test(n))) || null;
}

/** Units offered in the tap-to-convert picker for one ingredient. */
export function unitsForIngredient(ing) {
  const c = countableFor(ing.name, ing.unit);
  if (c) return [c.unit, 'g', 'tbsp', 'tsp'];
  return UNITS;
}

const ML_PER = { cup: 240, tbsp: 15, tsp: 5, ml: 1, floz: 29.5735 };
const G_PER_OZ = 28.3495;

// Grams per cup for common ingredients (approximate, standard baking references).
const DENSITY_G_PER_CUP = [
  [/flour/, 120], [/sugar/, 200], [/butter/, 227], [/milk/, 240], [/oil/, 218],
  [/cocoa/, 100], [/honey/, 340], [/salt/, 288], [/baking powder/, 230],
  [/vanilla/, 208], [/rice/, 185], [/oats/, 90], [/water/, 240],
];

export function densityFor(name) {
  const n = (name || '').toLowerCase();
  const hit = DENSITY_G_PER_CUP.find(([re]) => re.test(n));
  return hit ? hit[1] : null;
}

function toMl(amount, unit, name) {
  if (ML_PER[unit]) return amount * ML_PER[unit];
  const density = densityFor(name);
  if (!density) return null;
  if (unit === 'g') return (amount / density) * 240;
  if (unit === 'oz') return ((amount * G_PER_OZ) / density) * 240;
  return null;
}

function fromMl(ml, unit, name) {
  if (ML_PER[unit]) return ml / ML_PER[unit];
  const density = densityFor(name);
  if (!density) return null;
  const grams = (ml / 240) * density;
  if (unit === 'g') return grams;
  if (unit === 'oz') return grams / G_PER_OZ;
  return null;
}

export function convert(amount, fromUnit, toUnit, ingredientName) {
  if (fromUnit === toUnit) return amount;
  // Countable with known size (garlic clove): convert via grams/teaspoons.
  const c = countableFor(ingredientName, fromUnit) || countableFor(ingredientName, toUnit);
  if (c) {
    const fromCount = fromUnit === c.unit || fromUnit === 'piece' || c.match.test(fromUnit || '');
    const toCount = toUnit === c.unit || toUnit === 'piece';
    if (fromCount && toCount) return amount;
    if (fromCount) {
      if (toUnit === 'g') return amount * c.gramsPer;
      if (toUnit === 'kg') return (amount * c.gramsPer) / 1000;
      if (toUnit === 'oz') return (amount * c.gramsPer) / G_PER_OZ;
      if (ML_PER[toUnit]) return (amount * c.tspPer * ML_PER.tsp) / ML_PER[toUnit];
      return null;
    }
    if (toCount) {
      if (fromUnit === 'g') return amount / c.gramsPer;
      if (fromUnit === 'kg') return (amount * 1000) / c.gramsPer;
      if (fromUnit === 'oz') return (amount * G_PER_OZ) / c.gramsPer;
      if (ML_PER[fromUnit]) return (amount * ML_PER[fromUnit]) / (c.tspPer * ML_PER.tsp);
      return null;
    }
  }
  if (fromUnit === 'piece' || toUnit === 'piece') return null;
  if (fromUnit === 'kg') return convert(amount * 1000, 'g', toUnit, ingredientName);
  if (toUnit === 'kg') { const g = convert(amount, fromUnit, 'g', ingredientName); return g == null ? null : g / 1000; }
  if (fromUnit === 'l') return convert(amount * 1000, 'ml', toUnit, ingredientName);
  if (toUnit === 'l') { const ml = convert(amount, fromUnit, 'ml', ingredientName); return ml == null ? null : ml / 1000; }
  if (fromUnit === 'lb') return convert(amount * 16, 'oz', toUnit, ingredientName);
  if (toUnit === 'lb') { const oz = convert(amount, fromUnit, 'oz', ingredientName); return oz == null ? null : oz / 16; }
  const ml = toMl(amount, fromUnit, ingredientName);
  if (ml == null) return null;
  return fromMl(ml, toUnit, ingredientName);
}

const FRACTIONS = [
  [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'],
];

/** Human-sensible formatting: fractions for cups/spoons, rounded ml/g. */
export function formatAmount(value, unit) {
  if (value == null || Number.isNaN(value)) return '—';
  if (unit === 'ml') return String(Math.round(value / 5) * 5);
  if (unit === 'g') return String(Math.round(value));
  if (unit === 'oz' || unit === 'floz') return (Math.round(value * 10) / 10).toString();
  const whole = Math.floor(value);
  const frac = value - whole;
  let best = null;
  for (const [v, symbol] of FRACTIONS) {
    if (Math.abs(frac - v) < 0.04) best = symbol;
  }
  if (best) return whole > 0 ? `${whole}${best}` : best;
  if (frac < 0.04) return String(whole);
  return (Math.round(value * 100) / 100).toString();
}
