import {
  listShopping, addFromRecipe, addAllFromRecipe, addManual, toggleItem,
  deleteItem, clearChecked, unlinkSource, setAmount, resetAmount,
  setCategory, moveCategory,
} from '../../../lib/shopping-db.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(listShopping());
}

export async function POST(req) {
  const body = await req.json();
  if (body.action === 'add' && body.ingredient) {
    return Response.json(addFromRecipe(body));
  }
  if (body.action === 'addAll' && Array.isArray(body.ingredients)) {
    return Response.json(addAllFromRecipe(body));
  }
  if (body.action === 'manual' && body.name) {
    return Response.json(addManual(body));
  }
  return Response.json({ error: 'unknown action' }, { status: 400 });
}

export async function PATCH(req) {
  const body = await req.json();
  const id = Number(body.id);
  switch (body.action) {
    case 'toggle': return Response.json(toggleItem(id, body.checked));
    case 'setAmount': return Response.json(setAmount(id, body.amount));
    case 'resetAmount': return Response.json(resetAmount(id));
    case 'setCategory': return Response.json(setCategory(id, body.category));
    case 'unlink': return Response.json(unlinkSource(Number(body.sourceId)));
    case 'moveCategory': return Response.json(moveCategory(body.category, Number(body.dir)));
    case 'clearChecked': return Response.json(clearChecked());
    default: return Response.json({ error: 'unknown action' }, { status: 400 });
  }
}

export async function DELETE(req) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  return Response.json(deleteItem(id));
}
