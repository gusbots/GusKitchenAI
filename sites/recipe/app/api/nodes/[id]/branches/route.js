import { NextResponse } from 'next/server';
import { createBranch } from '../../../../../lib/db.js';
import { DIETARY_LABELS } from '../../../../../lib/seed-data.js';

export const dynamic = 'force-dynamic';

// POST /api/nodes/:id/branches — create a branch (variation) of a version.
// Body: { name, reason?, note?, verdict?: better|same|worse, rating?,
//         labels?, ingredients?, steps?, photo? }
// Omitted labels/ingredients/steps are inherited from the parent.
export async function POST(request, { params }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body?.name?.trim()) {
    return NextResponse.json({ error: 'name is required' }, { status: 400 });
  }
  if (body.verdict && !['better', 'same', 'worse'].includes(body.verdict)) {
    return NextResponse.json({ error: 'verdict must be better, same or worse' }, { status: 400 });
  }
  const node = createBranch(Number(id), {
    name: body.name.trim(),
    reason: body.reason || '',
    note: body.note || '',
    verdict: body.verdict || null,
    rating: body.rating ?? null,
    labels: body.labels ? body.labels.filter((l) => DIETARY_LABELS.includes(l)) : undefined,
    ingredients: Array.isArray(body.ingredients) ? body.ingredients : undefined,
    steps: Array.isArray(body.steps) ? body.steps : undefined,
    photo: typeof body.photo === 'string' ? body.photo : null,
  });
  if (!node) return NextResponse.json({ error: 'parent not found' }, { status: 404 });
  return NextResponse.json({ node }, { status: 201 });
}
