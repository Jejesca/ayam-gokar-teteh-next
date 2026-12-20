import { randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { sendResetCode } from '@/lib/mail';

export const runtime = 'nodejs';

const schema = z.object({ email: z.string().trim().toLowerCase().email() });

const message = 'Kalau email terdaftar, kode pemulihan sudah dikirim.';

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ message }, { status: 200 });
  }

  const user = await prisma.users.findUnique({ where: { email: parsed.data.email } });

  if (!user) return NextResponse.json({ message });

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const now = new Date();

  await prisma.admin_password_reset_codes.create({
    data: {
      email: user.email,
      code_hash: await bcrypt.hash(code, 10),
      attempts: 0,
      expires_at: new Date(now.getTime() + 10 * 60 * 1000),
      created_at: now,
      updated_at: now,
    },
  });

  try {
    await sendResetCode(user.email, code);
  } catch (error) {
    const smtpError = error as { code?: string; message?: string };
    console.error('SMTP error pemulihan:', smtpError.code ?? smtpError.message);
    console.error('Gagal mengirim email pemulihan.');
  }

  return NextResponse.json({ message });
}
