// AniList Metadata API - GET /api/anime/metadata?search=naruto or ?id=21
import { NextRequest, NextResponse } from 'next/server';
import { searchAniList, getAniListInfo, formatAniListData } from '@/lib/scraper/utils/anilist';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || searchParams.get('q');
    const id = searchParams.get('id');
    const page = parseInt(searchParams.get('page') || '1', 10);

    if (id) {
      // Get specific anime by AniList ID
      const anilistId = parseInt(id, 10);
      if (isNaN(anilistId)) {
        return NextResponse.json(
          { error: 'Invalid AniList ID' },
          { status: 400 }
        );
      }

      const anime = await getAniListInfo(anilistId);
      if (!anime) {
        return NextResponse.json(
          { error: `Anime with AniList ID ${anilistId} not found` },
          { status: 404 }
        );
      }

      return NextResponse.json({
        source: 'anilist',
        ...formatAniListData(anime),
      });
    }

    if (search) {
      // Search anime on AniList
      const results = await searchAniList(search, page);
      
      return NextResponse.json({
        source: 'anilist',
        query: search,
        page,
        results: results.map(formatAniListData),
      });
    }

    return NextResponse.json(
      { error: 'Either "search" or "id" parameter is required' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Metadata API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
