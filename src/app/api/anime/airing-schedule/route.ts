// Airing Schedule API - GET /api/anime/airing-schedule
import { NextRequest, NextResponse } from 'next/server';
import { getAiringSchedule } from '@/lib/scraper/utils/anilist-meta';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('perPage') || '20', 10);
    const notYetAired = searchParams.get('notYetAired') !== 'false';

    const result = await getAiringSchedule(page, perPage, notYetAired);

    return NextResponse.json({
      source: 'anilist',
      ...result,
    });
  } catch (error) {
    console.error('Airing Schedule API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
