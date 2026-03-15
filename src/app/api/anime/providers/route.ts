// Providers List API - GET /api/anime/providers
import { NextResponse } from 'next/server';
import { getAllProvidersInfo, getProviderInfo } from '@/lib/scraper/providers';

export async function GET() {
  try {
    const providers = getAllProvidersInfo();
    
    return NextResponse.json({
      count: providers.length,
      providers: providers.map(p => ({
        name: p.name,
        baseUrl: p.baseUrl,
        endpoints: [
          { method: 'GET', path: '/api/anime/search', params: 'q, provider, page' },
          { method: 'GET', path: '/api/anime/info', params: 'id, provider' },
          { method: 'GET', path: '/api/anime/episodes', params: 'id, provider' },
        ],
      })),
    });
  } catch (error) {
    console.error('Providers API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
