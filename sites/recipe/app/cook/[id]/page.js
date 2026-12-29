import { notFound } from 'next/navigation';
import { getNode } from '../../../lib/db.js';
import CookMode from '../../../components/CookMode.js';

export const dynamic = 'force-dynamic';

export default async function CookPage({ params }) {
  const { id } = await params;
  const node = getNode(Number(id));
  if (!node) notFound();
  const { recipe, parent, children, ...plain } = node;
  return <CookMode node={plain} category={recipe?.category || ''} />;
}
