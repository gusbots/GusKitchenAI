export const DIETARY_LABELS = [
  'Vegetarian', 'Vegan', 'Plant-based', 'Gluten-free', 'Dairy-free', 'Egg-free', 'Nut-free',
];

const baseIngredients = [
  { amount: 2, unit: 'cup', name: 'all-purpose flour' },
  { amount: 2, unit: 'tbsp', name: 'sugar' },
  { amount: 1, unit: 'tbsp', name: 'baking powder' },
  { amount: 0.5, unit: 'tsp', name: 'salt' },
  { amount: 1.75, unit: 'cup', name: 'milk' },
  { amount: 2, unit: 'piece', name: 'egg' },
  { amount: 0.5, unit: 'cup', name: 'butter', note: 'melted', sponsored: { brand: 'Golden Meadow Butter' } },
  { amount: 1, unit: 'tsp', name: 'vanilla extract' },
];

const baseSteps = [
  { text: 'Whisk the flour, sugar, baking powder and salt in a large bowl.', ingredients: ['all-purpose flour', 'sugar', 'baking powder', 'salt'] },
  { text: 'In a second bowl, whisk the milk, eggs, melted butter and vanilla.', ingredients: ['milk', 'egg', 'butter', 'vanilla extract'] },
  { text: 'Pour the wet ingredients into the dry and stir until just combined. A few lumps are fine.', ingredients: [] },
  { text: 'Rest the batter for 5 minutes while the waffle iron heats.', ingredients: [] },
  { text: 'Cook in the hot waffle iron until golden and crisp, about 4-5 minutes.', ingredients: [] },
  { text: 'Serve immediately, or keep warm on a rack in a low oven.', ingredients: [] },
];

function swap(ingredients, from, to) {
  return ingredients.map((i) => (i.name === from ? { ...i, ...to } : i));
}
function remove(ingredients, name) {
  return ingredients.filter((i) => i.name !== name);
}
function stepsWith(replacements) {
  return baseSteps.map((s) => ({
    text: replacements.reduce((t, [a, b]) => t.replaceAll(a, b), s.text),
    ingredients: s.ingredients.map((n) => {
      const hit = replacements.find(([a]) => a === n);
      return hit ? hit[1] : n;
    }),
  }));
}

export const SEED = {
  recipe: { title: 'Waffles', category: 'Breakfast', description: 'Crisp outside, fluffy inside. The main recipe every branch grows from.' },
  nodes: [
    {
      key: 'main', parentKey: null, isMain: 1, name: 'Waffles (main)',
      note: 'The trusted original.', reason: 'Base recipe', verdict: null, rating: 4.5,
      labels: ['Vegetarian'], ingredients: baseIngredients, steps: baseSteps,
    },
    {
      key: 'almond', parentKey: 'main', isMain: 0, name: 'Almond milk waffles',
      note: 'Kids loved it, crispier edges.', reason: 'Ran out of regular milk', verdict: 'better', rating: 5,
      labels: ['Vegetarian', 'Plant-based', 'Dairy-free'],
      ingredients: swap(baseIngredients, 'milk', { name: 'almond milk' }),
      steps: stepsWith([['milk', 'almond milk']]),
    },
    {
      key: 'oat', parentKey: 'almond', isMain: 0, name: 'Oat milk + no egg waffles',
      note: 'Slightly denser, still good. Fully vegan version.', reason: 'Wanted a vegan version', verdict: 'same', rating: 4,
      labels: ['Vegetarian', 'Vegan', 'Plant-based', 'Dairy-free', 'Egg-free'],
      ingredients: remove(swap(swap(baseIngredients, 'milk', { name: 'oat milk' }), 'butter', { name: 'coconut oil', sponsored: undefined }), 'egg'),
      steps: stepsWith([['milk', 'oat milk'], ['eggs, ', ''], ['butter', 'coconut oil'], ['egg', '']]),
    },
    {
      key: 'gf', parentKey: 'main', isMain: 0, name: 'Gluten-free waffles',
      note: 'Dense and a bit gummy. Needs more rest time next try.', reason: 'Guest cannot eat gluten', verdict: 'worse', rating: 2,
      labels: ['Vegetarian', 'Gluten-free'],
      ingredients: swap(baseIngredients, 'all-purpose flour', { name: 'gluten-free flour blend' }),
      steps: stepsWith([['flour', 'gluten-free flour blend']]),
    },
    {
      key: 'brown-butter', parentKey: 'main', isMain: 0, name: 'Brown butter waffles',
      note: 'Nutty, deeper flavor. Best weekend version.', reason: 'Experiment: brown the butter first', verdict: 'better', rating: 5,
      labels: ['Vegetarian'],
      ingredients: swap(baseIngredients, 'butter', { note: 'browned, then cooled slightly' }),
      steps: stepsWith([['melted butter', 'brown butter']]),
    },
    {
      key: 'buttermilk', parentKey: 'main', isMain: 0, name: 'No buttermilk? Milk + lemon',
      note: 'A little less fluffy than a true buttermilk version, but close.', reason: 'No buttermilk in the fridge', verdict: 'same', rating: 3.5,
      labels: ['Vegetarian'],
      ingredients: [...swap(baseIngredients, 'milk', { note: 'plus 1 tbsp lemon juice, rested 5 min' })],
      steps: baseSteps,
    },
  ],
};

// Second main recipe: Brazilian-style caramel pudding (pudim).
export const PUDDING = {
  recipe: { title: 'Pudding', category: 'Desserts', description: 'Silky caramel custard, baked in a water bath and flipped so the caramel runs over the top.' },
  labels: ['Vegetarian', 'Gluten-free'],
  ingredients: [
    { amount: 1, unit: 'cup', name: 'sugar', note: 'for the caramel' },
    { amount: 14, unit: 'oz', name: 'sweetened condensed milk', note: '1 can' },
    { amount: 1.75, unit: 'cup', name: 'milk', note: 'about 1 can measure' },
    { amount: 3, unit: 'piece', name: 'egg' },
    { amount: 1, unit: 'tsp', name: 'vanilla extract' },
    { amount: 0.25, unit: 'tsp', name: 'salt' },
  ],
  steps: [
    { text: 'Heat the oven to 350°F (175°C). Put a kettle of water on to boil for the water bath.', ingredients: [] },
    { text: 'Melt the sugar in a saucepan over medium heat, swirling until it turns amber. Pour into a ring mold or loaf pan and tilt to coat the bottom.', ingredients: ['sugar'] },
    { text: 'Blend the condensed milk, milk, eggs, vanilla and salt until smooth, about 1 minute. Rest 5 minutes so bubbles rise.', ingredients: ['sweetened condensed milk', 'milk', 'egg', 'vanilla extract', 'salt'] },
    { text: 'Pour the custard over the caramel. Set the mold in a larger pan and add boiling water halfway up the sides.', ingredients: [] },
    { text: 'Bake 50-60 minutes, until set at the edges with a slight jiggle in the center.', ingredients: [] },
    { text: 'Cool, then refrigerate at least 4 hours, ideally overnight.', ingredients: [] },
    { text: 'Run a knife around the edge, place a plate on top, and flip. The caramel becomes the sauce.', ingredients: [] },
  ],
};
