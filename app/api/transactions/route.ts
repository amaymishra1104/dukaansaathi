import { NextRequest, NextResponse } from 'next/server';
import { getTransactions, executeTransaction, createCustomer, findCustomerByName } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50', 10);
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
  try {
    const body = await req.json();
    let { customerId } = body;
    const { customerName, type, amountPaise, description, idempotencyKey } = body;

    if (!type || (type !== 'CREDIT' && type !== 'PAYMENT')) {
      return NextResponse.json(
        { success: false, error: 'Invalid transaction type' },
        { status: 400 }
      );
    }

    if (!amountPaise || typeof amountPaise !== 'number' || amountPaise <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid positive amount in paise is required' },
        { status: 400 }
      );
    }

    // Auto-create customer if customerId not provided but customerName is provided
    if (!customerId && customerName) {
      const existing = await findCustomerByName(customerName);
      if (existing) {
        customerId = existing.id;
      } else {
        const created = await createCustomer(customerName);
        customerId = created.id;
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
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
