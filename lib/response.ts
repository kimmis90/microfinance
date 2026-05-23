import { NextResponse } from 'next/server';

export function ok(data: unknown) {
  return NextResponse.json({ success: true, data });
}

export function badRequest(error: unknown, status = 400) {
  return NextResponse.json({ success: false, error }, { status });
}

export function unauthorized(message = 'Unauthorized') {
  return NextResponse.json({ success: false, error: message }, { status: 401 });
}

export function serverError(message = 'Internal server error') {
  return NextResponse.json({ success: false, error: message }, { status: 500 });
}
