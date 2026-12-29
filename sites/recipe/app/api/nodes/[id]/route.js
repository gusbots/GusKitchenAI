import { NextResponse } from 'next/server';
import { getNode, diffIngredients } from '../../../../lib/db.js';
import { cleanCategory } from '../../../../lib/categories.js';

export const dynamic = 'force-dynamic';

// GET /api/nodes/:id — one version, with parent, children and ingredient diff
export async function GET(_request, { params }) {
  const { id } = await params;
  const node = getNode(Number(id));
  if (!node) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const changes = node.parent ? diffIngredients(node, node.parent) : [];
  return NextResponse.json({ node, changes });
}

// PATCH /api/nodes/:id — edit this version in place (name, description,
// note, verdict, rating, labels, ingredients, steps, photo).
export async function PATCH(request, { params }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const { updateNode } = await import('../../../../lib/db.js');
  if (body.category !== undefined) body.category = cleanCategory(body.category);
  if (body.photo !== undefined && body.photo !== null && typeof body.photo !== 'string') delete body.photo;
  const node = updateNode(Number(id), body);
  if (!node) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json({ node });
}
