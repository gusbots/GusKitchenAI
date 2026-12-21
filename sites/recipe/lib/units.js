// Structured ingredients: { amount, unit, name } — conversion is just math.
// Volume units convert exactly. Weight <-> volume needs density (grams per cup).

export const UNITS = ['cup', 'ml', 'floz', 'tbsp', 'tsp', 'g', 'oz'];

export const UNIT_LABELS = {
  cup: 'cup', ml: 'ml', floz: 'fl oz', tbsp: 'tbsp', tsp: 'tsp', g: 'g', oz: 'oz', piece: '',
};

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
  if (fromUnit === 'piece' || toUnit === 'piece') return null;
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
