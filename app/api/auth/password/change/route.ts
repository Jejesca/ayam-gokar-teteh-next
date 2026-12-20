import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getAdmin } from '@/lib/session';

export const runtime = 'nodejs';

const schema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8),
});

export async function POST(request: Request) {
  const admin = await getAdmin();

  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: 'Kata sandi baru minimal 8 karakter.' }, { status: 422 });
  }

  const valid = await bcrypt.compare(parsed.data.current_password, admin.password);

  if (!valid) {
    return NextResponse.json({ error: 'Kata sandi lama tidak benar.' }, { status: 401 });
  }

  await prisma.users.update({
    where: { id: admin.id },
    data: {
      password: await bcrypt.hash(parsed.data.new_password, 12),
      updated_at: new Date(),
    },
  });

  return NextResponse.json({ ok: true });
}