import ComingSoon from '../../components/ComingSoon.js';
import { getSectionDb } from '../../lib/sections-db.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Drinks — coming soon' };

export default function DrinksPage() {
  getSectionDb('drinks'); // initializes data/drinks.db
  return (
    <ComingSoon
      title="Drinks"
      blurb="What you have on the shelf, and what you can make with it."
      ideas={[
        'Bottle & ingredient inventory',
        'Drinks you can make right now',
        'One ingredient away — shopping hints',
      ]}
    />
  );
}
