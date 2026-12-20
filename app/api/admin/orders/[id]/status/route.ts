import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getAdmin } from '@/lib/session';

export const runtime = 'nodejs';

const schema = z.object({
  status: z.enum(['pending', 'confirmed', 'preparing', 'on_delivery', 'completed']),
  estimated_prep_minutes: z.string().trim().optional(),
});

type Params = { params: Promise<{ id: string }> };

function back(request: Request, params: Record<string, string>) {
  const url = new URL(request.headers.get('referer') ?? 'http://localhost:3000/admin/pesanan');

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  return NextResponse.redirect(url);
}

export async function POST(request: Request, { params }: Params) {
  if (!(await getAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return back(request, { error: 'Pesanan tidak ditemukan.' });
  }

  const orderId = BigInt(id);
  const order = await prisma.orders.findUnique({ where: { id: orderId } });

  if (!order) {
    return back(request, { error: 'Pesanan tidak ditemukan.' });
  }

  if (order.status === 'completed') {
    return back(request, { error: 'Pesanan yang sudah selesai tidak dapat diubah.' });
  }

  const form = await request.formData();
  const parsed = schema.safeParse({
    status: form.get('status'),
    estimated_prep_minutes: form.get('estimated_prep_minutes')?.toString() ?? '',
  });

  if (!parsed.success) {
    return back(request, { error: 'Status pesanan tidak valid.' });
  }

  const needsEstimate = ['confirmed', 'preparing'].includes(parsed.data.status);
  const rawEstimate = parsed.data.estimated_prep_minutes ?? '';
  const estimate = rawEstimate === '' ? null : Number(rawEstimate);

  if (needsEstimate && (estimate === null || !Number.isInteger(estimate) || estimate < 1 || estimate > 180)) {
    return back(request, { error: 'Estimasi penyiapan wajib diisi saat pesanan dikonfirmasi atau disiapkan.' });
  }

  await prisma.orders.update({
    where: { id: orderId },
    data: {
      status: parsed.data.status,
      ...(estimate !== null ? { estimated_prep_minutes: estimate } : {}),
    },
  });

  return back(request, { success: '1' });
}
