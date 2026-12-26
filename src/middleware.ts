import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const userAgent = request.headers.get('user-agent') || '';
  
  // Block known scrapers
  if (/python-requests|curl|wget/i.test(userAgent)) {
    return new NextResponse('Access Denied', { status: 403 });
  }

  // Add cache headers for marketplace
  if (request.nextUrl.pathname.startsWith('/marketplace')) {
    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/marketplace/:path*', '/api/:path*'],
};
