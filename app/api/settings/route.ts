import { NextRequest, NextResponse } from 'next/server';
import { getShopSettings, updateShopSettings } from '@/lib/db';

export async function GET() {
  try {
    const settings = await getShopSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Failed to get settings:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await updateShopSettings(body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Failed to update settings:', error);
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
