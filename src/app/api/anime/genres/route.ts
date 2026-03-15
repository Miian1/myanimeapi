// Genres API - GET /api/anime/genres
import { NextRequest, NextResponse } from 'next/server';
import { getAnimeGenres } from '@/lib/scraper/utils/anilist-meta';
import { Genres } from '@/lib/scraper/types/anilist';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const genresParam = searchParams.get('genres') || searchParams.get('genre');
    
    if (!genresParam) {
      // Return list of available genres
      return NextResponse.json({
        source: 'anilist',
        genres: Object.values(Genres),
        usage: '/api/anime/genres?genres=Action,Adventure&page=1',
      });
    }

    const genres = genresParam.split(',').map(g => g.trim());
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('perPage') || '20', 10);

    const result = await getAnimeGenres(genres, page, perPage);

    return NextResponse.json({
      source: 'anilist',
      genres,
      ...result,
    });
  } catch (error) {
    console.error('Genres API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
