import { NextRequest, NextResponse } from 'next/server';
import { getCustomers, getDashboardSummary } from '@/lib/db';
import { parseSpeechIntent } from '@/lib/intent-parser';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { speech } = body;

    if (!speech || typeof speech !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Speech string is required' },
        { status: 400 }
      );
    }

    const customers = await getCustomers();
    const parsed = parseSpeechIntent(speech, customers);

    // If top debtor requested, enrich reply
    if (parsed.intent === 'TOP_DEBTOR') {
      const summary = await getDashboardSummary();
      const top = summary.topDebtors[0];
      if (top) {
        parsed.proposedReply = `Sabse zyada udhaar ${top.name} ka hai: ₹${(top.balancePaise / 100).toLocaleString('en-IN')}.`;
      } else {
        parsed.proposedReply = 'Abhi kisi bhi customer ka koi udhaar baaki nahi hai.';
      }
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (error) {
    console.error('Failed to parse intent:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to parse speech' },
      { status: 500 }
    );
  }
}
