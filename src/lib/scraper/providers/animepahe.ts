// AnimePahe Provider
import * as cheerio from 'cheerio';
import axios from 'axios';
import { AnimeResult, AnimeInfo, Episode, SearchResponse } from '../types';

const BASE_URL = 'https://animepahe.si';
const PROVIDER_NAME = 'animepahe';

// Custom headers for AnimePahe API
function getHeaders(sessionId: string | false = false): Record<string, string> {
  return {
    'authority': 'animepahe.si',
    'accept': 'application/json, text/javascript, */*; q=0.01',
    'accept-language': 'en-US,en;q=0.9',
    'cookie': '__ddg2_=;',
    'dnt': '1',
    'sec-ch-ua': '"Not A(Brand";v="99", "Microsoft Edge";v="121", "Chromium";v="121"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'x-requested-with': 'XMLHttpRequest',
    'referer': sessionId ? `${BASE_URL}/anime/${sessionId}` : BASE_URL,
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  };
}

// Axios instance with default config
const client = axios.create({
  timeout: 15000,
});

export async function search(query: string): Promise<SearchResponse> {
  try {
    const { data } = await client.get(`${BASE_URL}/api?m=search&q=${encodeURIComponent(query)}`, {
      headers: getHeaders(false),
    });

    const results: AnimeResult[] = (data.data || []).map((item: Record<string, unknown>) => ({
      id: item.session as string,
      title: item.title as string,
      image: item.poster as string,
      rating: item.score as number,
      releaseDate: String(item.year || ''),
      type: item.type as string,
    }));

    return {
      provider: PROVIDER_NAME,
      results,
    };
  } catch (error) {
    console.error('AnimePahe search error:', error);
    return {
      provider: PROVIDER_NAME,
      results: [],
    };
  }
}

export async function getRecentEpisodes(page: number = 1): Promise<{
  provider: string;
  currentPage: number;
  totalPages: number;
  results: AnimeResult[];
}> {
  try {
    const { data } = await client.get(`${BASE_URL}/api?m=airing&page=${page}`, {
      headers: getHeaders(false),
    });

    const results: AnimeResult[] = (data.data || []).map((item: Record<string, unknown>) => ({
      id: item.anime_session as string,
      title: item.anime_title as string,
      episodeId: `${item.anime_session}/${item.session}`,
      image: item.snapshot as string,
      episodeNumber: item.episode as number,
      url: `${BASE_URL}/play/${item.anime_session}/${item.session}`,
    }));

    return {
      provider: PROVIDER_NAME,
      currentPage: data.current_page || page,
      totalPages: data.last_page || 1,
      results,
    };
  } catch (error) {
    console.error('AnimePahe getRecentEpisodes error:', error);
    return {
      provider: PROVIDER_NAME,
      currentPage: page,
      totalPages: 1,
      results: [],
    };
  }
}

export async function getInfo(id: string, episodePage: number = -1): Promise<AnimeInfo | null> {
  try {
    const res = await client.get(`${BASE_URL}/anime/${id}`, {
      headers: getHeaders(id),
    });
    const $ = cheerio.load(res.data);

    const animeInfo: AnimeInfo = {
      id,
      title: '',
      image: '',
      description: '',
      status: '',
      releaseDate: '',
      genres: [],
      subOrDub: 'sub',
      type: 'TV',
      episodes: [],
      totalEpisodes: 0,
    };

    animeInfo.title = $('div.title-wrapper > h1 > span').first().text();
    animeInfo.image = $('div.anime-poster a').attr('href') || '';
    animeInfo.cover = `https:${$('div.anime-cover').attr('data-src') || ''}`;
    animeInfo.description = $('div.anime-summary').text().trim();

    animeInfo.genres = [];
    $('div.anime-genre ul li').each((_, el) => {
      const genre = $(el).find('a').attr('title');
      if (genre) animeInfo.genres.push(genre);
    });

    // Parse status
    const statusText = $('div.anime-info p:contains("Status:") a').text().trim();
    switch (statusText) {
      case 'Currently Airing':
        animeInfo.status = 'Ongoing';
        break;
      case 'Finished Airing':
        animeInfo.status = 'Completed';
        break;
      default:
        animeInfo.status = 'Unknown';
    }

    // Parse type
    const typeText = $('div.anime-info > p:contains("Type:") > a').text().trim().toUpperCase();
    animeInfo.type = typeText || 'TV';

    // Parse release date
    animeInfo.releaseDate = $('div.anime-info > p:contains("Aired:")')
      .text()
      .split('to')[0]
      .replace('Aired:', '')
      .trim();

    // Parse studios
    animeInfo.studios = $('div.anime-info > p:contains("Studio:")')
      .text()
      .replace('Studio:', '')
      .trim()
      .split('\n')
      .filter(s => s.trim());

    // Parse total episodes
    const episodeText = $('div.anime-info > p:contains("Episodes:")').text().replace('Episodes:', '');
    animeInfo.totalEpisodes = parseInt(episodeText, 10) || 0;

    // Fetch episodes
    animeInfo.episodes = await fetchAllEpisodes(id, episodePage);

    // Parse recommendations
    animeInfo.recommendations = [];
    $('div.anime-recommendation .col-sm-6').each((_, el) => {
      const recId = $(el).find('.col-2 > a').attr('href')?.split('/')[2];
      if (recId) {
        animeInfo.recommendations!.push({
          id: recId,
          title: $(el).find('.col-2 > a').attr('title') || '',
          image: $(el).find('.col-2 > a > img').attr('src') || $(el).find('.col-2 > a > img').attr('data-src') || '',
          url: `${BASE_URL}/anime/${recId}`,
        });
      }
    });

    return animeInfo;
  } catch (error) {
    console.error('AnimePahe getInfo error:', error);
    return null;
  }
}

