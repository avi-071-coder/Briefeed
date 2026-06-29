import { fetchHistoryOnThisDay } from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || undefined;
  
  try {
    const events = await fetchHistoryOnThisDay(date);
    return NextResponse.json(events);
  } catch (error) {
    console.error('History API error:', error);
    return NextResponse.json([], { status: 500 });
  }
}
