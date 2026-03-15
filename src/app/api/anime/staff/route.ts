// Staff Info API - GET /api/anime/staff?id=1
import { NextRequest, NextResponse } from 'next/server';
import { getStaffInfo } from '@/lib/scraper/utils/anilist-meta';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const idParam = searchParams.get('id');

    if (!idParam) {
      return NextResponse.json(
        { error: 'Query parameter "id" is required' },
        { status: 400 }
      );
    }

    const id = parseInt(idParam, 10);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid staff ID. Must be a number.' },
        { status: 400 }
      );
    }

    const result = await getStaffInfo(id);

    if (!result) {
      return NextResponse.json(
        { error: `Staff with ID ${id} not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      source: 'anilist',
      ...result,
    });
  } catch (error) {
    console.error('Staff API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
