import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, isSecureCookie } from '@/lib/session';

export async function POST() {
  const response = NextResponse.json({ ok: true });

  response.cookies.set(ADMIN_COOKIE, '', {
    httpOnly: true,
    secure: isSecureCookie(),
    path: '/',
    maxAge: 0,
  });

  return response;
}
