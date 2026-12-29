import { notFound } from 'next/navigation';
import { getNode } from '../../../lib/db.js';
import RecipeForm from '../../../components/RecipeForm.js';

export const dynamic = 'force-dynamic';

// Edit this version in place — name, description, reason, note, verdict,
// rating, labels, ingredients, process and photo. History/branches untouched.
export default async function EditPage({ params }) {
  const { id } = await params;
  const node = getNode(Number(id));
  if (!node) notFound();
  // Strip nested DB rows before handing to the client form (same as branch
  // page), but keep the recipe-level description so the form can edit it.
  const { recipe, parent: _p, children: _c, ...rest } = node;
  const plain = { ...rest, description: recipe?.description || '', category: recipe?.category || '' };
  return (
    <div>
      <h2>Edit: {node.name}</h2>
      <p className="muted">
        Changes save to this version only. To keep the old one and compare,
        use <a href={`/branch/${node.id}`}>Branch this recipe</a> instead.
      </p>
      <RecipeForm mode="edit" node={plain} />
    </div>
  );
}
