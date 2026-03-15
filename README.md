# Anime Scraper API

A Consumet-style multi-provider anime scraper API with AniList integration.

## Features

- **Multi-Provider Support**: GogoAnime, Zoro, AnimePahe
- **AniList Integration**: Rich metadata, trending, seasonal anime
- **Smart Fallback**: Automatically falls back to AniList when scraping providers are unavailable
- **Health Check**: Monitor service availability

## Quick Start

### Local Development

```bash
npm install
npm run dev
```

### Deploy to Netlify

1. Push this code to a GitHub repository
2. Connect the repository to Netlify
3. Netlify will automatically detect Next.js and configure the build

### Deploy to Vercel (Recommended)

```bash
npx vercel
```

## API Endpoints

### Search Anime
```
GET /api/anime/search?q=naruto&provider=gogoanime
```

Parameters:
- `q` (required): Search query
- `provider` (optional): gogoanime, zoro, animepahe (default: gogoanime)
- `page` (optional): Page number (default: 1)
- `anilist` (optional): Set to "true" to use AniList directly
- `fallback` (optional): Set to "true" to enable automatic fallback

### Get Anime Info
```
GET /api/anime/info?id=naruto&provider=gogoanime
```

### Get Episode Sources
```
GET /api/anime/episodes?id=naruto-episode-1&provider=gogoanime
```

### Trending Anime
```
GET /api/anime/trending?page=1
```

### Popular Anime
```
GET /api/anime/popular?provider=gogoanime&page=1
```

### Recent Episodes
```
GET /api/anime/recent?provider=gogoanime&page=1
```

### Advanced Search (AniList)
```
GET /api/anime/advanced-search?query=naruto&genre=Action&year=2024
```

### Seasonal Anime
```
GET /api/anime/seasonal?season=SPRING&year=2024
```

### Airing Schedule
```
GET /api/anime/airing-schedule
```

### Genres List
```
GET /api/anime/genres
```

### Character Info
```
GET /api/anime/character?id=1
```

### Staff Info
```
GET /api/anime/staff?id=1
```

### Health Check
```
GET /api/anime/health
```

### Available Providers
```
GET /api/anime/providers
```

## Cloud Deployment Notes

When deploying to cloud platforms like Netlify or Vercel, some scraping providers may be blocked due to:

1. **IP Restrictions**: Anime sites often block cloud provider IPs
2. **Rate Limiting**: Aggressive rate limiting from target sites
3. **Bot Detection**: Cloudflare and similar protections

### Solution

The API includes automatic fallback to AniList (official GraphQL API) when scraping providers fail. You can also:

1. Use `?anilist=true` to directly query AniList
2. Use `?fallback=true` to enable automatic fallback
3. Check `/api/anime/health` to monitor provider availability

### Recommended Endpoints for Cloud

These endpoints work reliably on cloud platforms:
- `/api/anime/trending` - Uses AniList
- `/api/anime/advanced-search` - Uses AniList
- `/api/anime/seasonal` - Uses AniList
- `/api/anime/airing-schedule` - Uses AniList
- `/api/anime/genres` - Uses AniList
- `/api/anime/character` - Uses AniList
- `/api/anime/staff` - Uses AniList
- `/api/anime/search?anilist=true` - Uses AniList

## Environment Variables

No environment variables are required for basic functionality.

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Cheerio (HTML parsing)
- Axios (HTTP requests)
- Tailwind CSS + shadcn/ui (Frontend)

## License

MIT
