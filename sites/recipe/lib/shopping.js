// Shopping list pure logic: Walmart Supercenter aisle order, keyword
// auto-categorization, ingredient name normalization, and amount
// combining (g/kg, ml/tbsp/tsp/cup, cloves/pieces). No DB here so it
// can be unit-checked in plain node and reused client-side.

export const AISLES = [
  'Produce',
  'Deli',
  'Bakery',
  'Meat',
  'Dairy & Eggs',
  'Frozen',
  'Pantry/Canned',
  'Baking',
  'Snacks & Beverages',
  'Cereal/Breakfast',
  'International',
  'Household/Paper/Cleaning',
  'Health & Beauty',
  'Pets',
];

// Keyword -> aisle. Checked in order; first hit wins, so specific
// phrases (peanut butter, almond milk) come before generic ones.
const AISLE_KEYWORDS = [
  ['Household/Paper/Cleaning', /toilet paper|paper towel|napkin|tissue|detergent|dish soap|sponge|trash bag|garbage bag|cleaner|bleach|foil|plastic wrap|parchment|ziploc|storage bag|batteries|light bulb/],
  ['Health & Beauty', /shampoo|conditioner|toothpaste|toothbrush|deodorant|soap|lotion|sunscreen|vitamin|medicine|bandage|razor/],
  ['Pets', /cat food|dog food|cat litter|pet/],
  ['International', /tahini|miso|soy sauce|tamari|rice vinegar|sesame oil|gochujang|sriracha|chili crisp|curry paste|coconut milk|noodle|ramen|udon|soba|nori|seaweed|kimchi|hoisin|fish sauce|oyster sauce|tortilla|taco|salsa|beans, black|chickpea|hummus|falafel|pita|couscous|quinoa|lentil|harissa|za'atar|sumac|garam masala|turmeric|cumin|coriander seed|cardamom/],
  ['Deli', /tofu|tempeh|hummus|deli|salami|prosciutto|pepperoni|rotisserie|sliced cheese/],
  ['Dairy & Eggs', /\beggs?\b|milk|almond milk|oat milk|soy milk|butter|cheese|yogurt|cream|kefir|sour cream|cottage|mozzarella|parmesan|feta|ghee/],
  ['Meat', /chicken|beef|pork|turkey|salmon|tuna|shrimp|fish|bacon|sausage|ham|lamb|steak|ground/],
  ['Frozen', /frozen|ice cream|popsicle|sorbet/],
  ['Bakery', /bread|bun|bagel|croissant|muffin| cake|pie crust|rolls|baguette|sourdough/],
  ['Cereal/Breakfast', /cereal|oatmeal|oats|granola|pancake mix|waffle mix|syrup, maple|maple syrup/],
  ['Snacks & Beverages', /chips|cracker|cookie|popcorn|nuts|almond|cashew|peanut(?! butter)|juice|soda|coffee|tea\b|kombucha|sparkling|chocolate|candy|pretzel|trail mix|protein bar/],
  ['Baking', /flour|sugar|baking powder|baking soda|cocoa|vanilla|yeast|cornstarch|powdered sugar|brown sugar|honey|molasses|sprinkles|chocolate chips|salt\b|pepper, black|black pepper|paprika|cinnamon|nutmeg|oregano|basil, dried|dried|spice|seasoning|olive oil|vegetable oil|neutral oil|canola|avocado oil|coconut oil|vinegar/],
  ['Pantry/Canned', /canned|can of|tomato paste|crushed tomato|diced tomato|pasta|spaghetti|rice\b|peanut butter|almond butter|jam|jelly|ketchup|mustard|mayonnaise|mayo|hot sauce|broth|stock|soup|beans|olive/],
  ['Produce', /eggplant|broccoli|cauliflower|carrot|onion|garlic|ginger|lemon|lime|apple|banana|orange|avocado|tomato|potato|sweet potato|cucumber|pepper|lettuce|spinach|kale|cabbage|zucchini|squash|mushroom|celery|parsley|cilantro|basil|mint|herb|fruit|vegetable|berries|strawberr|blueberr|grapes|melon|peach|pear|plum|mango|pineapple|corn|peas|green beans|asparagus|beet|radish|leek|shallot|scallion|green onion|jalapeno|chili pepper/],
];

export function categorize(name) {
  const n = ` ${(name || '').toLowerCase()} `;
  for (const [aisle, re] of AISLE_KEYWORDS) if (re.test(n)) return aisle;
  return 'Pantry/Canned';
}

// "garlic cloves" -> { name: 'garlic', countUnit: 'clove' }
// "lemon, juiced" -> { name: 'lemon' }; "fresh ginger" -> "ginger"
export function normalizeIngredient(rawName, unit) {
  let name = (rawName || '').toLowerCase().trim();
  name = name.split(',')[0].trim();
  name = name.replace(/^(fresh|dried|ground|finely|roughly)\s+/, '');
  let countUnit = null;
  if (/\bcloves?$/.test(name)) {
    name = name.replace(/\s*cloves?$/, '').trim() || name;
    countUnit = 'clove';
  }
  if (unit === 'clove' || unit === 'cloves') countUnit = 'clove';
  // Old misparse: unit "garlic", name "cloves" means garlic cloves.
  if ((unit || '').toLowerCase() === 'garlic' && /^cloves?$/.test(name)) {
    name = 'garlic';
    countUnit = 'clove';
  }
  return { name, countUnit };
}

export function itemKey(name) {
  return (name || '').toLowerCase().trim().replace(/\s+/g, ' ');
}

// ---- Amount combining -------------------------------------------------
// Families: weight (base g), volume (base ml), count (base piece/clove).
const TO_BASE = {
  g: ['weight', 1], kg: ['weight', 1000], oz: ['weight', 28.3495], lb: ['weight', 453.592],
  ml: ['volume', 1], l: ['volume', 1000], tbsp: ['volume', 15], tsp: ['volume', 5],
  cup: ['volume', 240], floz: ['volume', 29.5735],
  piece: ['count', 1], clove: ['count', 1], cloves: ['count', 1], '': ['count', 1],
  garlic: ['count', 1], // old misparsed unit for garlic cloves
  slice: ['count', 1], can: ['count', 1], bunch: ['count', 1], head: ['count', 1],
  stalk: ['count', 1], sprig: ['count', 1], package: ['count', 1], pinch: ['count', 1],
  stick: ['count', 1], scoop: ['count', 1], drop: ['count', 1],
};

export function toBase(amount, unit) {
  const hit = TO_BASE[(unit || 'piece').toLowerCase()];
  if (!hit || amount == null || Number.isNaN(Number(amount))) return null;
  return { family: hit[0], value: Number(amount) * hit[1] };
}

function trimNum(v, digits = 2) {
  const r = Math.round(v * 10 ** digits) / 10 ** digits;
  return Number.isInteger(r) ? String(r) : String(r);
}

const FRACTION_TEXT = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
function fractionText(v) {
  const whole = Math.floor(v);
  const frac = v - whole;
  for (const [f, s] of FRACTION_TEXT) {
    if (Math.abs(frac - f) < 0.04) return whole > 0 ? `${whole}${s}` : s;
  }
  if (frac < 0.04) return String(whole);
  return trimNum(v);
}

// sources: [{ amount, unit }] -> display string like "900g", "1.2kg",
// "7 tbsp", "3 cloves". Mixed families (shouldn't happen for one
// ingredient) are joined with " + ".
export function combineAmounts(sources, countUnit) {
  const totals = {};
  for (const s of sources || []) {
    const b = toBase(s.amount, s.unit);
    if (!b) continue;
    totals[b.family] = (totals[b.family] || 0) + b.value;
  }
  const parts = [];
  if (totals.weight) {
    const g = totals.weight;
    parts.push(g >= 1000 ? `${trimNum(g / 1000)}kg` : `${Math.round(g)}g`);
  }
  if (totals.volume) {
    const ml = totals.volume;
    if (ml >= 1000) parts.push(`${trimNum(ml / 1000)}l`);
    else if (ml >= 240 && Math.abs(ml / 60 - Math.round(ml / 60)) < 0.01) parts.push(`${fractionText(ml / 240)} cup`);
    else if (Math.abs(ml / 15 - Math.round(ml / 15)) < 0.01 && ml >= 15) parts.push(`${Math.round(ml / 15)} tbsp`);
    else if (ml < 45 && Math.abs(ml / 5 - Math.round(ml / 5)) < 0.01) parts.push(`${fractionText(ml / 5)} tsp`);
    else parts.push(`${Math.round(ml)}ml`);
  }
  if (totals.count) {
    const n = Math.round(totals.count * 100) / 100;
    if (countUnit === 'clove') parts.push(`${trimNum(n)} ${n === 1 ? 'clove' : 'cloves'}`);
    else parts.push(`${trimNum(n)}`);
  }
  return parts.join(' + ');
}

// Single ingredient amount as shown in the add popup / note.
export function formatSingle(amount, unit, countUnit) {
  return combineAmounts([{ amount, unit }], countUnit);
}
