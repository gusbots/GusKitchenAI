import { NextResponse } from 'next/server';
import { allNodes } from '../../../lib/db.js';

export const dynamic = 'force-dynamic';

// GET /api/nodes — every version (main + branches) across all recipes.
// This is the flat list future front ends (Alexa, TV app, mobile) can sync.
export async function GET() {
  return NextResponse.json({ nodes: allNodes() });
}
