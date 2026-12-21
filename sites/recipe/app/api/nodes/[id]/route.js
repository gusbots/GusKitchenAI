import { NextResponse } from 'next/server';
import { getNode, diffIngredients } from '../../../../lib/db.js';

export const dynamic = 'force-dynamic';

// GET /api/nodes/:id — one version, with parent, children and ingredient diff
export async function GET(_request, { params }) {
  const { id } = await params;
  const node = getNode(Number(id));
  if (!node) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const changes = node.parent ? diffIngredients(node, node.parent) : [];
  return NextResponse.json({ node, changes });
}
