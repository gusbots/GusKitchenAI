import { NextResponse } from 'next/server';
import { listRecipes, createRecipe } from '../../../lib/db.js';
import { DIETARY_LABELS } from '../../../lib/seed-data.js';
import { cleanCategory } from '../../../lib/categories.js';

export const dynamic = 'force-dynamic';

// GET /api/recipes — all recipes with their full branch trees
export async function GET() {
  return NextResponse.json({ recipes: listRecipes() });
}

// POST /api/recipes — create a main recipe
// Body: { title, description?, category?, labels?, ingredients?, steps?, photo? }
export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body?.title?.trim()) {
    return NextResponse.json({ error: 'title is required' }, { status: 400 });
  }
  const labels = (body.labels || []).filter((l) => DIETARY_LABELS.includes(l));
  const node = createRecipe({
    title: body.title.trim(),
    description: body.description || '',
    category: cleanCategory(body.category),
    photo: typeof body.photo === 'string' ? body.photo : null,
    labels,
    ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
    steps: Array.isArray(body.steps) ? body.steps : [],
  });
  return NextResponse.json({ node }, { status: 201 });
}
