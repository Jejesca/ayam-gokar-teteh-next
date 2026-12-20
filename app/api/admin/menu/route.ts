import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { parseMenuForm } from '@/lib/menu-form';
import { getAdmin } from '@/lib/session';

export const runtime = 'nodejs';

function back(request: Request, error?: string) {
  const url = new URL('/admin/menu', request.url);

  if (error) url.searchParams.set('error', error);
  else url.searchParams.set('success', '1');

  return NextResponse.redirect(url, 303);
}

export async function POST(request: Request) {
  if (!(await getAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = await parseMenuForm(await request.formData());

  if ('error' in parsed) return back(request, parsed.error);

  const now = new Date();

  await prisma.products.create({
    data: {
      name: parsed.input.name,
      category_id: parsed.input.categoryId,
      description: parsed.input.description,
      price: parsed.input.price,
      image: parsed.input.image,
      is_available: parsed.input.isAvailable,
      stock: 0,
      created_at: now,
      updated_at: now,
    },
  });

  return back(request);
}