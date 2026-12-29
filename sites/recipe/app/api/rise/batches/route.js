import { listBatches, createBatch, actBatch, renameBatch, deleteBatch, undoBatch, noteBatch } from '../../../../lib/rise/db.js';
export const dynamic = 'force-dynamic';
export async function GET() { return Response.json({ batches: listBatches() }); }
export async function POST(req) {
  const { preset, name } = await req.json();
  const batch = createBatch(preset, name);
  if (!batch) return Response.json({ error: 'unknown preset' }, { status: 400 });
  return Response.json({ batch });
}
export async function PATCH(req) {
  const body = await req.json();
  const batch = body.name !== undefined ? renameBatch(Number(body.id), body.name)
    : body.undo ? undoBatch(Number(body.id))
    : body.note !== undefined ? noteBatch(Number(body.id), body.note)
    : actBatch(Number(body.id));
  if (!batch) return Response.json({ error: 'not found' }, { status: 404 });
  return Response.json({ batch });
}
export async function DELETE(req) {
  const id = new URL(req.url).searchParams.get('id');
  deleteBatch(Number(id));
  return Response.json({ ok: true });
}
