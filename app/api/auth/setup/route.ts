import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/db';

export const runtime = 'nodejs';

const schema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: 'Periksa kembali data admin.' }, { status: 422 });
  }

  const existing = await prisma.users.count();

  if (existing > 0) {
    return NextResponse.json({ error: 'Akun admin sudah dibuat.' }, { status: 409 });
  }

  const now = new Date();

  await prisma.users.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: await bcrypt.hash(parsed.data.password, 12),
      created_at: now,
      updated_at: now,
    },
  });

  return NextResponse.json({ ok: true });
}
