// Recipe categories. The form offers these, but free text is allowed so a
// new category never needs a code change. Category lives on the recipe
// (shared by all its branches), like the description.
export const CATEGORIES = [
  'Breakfast',
  'Entrées',
  'Sides',
  'Sauces & dressings',
  'Bread',
  'Desserts',
  'Drinks',
  'Snacks',
];

/** Categories whose steps are usually timed (rise/bake/rest). Cook mode
 *  calls the timers out for these; durations are detected in every
 *  category, this only changes the emphasis. */
export const TIMED_CATEGORIES = ['Bread', 'Desserts'];

export function cleanCategory(value) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, 60);
}
