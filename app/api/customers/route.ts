import { NextRequest, NextResponse } from 'next/server';
import { getCustomers, createCustomer } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const q = searchParams.get('q') || undefined;
    const customers = await getCustomers(q);
    return NextResponse.json({ success: true, data: customers });
  } catch (error) {
    console.error('Failed to get customers:', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
  }

  try {
    const { name, phone } = body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Customer name is required' },
        { status: 400 }
      );
    }
    const customer = await createCustomer(name, phone);
    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (error) {
    console.error('Failed to create customer:', error);
    const message = error instanceof Error ? error.message : 'Failed to create customer';
    return NextResponse.json(
      { success: false, error: message },
      { status: message.includes('required') ? 400 : 500 }
    );
  }
}
