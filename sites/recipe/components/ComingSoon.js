// Placeholder section page (Drinks, Bread). The section already has its
// own database file; the real features land here later.
export default function ComingSoon({ title, blurb, ideas }) {
  return (
    <div className="section-soon">
      <h1>{title}</h1>
      <p className="section-soon-blurb">{blurb}</p>
      <p className="muted">Coming soon — this section already has its own database, ready for:</p>
      <ul>
        {ideas.map((idea) => <li key={idea}>{idea}</li>)}
      </ul>
      <p><a href="/">← Back to Recipes</a>{' · '}<a href="/rise">Rise</a></p>
    </div>
  );
}
