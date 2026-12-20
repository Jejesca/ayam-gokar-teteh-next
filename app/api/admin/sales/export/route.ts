import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { jakartaDayRange, jakartaDateString } from '@/lib/dates';
import { getAdmin } from '@/lib/session';

export const runtime = 'nodejs';

const schema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });

function cell(value: unknown): string {
  const text = String(value ?? '').replace(/"/g, '""');

  return `"${text}"`;
}

export async function GET(request: Request) {
  if (!(await getAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const parsed = schema.safeParse({ date: url.searchParams.get('date') ?? jakartaDateString() });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Tanggal tidak valid.' }, { status: 422 });
  }

  const date = parsed.data.date;
  const { start, end } = jakartaDayRange(date);

  const orders = await prisma.orders.findMany({
    where: { created_at: { gte: start, lt: end } },
    include: { order_details: true },
    orderBy: [{ daily_number: 'asc' }, { id: 'asc' }],
  });

  const rows = [
    ['No', 'Tanggal', 'Nomor', 'Pelanggan', 'WhatsApp', 'Alamat', 'Menu', 'Total', 'Status'],
    ...orders.map((order, index) => [
      index + 1,
      order.created_at?.toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).replace('T', ' ') ?? '',
      order.daily_number ?? Number(order.id),
      order.customer_name,
      order.phone,
      order.address,
      order.order_details.map((detail) => `${detail.product_name} x${detail.quantity}`).join('; '),
      Number(order.total_price),
      order.status,
    ]),
  ];

  const csv = `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=UTF-8',
      'Content-Disposition': `attachment; filename="penjualan-${date}.csv"`,
    },
  });
}
