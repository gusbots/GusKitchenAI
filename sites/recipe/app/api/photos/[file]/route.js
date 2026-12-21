import fs from 'fs';
import path from 'path';
import { uploadsDir } from '../../../../lib/db.js';

export const dynamic = 'force-dynamic';

const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };

// GET /api/photos/:file — serve an uploaded recipe photo.
export async function GET(request, { params }) {
  const { file } = await params;
  const safe = path.basename(file);
  const type = TYPES[path.extname(safe).toLowerCase()];
  if (!type) return new Response('Not found', { status: 404 });
  const full = path.join(uploadsDir(), safe);
  if (!fs.existsSync(full)) return new Response('Not found', { status: 404 });
  return new Response(fs.readFileSync(full), {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
