import { NextResponse } from 'next/server';
import { allNodes } from '../../../lib/db.js';
import { searchNodes } from '../../../lib/search.js';

export const dynamic = 'force-dynamic';

// GET /api/search?q=waffles+with+plant+based+milk
// Searches main recipes AND branches. Returns fitting versions first
// (ranked, with why-it-matches), then close-but-not-fitting ones.
export async function GET(request) {
  const q = new URL(request.url).searchParams.get('q') || '';
  const { fitting, close } = searchNodes(allNodes(), q);
  const shape = ({ node, why, score }) => ({ node, why, score: Math.round(score * 100) / 100 });
  return NextResponse.json({ query: q, fitting: fitting.map(shape), close: close.map(shape) });
}
