import { listRecipes, allNodes } from '../lib/db.js';
import { searchNodes } from '../lib/search.js';
import NodeCard, { Tree } from '../components/NodeCard.js';
import AuthPanel from '../components/AuthPanel.js';
import RecentRecipes from '../components/RecentRecipes.js';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const q = params?.q || '';
  const recipes = listRecipes();
  const nodes = allNodes();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const results = q ? searchNodes(nodes, q) : null;

  return (
    <div>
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

      {!results && <RecentRecipes />}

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

      {!results && <h2>All recipes</h2>}
      {!results && recipes.map((recipe) => (
        <section key={recipe.id}>
          <h2>{recipe.title}</h2>
          <p className="muted">{recipe.description}</p>
          <Tree nodes={recipe.nodes} />
        </section>
      ))}

      <AuthPanel />
    </div>
  );
}
