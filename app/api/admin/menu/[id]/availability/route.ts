import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdmin } from '@/lib/session';

export const runtime = 'nodejs';

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  if (!(await getAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  if (/^\d+$/.test(id)) {
    const productId = BigInt(id);
    const product = await prisma.products.findUnique({ where: { id: productId } });

    if (product) {
      await prisma.products.update({
        where: { id: productId },
        data: { is_available: !product.is_available, updated_at: new Date() },
      });
    }
  }

  return NextResponse.redirect(new URL('/admin/menu', request.headers.get('referer') ?? 'http://localhost:3000/admin/menu'));
}
