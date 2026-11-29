import { NextRequest, NextResponse } from 'next/server';
import { getCustomerById, getTransactions } from '@/lib/db';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const customer = await getCustomerById(id);
    if (!customer) {
      return NextResponse.json(
        { success: false, error: 'Customer not found' },
        { status: 404 }
      );
    }
    const transactions = await getTransactions(50, customer.id);
    return NextResponse.json({
      success: true,
      data: {
        customer,
        transactions,
      },
    });
  } catch (error) {
    console.error('Failed to get customer details:', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
