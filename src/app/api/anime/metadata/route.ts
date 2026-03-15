// AniList Metadata API - Comprehensive metadata endpoint
// GET /api/anime/metadata?search=naruto or ?id=21
import { NextRequest, NextResponse } from 'next/server';
import { search, getAnimeInfo } from '@/lib/scraper/utils/anilist-meta';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const searchQuery = searchParams.get('search') || searchParams.get('q');
    const id = searchParams.get('id');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('perPage') || '20', 10);
    const type = (searchParams.get('type')?.toUpperCase() || 'ANIME') as 'ANIME' | 'MANGA';

    if (id) {
      // Get specific anime by AniList ID
      const anilistId = parseInt(id, 10);
      if (isNaN(anilistId)) {
        return NextResponse.json(
          { error: 'Invalid AniList ID' },
          { status: 400 }
        );
      }

      const anime = await getAnimeInfo(anilistId);
      if (!anime) {
        return NextResponse.json(
          { error: `Anime with AniList ID ${anilistId} not found` },
          { status: 404 }
        );
      }

      return NextResponse.json({
        source: 'anilist',
        ...anime,
      });
    }

    if (searchQuery) {
      // Search anime on AniList
      const result = await search(searchQuery, page, perPage, type);
      
      return NextResponse.json({
        source: 'anilist',
        query: searchQuery,
        type,
        ...result,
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
