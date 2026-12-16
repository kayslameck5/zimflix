import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth/viewer';
import { getWaitlistExportRows } from '@/lib/admin/waitlist';
import { csvCell } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function formulaSafe(value: unknown) {
  const text = value == null ? '' : String(value);
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function spreadsheetCell(value: unknown) {
  return csvCell(formulaSafe(value));
}

export async function GET(request: Request) {
  const viewer = await getViewer();

  if (!viewer.configured) {
    return NextResponse.json(
      { error: 'Admin authentication and service access are not configured.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  if (!viewer.user) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  if (!viewer.isAdmin) {
    return NextResponse.json(
      { error: 'Administrator access required.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const url = new URL(request.url);
  const query = url.searchParams.get('q')?.trim().slice(0, 80) || '';
  const interest = url.searchParams.get('interest')?.trim().slice(0, 120) || 'all';

  const result = await getWaitlistExportRows({ query, interest });
  if (result.unavailable) {
    return NextResponse.json(
      { error: result.error ?? 'The waitlist export could not be prepared.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  if (result.error) {
    return NextResponse.json(
      { error: result.error },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const header = ['email', 'name', 'interest', 'created_at'];
  const lines = [
    header.map(spreadsheetCell).join(','),
    ...result.data.map((row) =>
      [row.email, row.name ?? '', row.interest, row.created_at].map(spreadsheetCell).join(','),
    ),
  ];
  const csv = `\ufeff${lines.join('\r\n')}\r\n`;
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="zimflix-waitlist-${stamp}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
