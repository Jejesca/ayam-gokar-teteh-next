import { NextResponse, type NextRequest } from 'next/server';

const adminPaths = ['/admin', '/api/admin', '/login', '/setup-admin', '/lupa-sandi'];

export function proxy(request: NextRequest) {
  const adminDomain = (process.env.ADMIN_DOMAIN ?? '').trim();

  if (adminDomain === '') return NextResponse.next();

  const host = (request.headers.get('host') ?? '').split(':')[0];
  const path = request.nextUrl.pathname;
  const isAdmin = adminPaths.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));

  if (isAdmin) {
    return host === adminDomain ? NextResponse.next() : new Response('Not Found', { status: 404 });
  }

  let mainHost = '';

  try {
    mainHost = new URL(process.env.APP_URL ?? '').hostname;
  } catch {
    mainHost = '';
  }

  if (mainHost !== '' && host !== mainHost) {
    return new Response('Not Found', { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|storage).*)'],
};
