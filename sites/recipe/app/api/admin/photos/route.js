import { NextResponse } from 'next/server';
import { listPhotoCleanup, deleteOrphanPhoto, relinkOrphanPhoto, allNodes } from '../../../../lib/db.js';

export const dynamic = 'force-dynamic';

// Orphan photo cleanup. NOTE: like Add/Edit, this has no sign-in yet
// (Cloudflare Access / login is a separate pending item) — it only ever
// touches photos no recipe references, and re-checks before deleting.

// GET /api/admin/photos — photos grouped as linked / duplicates of a
// linked photo / truly unlinked, plus versions available to relink to
export async function GET() {
  const { linked, duplicates, orphans } = listPhotoCleanup();
  return NextResponse.json({
    linked,
    duplicates,
    orphans,
    nodes: allNodes().map((n) => ({ id: n.id, name: n.name, recipe_title: n.recipe_title, photo: n.photo || null })),
  });
}

// DELETE /api/admin/photos { file } — delete one unlinked upload
export async function DELETE(request) {
  const body = await request.json().catch(() => ({}));
  const result = deleteOrphanPhoto(body.file);
  if (result.error) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result);
}

// POST /api/admin/photos { file, nodeId } — relink an orphan to a version
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const result = relinkOrphanPhoto(body.file, body.nodeId);
  if (result.error) return NextResponse.json(result, { status: 400 });
  return NextResponse.json({ node: { id: result.node.id, name: result.node.name, photo: result.node.photo } });
}
