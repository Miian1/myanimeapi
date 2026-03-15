// Episode Sources API - GET /api/anime/episodes?id=naruto-episode-1&provider=gogoanime
import { NextRequest, NextResponse } from 'next/server';
import { getProvider } from '@/lib/scraper/providers';
import { extractVideo } from '@/lib/scraper/extractors/vidstream';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const provider = searchParams.get('provider') || 'gogoanime';
    const extract = searchParams.get('extract') === 'true';

    if (!id) {
      return NextResponse.json(
        { error: 'Query parameter "id" (episode id) is required' },
        { status: 400 }
      );
    }

    const providerInstance = getProvider(provider);
    
    if (!providerInstance) {
      return NextResponse.json(
        { error: `Provider "${provider}" not found. Available providers: gogoanime, zoro, animepahe` },
        { status: 400 }
      );
    }

    const result = await providerInstance.getEpisodeSources(id);

    if (!result) {
      return NextResponse.json(
        { error: `Episode sources for "${id}" not found` },
        { status: 404 }
      );
    }

    // If extraction is requested and we have embed URLs
    if (extract && result.sources.length > 0) {
      const embedUrl = result.sources.find(s => s.quality === 'embed')?.url;
      if (embedUrl) {
        try {
          const extractedSources = await extractVideo(embedUrl);
          result.sources = [...result.sources, ...extractedSources.sources];
        } catch (e) {
          console.error('Video extraction failed:', e);
        }
      }
    }

    return NextResponse.json({
      provider: providerInstance.name,
      episodeId: id,
      ...result,
    });
  } catch (error) {
    console.error('Episodes API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