async function fetchAllEpisodes(session: string, episodePage: number = -1): Promise<Episode[]> {
  const episodes: Episode[] = [];

  try {
    // Fetch first page to get total pages
    const { data } = await client.get(
      `${BASE_URL}/api?m=release&id=${session}&sort=episode_asc&page=1`,
      { headers: getHeaders(session) }
    );

    const lastPage = data.last_page || 1;

    // Add episodes from first page
    (data.data || []).forEach((item: Record<string, unknown>) => {
      episodes.push({
        id: `${session}/${item.session}`,
        number: item.episode as number,
        title: item.title as string || `Episode ${item.episode}`,
        image: item.snapshot as string,
        duration: item.duration as string,
        url: `${BASE_URL}/play/${session}/${item.session}`,
      });
    });

    // If episodePage is -1, fetch all episodes; otherwise fetch specific page
    const pagesToFetch = episodePage === -1 ? lastPage : Math.min(episodePage, lastPage);

    for (let i = 2; i <= pagesToFetch; i++) {
      const pageData = await fetchEpisodesPage(session, i);
      episodes.push(...pageData);
    }
  } catch (error) {
    console.error('AnimePahe fetchAllEpisodes error:', error);
  }

  return episodes;
}

async function fetchEpisodesPage(session: string, page: number): Promise<Episode[]> {
  try {
    const { data } = await client.get(
      `${BASE_URL}/api?m=release&id=${session}&sort=episode_asc&page=${page}`,
      { headers: getHeaders(session) }
    );

    return (data.data || []).map((item: Record<string, unknown>) => ({
      id: `${session}/${item.session}`,
      number: item.episode as number,
      title: item.title as string || `Episode ${item.episode}`,
      image: item.snapshot as string,
      duration: item.duration as string,
      url: `${BASE_URL}/play/${session}/${item.session}`,
    }));
  } catch (error) {
    console.error(`AnimePahe fetchEpisodesPage error (page ${page}):`, error);
    return [];
  }
}

