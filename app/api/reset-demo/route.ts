import { NextResponse } from 'next/server';
import { resetDemoData } from '@/lib/db';

export async function POST() {
  if (process.env.ENABLE_DEMO_RESET !== 'true') {
    return NextResponse.json({ success: false, error: 'Not Found' }, { status: 404 });
  }

  try {
    const data = await resetDemoData();
    return NextResponse.json({
      success: true,
      message: 'Demo data reset successfully',
      data,
    });
  } catch (error) {
    console.error('Failed to reset demo data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reset demo data' },
      { status: 500 }
    );
  }
}
