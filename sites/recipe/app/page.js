import { listRecipes, allNodes } from '../lib/db.js';
import { searchNodes } from '../lib/search.js';
import { CATEGORIES } from '../lib/categories.js';
import NodeCard from '../components/NodeCard.js';
import AuthPanel from '../components/AuthPanel.js';
import RecentRecipes from '../components/RecentRecipes.js';

export const dynamic = 'force-dynamic';

// Home: search first, then recently opened (up to 6), then categories
// at the bottom to browse by. ?category=X shows that category's recipes.
export default async function Home({ searchParams }) {
  const params = await searchParams;
  const q = params?.q || '';
  const category = params?.category || '';
  const recipes = listRecipes();
  const nodes = allNodes();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const results = q ? searchNodes(nodes, q) : null;

  const mains = recipes
    .map((r) => ({ recipe: r, main: r.nodes.find((n) => n.is_main) || r.nodes[0] }))
    .filter((x) => x.main);
  const categoryNames = [
    ...CATEGORIES.filter((c) => mains.some((x) => x.recipe.category === c)),
    ...[...new Set(mains.map((x) => x.recipe.category).filter(Boolean))]
      .filter((c) => !CATEGORIES.includes(c)).sort(),
  ];
  const uncategorized = mains.filter((x) => !x.recipe.category);
  const inCategory = category
    ? mains.filter((x) => (x.recipe.category || '') === category)
    : [];

  return (
    <div>
      <div className="home-head">
        <h1>Recipes</h1>
        <a className="button home-add" href="/new">+ Add recipe</a>
      </div>
      <form className="search-form" action="/" method="get" role="search">
        <input
          type="search" name="q" defaultValue={q}
          placeholder='Try "waffles with plant based milk", "vegan waffles", "waffles no egg"'
          aria-label="Search recipes and branches"
        />
        <button type="submit">Search</button>
      </form>
      <p className="muted">
        Quick tries:{' '}
        <a href="/?q=waffles+with+plant+based+milk">waffles with plant based milk</a>{' · '}
        <a href="/?q=vegan+waffles">vegan waffles</a>{' · '}
        <a href="/?q=waffles+no+egg">waffles no egg</a>{' · '}
        <a href="/?q=better+waffles">better waffles</a>
      </p>

      {!results && !category && <RecentRecipes />}

      {results && (
        <section>
          <h2>Results for “{q}”</h2>
          {results.fitting.length === 0 && <p>No version fits exactly. Closest ones are below.</p>}
          {results.fitting.map(({ node, why }) => (
            <NodeCard key={node.id} node={node} parent={byId.get(node.parent_id)} why={why} />
          ))}
          {results.close.length > 0 && (
            <>
              <h3>Close, but doesn&apos;t fit</h3>
              {results.close.map(({ node, why }) => (
                <NodeCard key={node.id} node={node} parent={byId.get(node.parent_id)} why={why} />
              ))}
            </>
          )}
          <p><a href="/">Clear search</a></p>
        </section>
      )}

      {category && !results && (
        <section aria-label={`Category ${category}`}>
          <h2>{category}</h2>
          {inCategory.length === 0 && <p className="muted">No recipes in this category yet.</p>}
          <div className="recent-grid">
            {inCategory.map(({ recipe, main }) => (
              <a key={main.id} className="recent-card" href={`/recipe/${main.id}`}>
                {main.photo
                  ? <img src={main.photo} alt="" className="recent-photo" />
                  : <span className="recent-photo recent-photo-empty" aria-hidden="true">{recipe.title.slice(0, 1)}</span>}
                <span className="recent-name">{recipe.title}</span>
                <span className="muted">{recipe.nodes.length} version{recipe.nodes.length === 1 ? '' : 's'}</span>
              </a>
            ))}
          </div>
          <p><a href="/">← All categories</a></p>
        </section>
      )}

      {!results && !category && (
        <section aria-label="Categories" className="categories">
          <h2>Browse by category</h2>
          <div className="categories-grid">
          {categoryNames.length === 0 && uncategorized.length === 0 && (
            <p className="muted">No recipes yet — add the first one.</p>
          )}
          {categoryNames.map((name) => {
            const items = mains.filter((x) => x.recipe.category === name);
            return (
              <div key={name} className="category-block">
                <h3>
                  <a href={`/?category=${encodeURIComponent(name)}`}>{name}</a>{' '}
                  <span className="muted">({items.length})</span>
                </h3>
                <div className="recent-grid">
                  {items.map(({ recipe, main }) => (
                    <a key={main.id} className="recent-card" href={`/recipe/${main.id}`}>
                      {main.photo
                        ? <img src={main.photo} alt="" className="recent-photo" />
                        : <span className="recent-photo recent-photo-empty" aria-hidden="true">{recipe.title.slice(0, 1)}</span>}
                      <span className="recent-name">{recipe.title}</span>
                      <span className="muted">{recipe.nodes.length} version{recipe.nodes.length === 1 ? '' : 's'}</span>
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
          {uncategorized.length > 0 && (
            <div className="category-block uncategorized">
              <h3>No category yet <span className="muted">({uncategorized.length})</span></h3>
              <p className="muted">Open a recipe and Edit it to set its category.</p>
              <div className="recent-grid">
                {uncategorized.map(({ recipe, main }) => (
                  <a key={main.id} className="recent-card" href={`/recipe/${main.id}`}>
                    {main.photo
                      ? <img src={main.photo} alt="" className="recent-photo" />
                      : <span className="recent-photo recent-photo-empty" aria-hidden="true">{recipe.title.slice(0, 1)}</span>}
                    <span className="recent-name">{recipe.title}</span>
                    <span className="muted">{recipe.nodes.length} version{recipe.nodes.length === 1 ? '' : 's'}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
          </div>
        </section>
      )}

      <AuthPanel />
    </div>
  );
}
