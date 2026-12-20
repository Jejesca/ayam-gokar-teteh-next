import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { jakartaDayRange } from '@/lib/dates';
import { encodeHistory, HISTORY_COOKIE } from '@/lib/session';

export const runtime = 'nodejs';

const schema = z.object({
  items: z.array(z.object({
    id: z.string().regex(/^\d+$/),
    quantity: z.number().int().min(1).max(20),
  })).min(1).max(50),
  customer_name: z.string().trim().min(1).max(255),
  phone: z.string().trim().min(1).max(20),
  address: z.string().trim().min(1),
  notes: z.string().trim().max(1000).optional(),
});

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Periksa kembali data pesanan.' }, { status: 422 });
  }

  const requested = new Map<string, number>();

  for (const item of parsed.data.items) {
    const quantity = (requested.get(item.id) ?? 0) + item.quantity;

    if (quantity > 20) {
      return NextResponse.json({ error: 'Jumlah menu maksimal 20 per item.' }, { status: 422 });
    }

    requested.set(item.id, quantity);
  }

  const ids = [...requested.keys()].map(BigInt);

  const products = await prisma.products.findMany({
    where: { id: { in: ids }, is_available: true },
  });

  if (products.length !== ids.length) {
    return NextResponse.json({ error: 'Ada menu yang sedang tidak tersedia.' }, { status: 422 });
  }

  const byId = new Map(products.map((product) => [product.id, product]));
  const now = new Date();
  const { start, end } = jakartaDayRange();

  const last = await prisma.orders.findFirst({
    where: { created_at: { gte: start, lt: end } },
    orderBy: { daily_number: 'desc' },
    select: { daily_number: true },
  });

  const details = [...requested.entries()].map(([id, quantity]) => {
    const product = byId.get(BigInt(id))!;
    const price = Number(product.price);

    return {
      product_id: product.id,
      product_name: product.name,
      quantity,
      price,
      subtotal: price * quantity,
      created_at: now,
      updated_at: now,
    };
  });

  const total = details.reduce((sum, detail) => sum + detail.subtotal, 0);

  const order = await prisma.orders.create({
    data: {
      daily_number: (last?.daily_number ?? 0) + 1,
      customer_name: parsed.data.customer_name,
      phone: parsed.data.phone,
      address: parsed.data.address,
      notes: parsed.data.notes || null,
      total_price: total,
      status: 'pending',
      created_at: now,
      updated_at: now,
      order_details: { create: details },
    },
    select: { id: true },
  });

  const response = NextResponse.json({ ok: true, total });

  response.cookies.set(HISTORY_COOKIE, encodeHistory([order.id]), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
