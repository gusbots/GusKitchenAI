// Rise presets: sprouts, ferments and bread starter.
// Each step: icon, label, what to do, action button, and hours from the
// previous action until this step's action is due (0 = due right away).
export const PRESETS = {
  broccoli: {
    name: 'Broccoli sprouts', icon: '🥦', kind: 'sprouts',
    steps: [
      { icon: '🌰', label: 'Seed', title: 'Seeds in the jar', text: 'Add 2 tbsp broccoli seeds to a clean jar, cover with water.', action: 'Start soaking', hours: 0 },
      { icon: '💧', label: 'Soak 8h', title: 'Soaking', text: 'Seeds are drinking. Drain when the time is up, then rinse.', action: 'Drained it', hours: 8 },
      { icon: '🚿', label: 'Rinse ×2/day', title: 'Rinse & drain', text: 'Rinse morning and evening, drain well, keep the jar tilted.', action: 'Rinsed ✓', hours: 12, repeat: 8 },
      { icon: '☀️', label: 'Light', title: 'Into the light', text: 'A day of indirect light greens them up. Keep rinsing.', action: 'Green enough', hours: 24 },
      { icon: '🧺', label: 'Harvest', title: 'Harvest', text: 'Rinse, drain very well, refrigerate. Eat within a few days.', action: 'Harvested ✓', hours: 0 },
    ],
    good: ['Tiny white root hairs — normal, not mold', 'Fresh, green smell', 'Seeds splitting, pale green tips'],
    bad: ['Fuzzy patches that spread', 'Musty or rotten smell', 'Slimy seeds'],
  },
  radish: {
    name: 'Radish sprouts', icon: '🌱', kind: 'sprouts',
    steps: [
      { icon: '🌰', label: 'Seed', title: 'Seeds in the jar', text: 'Add 2 tbsp radish seeds to a clean jar, cover with water.', action: 'Start soaking', hours: 0 },
      { icon: '💧', label: 'Soak 6h', title: 'Soaking', text: 'Radish is fast. Drain when the time is up, then rinse.', action: 'Drained it', hours: 6 },
      { icon: '🚿', label: 'Rinse ×2/day', title: 'Rinse & drain', text: 'Rinse morning and evening. Peppery smell is a good sign.', action: 'Rinsed ✓', hours: 12, repeat: 6 },
      { icon: '☀️', label: 'Light', title: 'Into the light', text: 'A day of indirect light. Keep rinsing.', action: 'Green enough', hours: 24 },
      { icon: '🧺', label: 'Harvest', title: 'Harvest', text: 'Rinse, drain very well, refrigerate.', action: 'Harvested ✓', hours: 0 },
    ],
    good: ['White root hairs — normal', 'Peppery, fresh smell', 'Fast growth, day 2–3'],
    bad: ['Fuzzy mold patches', 'Sour-rotten smell', 'Slimy texture'],
  },
  kraut: {
    name: 'Sauerkraut', icon: '🥬', kind: 'ferment',
    steps: [
      { icon: '🥬', label: 'Salt & pack', title: 'Salt & pack', text: 'Shred cabbage, salt 2% by weight, massage, pack under its brine.', action: 'Packed ✓', hours: 0 },
      { icon: '🫧', label: 'Bubbling', title: 'Bubbling', text: 'Bubbles mean it is alive. Keep everything under the brine.', action: 'Still bubbling', hours: 48 },
      { icon: '⏳', label: 'Wait', title: 'Waiting & watching', text: 'Bubbles slow down. Taste after a week, then weekly.', action: 'Checked ✓', hours: 72 },
      { icon: '👅', label: 'Taste', title: 'Taste test', text: 'Tangy enough? Move it to the fridge to slow it down.', action: 'Tastes right', hours: 168 },
      { icon: '❄️', label: 'Fridge', title: 'In the fridge', text: 'Keeps for months cold. Enjoy.', action: 'Done ✓', hours: 0 },
    ],
    good: ['White film on top — kahm yeast, harmless', 'Cloudy brine, clean sour smell', 'Bubbles when tapped'],
    bad: ['Fuzzy mold — pink, black or green', 'Slimy texture', 'Rotten smell. When in doubt, throw it out'],
  },
  starter: {
    name: 'Bread starter', icon: '🍞', kind: 'starter', loops: true,
    steps: [
      { icon: '🌾', label: 'Feed', title: 'Feed it', text: 'Discard half, add equal flour and water. Mark the level.', action: 'Fed ✓', hours: 0 },
      { icon: '📈', label: 'Rise', title: 'Rising', text: 'Watch it double. Float test: a spoonful should float.', action: 'Doubled ✓', hours: 8 },
      { icon: '🍞', label: 'Bake', title: 'Bake or rest', text: 'Bake with it at its peak, or feed again for tomorrow.', action: 'Baked ✓', hours: 4 },
      { icon: '❄️', label: 'Rest', title: 'Resting', text: 'In the fridge it can wait a week between feeds.', action: 'Wake it up', hours: 24 },
    ],
    good: ['Bubbles everywhere, domed top', 'Smells like yogurt or green apple', 'Floats in water at peak'],
    bad: ['Pink or orange streaks', 'Fuzzy mold on top', 'Flat and acetone-smelling even after feeding'],
  },
};
