import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { uploadsDir } from '../../../lib/db.js';

export const dynamic = 'force-dynamic';

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

// POST /api/photos — multipart form with one `photo` file. Stored next to
// the database (data/uploads) so it survives in the Docker volume.
export async function POST(request) {
  const form = await request.formData();
  const file = form.get('photo');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No photo file received.' }, { status: 400 });
  }
  const ext = ALLOWED[file.type];
  if (!ext) return NextResponse.json({ error: 'Use a JPG, PNG, WebP or GIF photo.' }, { status: 400 });
  if (file.size > 12 * 1024 * 1024) {
    return NextResponse.json({ error: 'Photo is larger than 12 MB.' }, { status: 400 });
  }
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadsDir(), name), bytes);
  return NextResponse.json({ url: `/api/photos/${name}` });
}
