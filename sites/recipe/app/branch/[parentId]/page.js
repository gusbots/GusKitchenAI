import { notFound } from 'next/navigation';
import { getNode } from '../../../lib/db.js';
import RecipeForm from '../../../components/RecipeForm.js';

export const dynamic = 'force-dynamic';

export default async function BranchPage({ params }) {
  const { parentId } = await params;
  const parent = getNode(Number(parentId));
  if (!parent) notFound();
  const { recipe, parent: _p, children: _c, ...plain } = parent;
  return (
    <div>
      <h2>Branch “{parent.name}”</h2>
      <p className="muted">
        Ingredients, steps and dietary labels start as a copy of the parent.
        Change only what you changed in the kitchen — the diff is recorded automatically.
      </p>
      <RecipeForm mode="branch" parent={plain} />
    </div>
  );
}
