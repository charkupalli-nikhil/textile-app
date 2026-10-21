import { NextRequest, NextResponse } from 'next/server';
import { getAvailableWeeks, getWeeklyReport } from '@/lib/excelWeeklyService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedWeek = searchParams.get('week') || undefined;

    const availableWeeks = getAvailableWeeks();
    const report = getWeeklyReport(requestedWeek);

    if (!report) {
      return NextResponse.json({ error: 'Failed to load report' }, { status: 404 });
    }

    return NextResponse.json({
      availableWeeks,
      report
    });
  } catch (error: any) {
    console.error('Error fetching weekly report:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
