import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function proxy(request: NextRequest) {
  
  // COLLECT THE PATHNAME AND COLLECT THE COOKIES IF A USER IS LOGGED IN
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get('jwt')?.value;

  // 1. CHECK IF THE CLICKED ROUTE MATCHES ANY OF THE MENTIONED ROUTES
  const authRoutes = ['/login', '/register', '/forgot-password'];
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // IF IT MATCHES AND TOKEN IS PRESENT TAKE THE USER BACK TO HOME
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 2. IF ROUTE MATCHES ANY OF THIS SAY YES NO IF NOT
  const protectedRoutes = ['/me', '/profile', '/dashboard', '/checkout']
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  // IF TOKEN IS ABSENT AND YOU TRY TO GO TO ANY OF THIS ROUTES TAKE VISITOR TO LOGIN
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. IF A USER HIT THE ADMIN ROUTES
  const adminRoutes = ['/dashboard'];
  const isAdminRoute = adminRoutes.some((route) => pathname.startsWith(route));

  if (isAdminRoute) {
    // EVERYTHING FROM HERE RUNS WHEN YOU USE THE /DASHBOARD MOVING FORWARD

    // GO TO LOGIN IF YOU ARE NOT LOGGED IN
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // 
    try {
      // GET THE LOGGED IN USER ID USING TOKEN
      const secret = new TextEncoder().encode(process.env.JWT_SECRET)
      const { payload } = await jwtVerify(token, secret)

      // IF THE USER IS NOT AN ADMIN TELL TAKE THEM TO UNAUTHORIZED PAGE
      if (payload.role !== 'admin') {
        return NextResponse.redirect(new URL('/unauthorized', request.url))
      }
    } catch (error) {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/register', '/forgot-password', '/me', '/profile/:path*', '/dashboard/:path*'],
};