export async function getEpisodeSources(episodeId: string): Promise<{
  provider: string;
  episodeId: string;
  sources: { url: string; quality: string; isDub: boolean; isM3U8: boolean }[];
  download: { url: string; quality: string }[];
  headers: Record<string, string>;
} | null> {
  try {
    const [animeSession] = episodeId.split('/');
    const { data } = await client.get(`${BASE_URL}/play/${episodeId}`, {
      headers: getHeaders(animeSession),
    });

    const $ = cheerio.load(data);

    // Get streaming links
    const links: { url: string; quality: string; audio: string }[] = [];
    $('div#resolutionMenu > button').each((_, el) => {
      links.push({
        url: $(el).attr('data-src') || '',
        quality: $(el).text().trim(),
        audio: $(el).attr('data-audio') || 'jpn',
      });
    });

    // Get download links
    const downloads: { url: string; quality: string }[] = [];
    $('div#pickDownload > a').each((_, el) => {
      downloads.push({
        url: $(el).attr('href') || '',
        quality: $(el).text().trim(),
      });
    });

    // Extract video sources from Kwik
    const sources: { url: string; quality: string; isDub: boolean; isM3U8: boolean }[] = [];

    for (const link of links) {
      if (link.url) {
        try {
          const extracted = await extractKwik(link.url);
          if (extracted) {
            sources.push({
              url: extracted,
              quality: link.quality,
              isDub: link.audio === 'eng',
              isM3U8: extracted.includes('.m3u8'),
            });
          }
        } catch (e) {
          console.error('Kwik extraction error:', e);
        }
      }
    }

    // Process download links
    const processedDownloads: { url: string; quality: string }[] = [];
    for (const download of downloads) {
      if (download.url) {
        try {
          const directUrl = await getKwikDirectDownload(download.url);
          if (directUrl) {
            processedDownloads.push({
              url: directUrl,
              quality: download.quality,
            });
          }
        } catch (e) {
          console.error('Kwik download extraction error:', e);
        }
      }
    }

    return {
      provider: PROVIDER_NAME,
      episodeId,
      sources,
      download: processedDownloads,
      headers: {
        Referer: 'https://kwik.cx/',
      },
    };
  } catch (error) {
    console.error('AnimePahe getEpisodeSources error:', error);
    return null;
  }
}

// Kwik extractor functions
async function extractKwik(url: string): Promise<string | null> {
  try {
    const { data } = await client.get(url, {
      headers: {
        'Referer': 'https://animepahe.si/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      },
    });

    const $ = cheerio.load(data);

    // Method 1: Look for script with source
    const scriptMatch = data.match(/source\s*=\s*["']([^"']+)["']/);
    if (scriptMatch && scriptMatch[1]) {
      return scriptMatch[1];
    }

    // Method 2: Look for stream URL in scripts
    const scripts = $('script').toArray();
    for (const script of scripts) {
      const content = $(script).html() || '';
      
      // Try to find m3u8 or mp4 URL
      const m3u8Match = content.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/);
      if (m3u8Match) return m3u8Match[0];

      const mp4Match = content.match(/https?:\/\/[^"'\s]+\.mp4[^"'\s]*/);
      if (mp4Match) return mp4Match[0];
    }

    // Method 3: Look for encoded data
    const encodedMatch = data.match(/eval\(function\(p,a,c,k,e,d\).*?\)/);
    if (encodedMatch) {
      const decoded = decodeKwikPacked(encodedMatch[0]);
      const urlMatch = decoded.match(/https?:\/\/[^"'\s]+/);
      if (urlMatch) return urlMatch[0];
    }

    return null;
  } catch (error) {
    console.error('Kwik extract error:', error);
    return null;
  }
}

// Get direct download link from Kwik
async function getKwikDirectDownload(url: string): Promise<string | null> {
  try {
    const { data } = await client.get(url, {
      headers: {
        'Referer': 'https://animepahe.si/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      },
      maxRedirects: 0,
      validateStatus: (status) => status >= 200 && status < 400,
    });

    // Try to extract direct link from response
    const match = data.match(/https?:\/\/[^"'\s]+/);
    return match ? match[0] : null;
  } catch (error: unknown) {
    // Check if it's a redirect
    if (axios.isAxiosError(error) && error.response?.headers?.location) {
      return error.response.headers.location;
    }
    console.error('Kwik download error:', error);
    return null;
  }
}

// Decode packed JavaScript (simple implementation)
function decodeKwikPacked(packed: string): string {
  try {
    const matches = packed.match(/}\('(.+)',(\d+),(\d+),'([^']+)'\.split/);
    if (!matches) return packed;

    const [, p, a, c, k] = matches;
    const kArr = k.split('|');
    
    function base36Decode(str: string): number {
      return parseInt(str, 36);
    }

    function unpack(): string {
      let result = p;
      for (let i = parseInt(c); i > 0; i--) {
        if (kArr[i]) {
          result = result.replace(new RegExp(`\\b${base36Decode.toString()}`, 'g'), kArr[i]);
        }
      }
      return result;
    }

    return unpack();
  } catch {
    return packed;
  }
}

const animepaheProvider = {
  search,
  getInfo,
  getEpisodeSources,
  getRecentEpisodes,
  name: PROVIDER_NAME,
  baseUrl: BASE_URL,
};

export default animepaheProvider;
