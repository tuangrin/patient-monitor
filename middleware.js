import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request) {
  const token = request.cookies.get('token')?.value;

  const { pathname } = request.nextUrl;

  const isLoginPage = pathname.startsWith('/login');
  const isMonitorPage = pathname.startsWith('/monitor');
  if (!token) {
    if (isMonitorPage) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  try {
    const secretValue = process.env.JOSE_SECRET;
    if (!secretValue) throw new Error('JWT_SECRET missing');

    const secret = new TextEncoder().encode(secretValue);

    await jwtVerify(token, secret);
    if (isLoginPage) {
      return NextResponse.redirect(new URL('/monitor', request.url));
    }

    return NextResponse.next();
  } catch (err) {
    if (isMonitorPage) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/monitor/:path*', '/login'],
};
