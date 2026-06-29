import { fetchNewsForDate } from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  
  if (!date) {
    return NextResponse.json([], { status: 400 });
  }
  
  try {
    const stories = await fetchNewsForDate(date);
    return NextResponse.json(stories);
  } catch (error) {
    console.error('News archive API error:', error);
    return NextResponse.json([], { status: 500 });
  }
}
