// Advanced Search API - GET /api/anime/advanced-search
import { NextRequest, NextResponse } from 'next/server';
import { advancedSearch } from '@/lib/scraper/utils/anilist-meta';
import { SortOption, Season, Genres } from '@/lib/scraper/types/anilist';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const options = {
      search: searchParams.get('q') || searchParams.get('search') || undefined,
      page: parseInt(searchParams.get('page') || '1', 10),
      perPage: parseInt(searchParams.get('perPage') || '20', 10),
      type: (searchParams.get('type')?.toUpperCase() || 'ANIME') as 'ANIME' | 'MANGA',
      format: searchParams.get('format')?.toUpperCase() || undefined,
      sort: searchParams.get('sort')?.split(',').map(s => s.trim() as SortOption) || ['POPULARITY_DESC', 'SCORE_DESC'],
      genres: searchParams.get('genres')?.split(',').map(g => g.trim()) || undefined,
      id: searchParams.get('id') ? parseInt(searchParams.get('id')!, 10) : undefined,
      year: searchParams.get('year') ? parseInt(searchParams.get('year')!, 10) : undefined,
      status: searchParams.get('status')?.toUpperCase() || undefined,
      season: (searchParams.get('season')?.toUpperCase() as Season) || undefined,
      countryOfOrigin: searchParams.get('country')?.toUpperCase() || undefined,
    };

    const result = await advancedSearch(options);

    return NextResponse.json({
      source: 'anilist',
      ...result,
    });
  } catch (error) {
    console.error('Advanced Search API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
