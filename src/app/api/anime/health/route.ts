// Health Check API - GET /api/anime/health
import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const health: {
    status: string;
    timestamp: string;
    responseTime: string;
    services: {
      anilist: { status: string; responseTime?: string; error?: string };
      gogoanime: { status: string; error?: string };
      zoro: { status: string; error?: string };
      animepahe: { status: string; error?: string };
    };
  } = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    responseTime: '',
    services: {
      anilist: { status: 'unknown' },
      gogoanime: { status: 'unknown' },
      zoro: { status: 'unknown' },
      animepahe: { status: 'unknown' },
    },
  };

  // Test AniList API
  try {
    const anilistStart = Date.now();
    await axios.post('https://graphql.anilist.co', {
      query: `{ Page(page: 1, perPage: 1) { media { id } } }`
    }, { timeout: 10000 });
    health.services.anilist = {
      status: 'healthy',
      responseTime: `${Date.now() - anilistStart}ms`
    };
  } catch (error) {
    health.services.anilist = {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }

  // Test GogoAnime (just check if we can connect)
  try {
    await axios.head('https://gogoanime3.co', { 
      timeout: 10000,
      validateStatus: () => true
    });
    health.services.gogoanime = { status: 'reachable' };
  } catch (error) {
    health.services.gogoanime = {
      status: 'unreachable',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }

  // Test Zoro
  try {
    await axios.head('https://aniwatch.to', { 
      timeout: 10000,
      validateStatus: () => true
    });
    health.services.zoro = { status: 'reachable' };
  } catch (error) {
    health.services.zoro = {
      status: 'unreachable',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }

  // Test AnimePahe
  try {
    await axios.head('https://animepahe.ru', { 
      timeout: 10000,
      validateStatus: () => true
    });
    health.services.animepahe = { status: 'reachable' };
  } catch (error) {
    health.services.animepahe = {
      status: 'unreachable',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }

  health.responseTime = `${Date.now() - startTime}ms`;

  // Determine overall status
  const allServicesDown = Object.values(health.services).every(
    s => s.status === 'unhealthy' || s.status === 'unreachable'
  );
  
  if (allServicesDown) {
    health.status = 'degraded';
  }

  return NextResponse.json(health);
}
