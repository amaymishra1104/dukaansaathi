import { NextRequest, NextResponse } from 'next/server';
import { getTransactions, executeTransaction, createCustomer, findCustomerByName } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const rawLimit = searchParams.get('limit');
    const parsedLimit = rawLimit ? parseInt(rawLimit, 10) : 50;
    const limit = Number.isNaN(parsedLimit) ? 50 : Math.min(200, Math.max(1, parsedLimit));

    const customerId = searchParams.get('customerId') || undefined;
    const transactions = await getTransactions(limit, customerId);
    return NextResponse.json({ success: true, data: transactions });
  } catch (error) {
    console.error('Failed to get transactions:', error);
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
    return NextResponse.json(
      { success: false, error: 'Invalid JSON' },
      { status: 400 }
    );
  }

  try {
    let { customerId } = body || {};
    const { customerName, type, amountPaise, description, idempotencyKey, createIfMissing } = body || {};

    if (!type || (type !== 'CREDIT' && type !== 'PAYMENT')) {
      return NextResponse.json(
        { success: false, error: 'Invalid transaction type' },
        { status: 400 }
      );
    }

    if (
      typeof amountPaise !== 'number' ||
      !Number.isSafeInteger(amountPaise) ||
      amountPaise <= 0 ||
      amountPaise > 100000000
    ) {
      return NextResponse.json(
        { success: false, error: 'Amount must be a positive integer up to 100,000,000 paise' },
        { status: 400 }
      );
    }

    // Auto-create customer ONLY if customerName is provided AND createIfMissing is true
    if (!customerId && customerName && typeof customerName === 'string') {
      const existing = await findCustomerByName(customerName);
      if (existing) {
        customerId = existing.id;
      } else if (createIfMissing === true) {
        const created = await createCustomer(customerName);
        customerId = created.id;
      } else {
        return NextResponse.json(
          { success: false, error: 'Customer not found' },
          { status: 404 }
        );
      }
    }

    if (!customerId) {
      return NextResponse.json(
        { success: false, error: 'Customer identifier is required' },
        { status: 400 }
      );
    }

    const result = await executeTransaction({
      customerId,
      type,
      amountPaise,
      description,
      idempotencyKey,
    });

    return NextResponse.json({
      success: true,
      data: result,
      message:
        result.transaction.type === 'CREDIT'
          ? `${result.customer.name} ke account mein ₹${(amountPaise / 100).toLocaleString('en-IN')} udhaar jud gaya.`
          : `${result.customer.name} ka ₹${(amountPaise / 100).toLocaleString('en-IN')} payment jama ho gaya.`,
    });
  } catch (error: unknown) {
    console.error('Failed to execute transaction:', error);
    const message = error instanceof Error ? error.message : 'Transaction execution failed';
    if (message.includes('not found')) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }
    if (message.includes('exceeds') || message.includes('Invalid amount') || message.includes('invariant')) {
      return NextResponse.json({ success: false, error: message }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Transaction execution failed' }, { status: 500 });
  }
}
