# 🎬 Anime Scraper API

A Consumet-style multi-provider anime scraper with full AniList metadata integration.

## 🚀 Quick Start

```bash
# Install dependencies
bun install

# Run development server
bun run dev

# Open http://localhost:3000
```

## 📺 Streaming Providers

| Provider | Status | Features |
|----------|--------|----------|
| GogoAnime | ✅ | Search, Info, Episodes, Recent, Popular |
| Zoro | ✅ | Search, Info, Episodes, Recent, Top Airing |
| AnimePahe | ✅ | Search, Info, Episodes, Recent |

## 🔗 API Endpoints

### Streaming Endpoints
```
GET /api/anime/search?q=naruto&provider=gogoanime
GET /api/anime/info?id=naruto&provider=gogoanime
GET /api/anime/episodes?id=naruto-episode-1&provider=gogoanime
GET /api/anime/recent?provider=gogoanime
GET /api/anime/popular?provider=gogoanime
GET /api/anime/providers
```

### AniList Metadata Endpoints
```
GET /api/anime/metadata?search=naruto
GET /api/anime/metadata?id=21
GET /api/anime/trending
GET /api/anime/advanced-search?q=naruto&year=2024&season=SPRING
GET /api/anime/seasonal?season=SPRING&year=2024
GET /api/anime/airing-schedule
GET /api/anime/genres?genres=Action,Adventure
GET /api/anime/character?id=1
GET /api/anime/staff?id=1
```

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Frontend UI
│   └── api/anime/            # API routes
│       ├── search/
│       ├── info/
│       ├── episodes/
│       ├── trending/
│       ├── metadata/
│       ├── advanced-search/
│       ├── seasonal/
│       ├── airing-schedule/
│       ├── genres/
│       ├── character/
│       └── staff/
├── lib/scraper/
│   ├── types/                # TypeScript types
│   ├── providers/            # Site scrapers
│   │   ├── gogoanime.ts
│   │   ├── zoro.ts
│   │   └── animepahe.ts
│   ├── extractors/           # Video extractors
│   │   ├── vidstream.ts
│   │   └── kwik.ts
│   └── utils/                # Helper functions
│       ├── request.ts
│       ├── queries.ts
│       └── anilist-meta.ts
└── components/ui/            # shadcn/ui components
```

## 🔧 Example Usage

```javascript
// Search anime
const search = await fetch('/api/anime/search?q=naruto&provider=gogoanime');
const results = await search.json();

// Get anime info
const info = await fetch('/api/anime/info?id=naruto&provider=gogoanime');
const anime = await info.json();

// Get episode sources
const sources = await fetch('/api/anime/episodes?id=naruto-episode-1');
const video = await sources.json();

// Get trending
const trending = await fetch('/api/anime/trending');
const popular = await trending.json();
```

## 🌐 Deployment

### Netlify
```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

### Vercel
```bash
vercel deploy
```

## 📝 Features

- ✅ Multi-provider support with fallback
- ✅ Full AniList metadata integration
- ✅ Advanced search with filters
- ✅ Seasonal & trending anime
- ✅ Airing schedule
- ✅ Character & staff info
- ✅ In-memory caching
- ✅ Rate limiting
- ✅ TypeScript support

## 📜 License

MIT License
