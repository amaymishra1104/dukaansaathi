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
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
  }

  try {
    const allowed: Record<string, unknown> = {};
    if (typeof body.shopName === 'string') allowed.shopName = body.shopName.trim();
    if (typeof body.shopkeeperName === 'string') allowed.shopkeeperName = body.shopkeeperName.trim();
    if (['hi-IN', 'en-IN', 'hinglish'].includes(body.preferredLanguage)) {
      allowed.preferredLanguage = body.preferredLanguage;
    }
    if (typeof body.onboarded === 'boolean') allowed.onboarded = body.onboarded;

    const updated = await updateShopSettings(allowed);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Failed to update settings:', error);
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
