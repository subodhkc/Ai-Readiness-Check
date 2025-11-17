import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from './lib/next-auth';

/**
 * Middleware for route protection and email verification enforcement
 *
 * Protected routes require authentication
 * Feature routes require email verification
 */

const publicRoutes = [
  '/',
  '/signin',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/privacy',
  '/terms',
];

const featureRoutes = [
  '/assessments',
  '/dashboard',
  '/account',
  '/subscription',
];

export default auth(async function middleware(req: NextRequest) {
  const session = await auth();
  const { pathname } = req.nextUrl;

  // Allow public routes
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Allow API routes (they have their own auth)
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Require authentication for all other routes
  if (!session?.user) {
    const signInUrl = new URL('/signin', req.url);
    signInUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Enforce email verification for feature routes
  if (featureRoutes.some((route) => pathname.startsWith(route))) {
    if (!session.user.isEmailVerified) {
      const verifyUrl = new URL('/verify-email-required', req.url);
      return NextResponse.redirect(verifyUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
