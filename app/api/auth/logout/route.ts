import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, isSecureCookie } from '@/lib/session';

export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL('/login', request.url), 303);

  response.cookies.set(ADMIN_COOKIE, '', {
    httpOnly: true,
    secure: isSecureCookie(),
    path: '/',
    maxAge: 0,
  });

  return response;
}
