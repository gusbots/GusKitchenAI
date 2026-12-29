import ComingSoon from '../../components/ComingSoon.js';
import { getSectionDb } from '../../lib/sections-db.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Bread — coming soon' };

export default function BreadPage() {
  getSectionDb('bread'); // initializes data/bread.db
  return (
    <ComingSoon
      title="Bread"
      blurb="Mix, rise, shape, bake — timed steps with icons, like Rise."
      ideas={[
        'Bread recipes with rise & bake timers',
        'Starter feeding (lives in Rise for now)',
        'Bake diary — what worked, what did not',
      ]}
    />
  );
}
