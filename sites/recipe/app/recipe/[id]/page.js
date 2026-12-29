import { notFound } from 'next/navigation';
import { getNode, diffIngredients } from '../../../lib/db.js';
import { RecordRecent } from '../../../components/RecentRecipes.js';
import IngredientList from '../../../components/IngredientList.js';
import NodeCard, { Badges, Verdict } from '../../../components/NodeCard.js';

export const dynamic = 'force-dynamic';

// Clean recipe page: photo/banner area, ingredients and process always in
// the same place. No story before the recipe, no pop-ups.
export default async function RecipePage({ params }) {
  const { id } = await params;
  const node = getNode(Number(id));
  if (!node) notFound();
  const changes = node.parent ? diffIngredients(node, node.parent) : [];

  return (
    <div>
      <RecordRecent id={node.id} />
      <div className="recipe-head">
        <div className="recipe-head-text">
      <h2>{node.name}</h2>
      {node.is_main && node.recipe?.description && (
        <p className="muted">{node.recipe.description}</p>
      )}
      <div>
        <Verdict node={node} />
        {node.rating ? <span> · ★ {node.rating}/5</span> : null}
        {node.parent
          ? <span className="muted"> · branch of <a href={`/recipe/${node.parent.id}`}>{node.parent.name}</a></span>
          : <span className="muted"> · main recipe</span>}
      </div>
      {node.recipe?.category && (
        <p><a className="badge category-badge" href={`/?category=${encodeURIComponent(node.recipe.category)}`}>{node.recipe.category}</a></p>
      )}
      <Badges labels={node.labels} />
      {node.reason && <p className="muted">Why this version exists: {node.reason}</p>}
      {node.note && <p>{node.note}</p>}
        </div>
        {node.photo && <img src={node.photo} alt={node.name} className="recipe-photo" />}
      </div>
      {changes.length > 0 && (
        <div className="card">
          <strong>What changed from the parent</strong>
          <ul className="diff">{changes.map((c, i) => <li key={i}>{c.text}</li>)}</ul>
        </div>
      )}

      <p>
        <a className="button" href={`/cook/${node.id}`}>Start cooking</a>{' '}
        <a className="button secondary" href={`/branch/${node.id}`}>Branch this recipe</a>{' '}
        <a className="button secondary" href={`/edit/${node.id}`}>Edit</a>
      </p>

      <div className="recipe-layout">
        <section className="card ingredients-card" aria-label="Ingredients">
          <h3>Ingredients</h3>
          <p className="muted ingredients-hint">Tap an amount to change its unit. Tap an ingredient name to add it to the shopping list.</p>
          <IngredientList ingredients={node.ingredients} recipeId={node.id} recipeName={node.name} />
        </section>
        <section className="card" aria-label="Process">
          <h3>Process</h3>
          <ol className="steps">
            {node.steps.map((s, i) => <li key={i}>{s.text}</li>)}
          </ol>
        </section>
      </div>

      {node.children.length > 0 && (
        <section>
          <h3>Branches of this version</h3>
          <div className="branch-grid">
            {node.children.map((child) => <NodeCard key={child.id} node={child} parent={node} />)}
          </div>
        </section>
      )}
    </div>
  );
}
