import { NextResponse } from 'next/server';
import { getDashboardSummary } from '@/lib/db';

export async function GET() {
  try {
    const summary = await getDashboardSummary();
    return NextResponse.json({ success: true, data: summary });
  } catch (error) {
    console.error('Failed to get dashboard summary:', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
