import { randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getAdmin } from '@/lib/session';
import { sendVerificationCode } from '@/lib/mail';

export const runtime = 'nodejs';

const schema = z.object({
  new_email: z.string().trim().toLowerCase().email(),
  current_password: z.string().min(1),
});

export async function POST(request: Request) {
  const admin = await getAdmin();

  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: 'Email baru tidak valid.' }, { status: 422 });
  }

  if (parsed.data.new_email === admin.email) {
    return NextResponse.json({ error: 'Email baru sama dengan email saat ini.' }, { status: 422 });
  }

  const existing = await prisma.users.findUnique({ where: { email: parsed.data.new_email } });

  if (existing) {
    return NextResponse.json({ error: 'Email sudah dipakai akun lain.' }, { status: 422 });
  }

  const valid = await bcrypt.compare(parsed.data.current_password, admin.password);

  if (!valid) {
    return NextResponse.json({ error: 'Kata sandi lama tidak benar.' }, { status: 401 });
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const now = new Date();

  await prisma.admin_password_reset_codes.create({
    data: {
      email: parsed.data.new_email,
      code_hash: await bcrypt.hash(code, 10),
      attempts: 0,
      expires_at: new Date(now.getTime() + 10 * 60 * 1000),
      created_at: now,
      updated_at: now,
    },
  });

  try {
    await sendVerificationCode(parsed.data.new_email, code);
  } catch (error) {
    const smtpError = error as { code?: string; message?: string };
    console.error('SMTP error email baru:', smtpError.code ?? smtpError.message);
    return NextResponse.json({ error: 'Gagal mengirim kode ke email baru.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}