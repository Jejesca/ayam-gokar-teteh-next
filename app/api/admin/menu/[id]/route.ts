import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { parseMenuForm } from '@/lib/menu-form';
import { getAdmin } from '@/lib/session';

export const runtime = 'nodejs';

type Params = { params: Promise<{ id: string }> };

function back(request: Request, id: string, error?: string) {
  const url = new URL(`/admin/menu/${id}/edit`, request.url);

  if (error) url.searchParams.set('error', error);
  else url.searchParams.set('success', '1');

  return NextResponse.redirect(url, 303);
}

export async function POST(request: Request, { params }: Params) {
  if (!(await getAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  if (!/^\d+$/.test(id)) return back(request, id, 'Menu tidak ditemukan.');

  const productId = BigInt(id);
  const existing = await prisma.products.findUnique({ where: { id: productId } });

  if (!existing) return back(request, id, 'Menu tidak ditemukan.');

  const parsed = await parseMenuForm(await request.formData());

  if ('error' in parsed) return back(request, id, parsed.error);

  await prisma.products.update({
    where: { id: productId },
    data: {
      name: parsed.input.name,
      category_id: parsed.input.categoryId,
      description: parsed.input.description,
      price: parsed.input.price,
      is_available: parsed.input.isAvailable,
      ...(parsed.input.image ? { image: parsed.input.image } : {}),
      updated_at: new Date(),
    },
  });

  return back(request, id);
}