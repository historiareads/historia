import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV === 'development') return NextResponse.next();

  return new NextResponse(null, { status: 404 });
}

export const config = {
  matcher: ['/dev/:path*'],
};