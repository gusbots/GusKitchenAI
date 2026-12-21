import RecipeForm from '../../components/RecipeForm.js';

export default function NewRecipePage() {
  return (
    <div>
      <h2>Add a recipe</h2>
      <p className="muted">This becomes a main recipe. Branches (variations) grow from it later.</p>
      <RecipeForm mode="recipe" />
    </div>
  );
}
