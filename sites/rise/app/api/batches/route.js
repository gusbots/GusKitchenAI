import { listBatches, createBatch, actBatch, deleteBatch } from '../../../lib/db.js';
export const dynamic = 'force-dynamic';
export async function GET() { return Response.json({ batches: listBatches() }); }
export async function POST(req) {
  const { preset, name } = await req.json();
  const batch = createBatch(preset, name);
  if (!batch) return Response.json({ error: 'unknown preset' }, { status: 400 });
  return Response.json({ batch });
}
export async function PATCH(req) {
  const { id } = await req.json();
  const batch = actBatch(Number(id));
  if (!batch) return Response.json({ error: 'not found' }, { status: 404 });
  return Response.json({ batch });
}
export async function DELETE(req) {
  const id = new URL(req.url).searchParams.get('id');
  deleteBatch(Number(id));
  return Response.json({ ok: true });
}
