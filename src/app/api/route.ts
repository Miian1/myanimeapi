import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "Anime Scraper API",
    version: "1.0.0",
    description: "A Consumet-style multi-provider anime scraper API",
    providers: ["gogoanime", "zoro", "animepahe"],
    endpoints: {
      search: {
        method: "GET",
        path: "/api/anime/search",
        params: ["q (required)", "provider (optional: gogoanime, zoro, animepahe)", "page (optional)"],
        example: "/api/anime/search?q=naruto&provider=gogoanime"
      },
      info: {
        method: "GET",
        path: "/api/anime/info",
        params: ["id (required)", "provider (optional)"],
        example: "/api/anime/info?id=naruto&provider=gogoanime"
      },
      episodes: {
        method: "GET",
        path: "/api/anime/episodes",
        params: ["id (required)", "provider (optional)"],
        example: "/api/anime/episodes?id=naruto-episode-1&provider=gogoanime"
      },
      trending: {
        method: "GET",
        path: "/api/anime/trending",
        params: ["page (optional)"],
        example: "/api/anime/trending"
      },
      popular: {
        method: "GET",
        path: "/api/anime/popular",
        params: ["provider (optional)", "page (optional)"],
        example: "/api/anime/popular?provider=gogoanime"
      },
      recent: {
        method: "GET",
        path: "/api/anime/recent",
        params: ["provider (optional)", "page (optional)"],
        example: "/api/anime/recent?provider=gogoanime"
      },
      advancedSearch: {
        method: "GET",
        path: "/api/anime/advanced-search",
        params: ["query (optional)", "genre (optional)", "year (optional)", "status (optional)", "sort (optional)", "page (optional)"],
        example: "/api/anime/advanced-search?query=naruto&genre=Action"
      },
      seasonal: {
        method: "GET",
        path: "/api/anime/seasonal",
        params: ["season (optional: WINTER, SPRING, SUMMER, FALL)", "year (optional)", "page (optional)"],
        example: "/api/anime/seasonal?season=SPRING&year=2024"
      },
      airingSchedule: {
        method: "GET",
        path: "/api/anime/airing-schedule",
        params: ["page (optional)"],
        example: "/api/anime/airing-schedule"
      },
      genres: {
        method: "GET",
        path: "/api/anime/genres",
        example: "/api/anime/genres"
      },
      character: {
        method: "GET",
        path: "/api/anime/character",
        params: ["id (required)"],
        example: "/api/anime/character?id=1"
      },
      staff: {
        method: "GET",
        path: "/api/anime/staff",
        params: ["id (required)"],
        example: "/api/anime/staff?id=1"
      },
      metadata: {
        method: "GET",
        path: "/api/anime/metadata",
        params: ["id (required - AniList ID)"],
        example: "/api/anime/metadata?id=1"
      },
      providers: {
        method: "GET",
        path: "/api/anime/providers",
        example: "/api/anime/providers"
      },
      health: {
        method: "GET",
        path: "/api/anime/health",
        example: "/api/anime/health"
      }
    },
    documentation: "https://github.com/consumet/consumet.ts"
  });
}
