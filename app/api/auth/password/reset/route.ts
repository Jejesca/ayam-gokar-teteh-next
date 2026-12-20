import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/db';

export const runtime = 'nodejs';

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  code: z.string().regex(/^\d{6}$/),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: 'Periksa kembali kode dan kata sandi.' }, { status: 422 });
  }

  const now = new Date();
  const record = await prisma.admin_password_reset_codes.findFirst({
    where: { email: parsed.data.email, consumed_at: null },
    orderBy: { created_at: 'desc' },
  });

  if (!record || !record.expires_at || record.expires_at < now || record.attempts >= 5) {
    return NextResponse.json({ error: 'Kode tidak valid atau sudah kedaluwarsa.' }, { status: 422 });
  }

  const valid = await bcrypt.compare(parsed.data.code, record.code_hash);

  if (!valid) {
    await prisma.admin_password_reset_codes.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 }, updated_at: now },
    });

    return NextResponse.json({ error: 'Kode salah.' }, { status: 422 });
  }

  const user = await prisma.users.findUnique({ where: { email: parsed.data.email } });

  if (!user) {
    return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 422 });
  }

  await prisma.$transaction([
    prisma.users.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(parsed.data.password, 12), updated_at: now },
    }),
    prisma.admin_password_reset_codes.update({
      where: { id: record.id },
      data: { consumed_at: now, updated_at: now },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
