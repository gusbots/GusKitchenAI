// Intelligent search across main recipes AND every branch.
// Rules + ingredient knowledge first (free, deterministic); an AI query
// parser can be layered on later — see README.

const PLANT_MILKS = ['almond milk', 'oat milk', 'soy milk', 'coconut milk', 'rice milk', 'cashew milk', 'plant-based milk', 'plant based milk'];

const LABEL_KEYWORDS = [
  [/plant[-\s]?based/, 'Plant-based'],
  [/vegan/, 'Vegan'],
  [/vegetarian/, 'Vegetarian'],
  [/gluten[-\s]?free/, 'Gluten-free'],
  [/dairy[-\s]?free/, 'Dairy-free'],
  [/egg[-\s]?free|no eggs?\b|without eggs?\b/, 'Egg-free'],
  [/nut[-\s]?free|no nuts?\b/, 'Nut-free'],
];

export function searchNodes(nodes, rawQuery) {
  const q = (rawQuery || '').toLowerCase().trim();
  if (!q) return { query: rawQuery, fitting: [], close: [] };

  const wantsPlantMilk = /plant[-\s]?based milk|almond milk|oat milk|soy milk|coconut milk/.test(q);
  const wantedLabels = LABEL_KEYWORDS.filter(([re]) => re.test(q)).map(([, label]) => label);
  const wantsBetter = /\bbetter\b|\bbest\b/.test(q);
  // Remaining words are treated as dish/title terms.
  const stop = new Set(['with', 'and', 'the', 'a', 'no', 'without', 'free', 'based', 'plant', 'milk', 'better', 'best']);
  const terms = q.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)
    .filter((t) => t && !stop.has(t) && !LABEL_KEYWORDS.some(([re]) => re.test(t)));

  const scored = nodes.map((node) => {
    const why = [];
    let score = 0;
    let fits = true;
    const ingredientNames = node.ingredients.map((i) => i.name.toLowerCase());
    const haystack = `${node.recipe_title || ''} ${node.name} ${node.note} ${ingredientNames.join(' ')}`.toLowerCase();

    for (const term of terms) {
      const singular = term.replace(/s$/, '');
      if (haystack.includes(term) || haystack.includes(singular)) { score += 2; }
      else fits = false;
    }
    if (terms.length && fits) why.push(`Matches “${terms.join(' ')}”`);

    if (wantsPlantMilk) {
      const found = ingredientNames.find((n) => PLANT_MILKS.includes(n));
      if (found) { score += 5; why.push(`Uses ${found} (plant-based milk)`); }
      else fits = false;
    }

    for (const label of wantedLabels) {
      if (node.labels.includes(label)) { score += 4; why.push(`Labeled ${label.toLowerCase()}`); }
      else fits = false;
    }

    if (wantsBetter) {
      if (node.verdict === 'better') { score += 3; why.push('Rated better than its parent'); }
      else fits = false;
    }

    // Rank by result quality: better verdicts and higher ratings first.
    if (node.verdict === 'better') score += 1.5;
    if (node.rating) score += node.rating / 10;
    if (node.is_main) score += 0.2;

    return { node, why, score, fits };
  });

  const byScore = (a, b) => b.score - a.score;
  return {
    query: rawQuery,
    fitting: scored.filter((s) => s.fits).sort(byScore),
    close: scored.filter((s) => !s.fits && s.score > 0).sort(byScore),
  };
}
