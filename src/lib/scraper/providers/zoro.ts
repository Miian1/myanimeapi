// Zoro.to / AniWatch Provider
import * as cheerio from 'cheerio';
import { cachedRequest, cleanTitle } from '../utils/request';
import { AnimeResult, AnimeInfo, Episode, SearchResponse } from '../types';

const BASE_URL = 'https://aniwatch.to';
const PROVIDER_NAME = 'zoro';

export async function search(query: string, page: number = 1): Promise<SearchResponse> {
  try {
    const searchUrl = `${BASE_URL}/search?keyword=${encodeURIComponent(query)}&page=${page}`;
    const html = await cachedRequest<string>(searchUrl);
    const $ = cheerio.load(html);
    
    const results: AnimeResult[] = [];
    
    $('.flw-item').each((_, el) => {
      const element = $(el);
      const titleElement = element.find('.film-name a');
      const title = cleanTitle(titleElement.text());
      const href = titleElement.attr('href') || '';
      const id = href.replace('/watch/', '').replace(/\?.*$/, '');
      const image = element.find('.film-poster img').attr('data-src') || 
                    element.find('.film-poster img').attr('src') || '';
      const type = element.find('.fdi-item').first().text().trim();
      
      // Get additional info
      const subDub = element.find('.tick-sub').text() ? 'sub' : '';
      const dubInfo = element.find('.tick-dub').text() ? 'dub' : '';
      
      results.push({
        id,
        title,
        image,
        releaseDate: type,
        subOrDub: dubInfo || subDub || 'sub',
        url: `${BASE_URL}${href}`,
      });
    });
    
    // Check for next page
    const hasNextPage = $('.pagination li:last-child a').length > 0;
    
    return {
      provider: PROVIDER_NAME,
      results,
      hasNextPage,
      currentPage: page,
    };
  } catch (error) {
    console.error('Zoro search error:', error);
    return {
      provider: PROVIDER_NAME,
      results: [],
    };
  }
}

export async function getInfo(animeId: string): Promise<AnimeInfo | null> {
  try {
    // Zoro uses watch URLs for anime
    const animeUrl = `${BASE_URL}/watch/${animeId}`;
    const html = await cachedRequest<string>(animeUrl);
    const $ = cheerio.load(html);
    
    // Extract anime details from the page
    const title = cleanTitle($('.film-name').text() || $('.anisc-detail h2').text());
    const image = $('.film-poster img').attr('data-src') || $('.film-poster img').attr('src') || '';
    
    // Get description
    const description = $('.film-description .text').text().trim() || 
                        $('.anisc-desc .text').text().trim();
    
    // Get metadata from the sidebar
    let status = '';
    let releaseDate = '';
    let type = 'TV';
    const genres: string[] = [];
    
    $('.anisc-info .item').each((_, el) => {
      const label = $(el).find('.item-head').text().toLowerCase();
      const value = $(el).find('.name').text().trim();
      
      if (label.includes('status')) {
        status = value;
      } else if (label.includes('aired') || label.includes('premiered')) {
        releaseDate = value;
      } else if (label.includes('type')) {
        type = value;
      } else if (label.includes('genres') || label.includes('genre')) {
        $(el).find('a').each((_, a) => {
          genres.push($(a).text().trim());
        });
      }
    });
    
    // Get episodes from the episode list
    const episodes: Episode[] = [];
    let totalEpisodes = 0;
    
    // Check if there's a range of episodes
    const episodeRange = $('.ss-list a').last().attr('data-number') || 
                         $('.ep-item').last().attr('data-number');
    totalEpisodes = parseInt(episodeRange || '0', 10);
    
    // Build episode list (limit for performance)
    const maxEpisodes = Math.min(totalEpisodes, 100);
    for (let i = 1; i <= maxEpisodes; i++) {
      const episodeId = `${animeId}?ep=${i}`;
      episodes.push({
        id: episodeId,
        number: i,
        title: `Episode ${i}`,
        url: `${BASE_URL}/watch/${animeId}?ep=${i}`,
      });
    }
    
    // Determine sub/dub
    const hasSub = $('.tick-sub').length > 0;
    const hasDub = $('.tick-dub').length > 0;
    const subOrDub = hasDub ? 'dub' : hasSub ? 'sub' : 'sub';
    
    return {
      id: animeId,
      title,
      image,
      description,
      status,
      releaseDate,
      genres,
      subOrDub,
      type,
      episodes,
      totalEpisodes,
      url: animeUrl,
    };
  } catch (error) {
    console.error('Zoro getInfo error:', error);
    return null;
  }
}

export async function getEpisodeSources(episodeId: string): Promise<{ sources: { url: string; quality: string }[] } | null> {
  try {
    const [animeId, epParam] = episodeId.split('?ep=');
    const episodeUrl = `${BASE_URL}/watch/${episodeId}`;
    const html = await cachedRequest<string>(episodeUrl);
    const $ = cheerio.load(html);
    
    const sources: { url: string; quality: string }[] = [];
    
    // Zoro uses an embedded player with specific data attributes
    const serverData = $('.ps_-block.ps_-block-sub.servers-').attr('data-servers') || '';
    
    // Find the streaming server URLs
    $('.ps_-block.ps_-block-sub.servers- .name').each((_, el) => {
      const serverName = $(el).text().toLowerCase();
      if (serverName.includes('vidstream') || serverName.includes('streamtape')) {
        // These are the primary streaming servers
      }
    });
    
    // Look for iframe or video URL
    $('iframe').each((_, el) => {
      const src = $(el).attr('src') || $(el).attr('data-src');
      if (src) {
        sources.push({
          url: src.startsWith('//') ? `https:${src}` : src,
          quality: 'embed',
        });
      }
    });
    
    // Look for m3u8 URLs in scripts
    $('script').each((_, el) => {
      const content = $(el).html() || '';
      const m3u8Match = content.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/g);
      if (m3u8Match) {
        sources.push({
          url: m3u8Match[0],
          quality: 'default',
        });
      }
    });
    
    // If we have an embed URL, we need to extract the actual video
    if (sources.length === 0) {
      // Return a message indicating we need external extraction
      sources.push({
        url: `${BASE_URL}/ajax/image/list?url=${episodeUrl}`,
        quality: 'requires_extraction',
      });
    }
    
    return { sources };
  } catch (error) {
    console.error('Zoro getEpisodeSources error:', error);
    return null;
  }
}

export async function getRecentEpisodes(page: number = 1): Promise<AnimeResult[]> {
  try {
    const url = `${BASE_URL}/recently-updated?page=${page}`;
    const html = await cachedRequest<string>(url);
    const $ = cheerio.load(html);
    
    const results: AnimeResult[] = [];
    
    $('.flw-item').each((_, el) => {
      const element = $(el);
      const title = cleanTitle(element.find('.film-name a').text());
      const href = element.find('.film-name a').attr('href') || '';
      const id = href.replace('/watch/', '').replace(/\?.*$/, '');
      const image = element.find('.film-poster img').attr('data-src') || 
                    element.find('.film-poster img').attr('src') || '';
      
      results.push({
        id,
        title,
        image,
        url: `${BASE_URL}${href}`,
      });
    });
    
    return results;
  } catch (error) {
    console.error('Zoro getRecentEpisodes error:', error);
    return [];
  }
}

export async function getTopAiring(page: number = 1): Promise<AnimeResult[]> {
  try {
    const url = `${BASE_URL}/top-airing?page=${page}`;
    const html = await cachedRequest<string>(url);
    const $ = cheerio.load(html);
    
    const results: AnimeResult[] = [];
    
    $('.flw-item').each((_, el) => {
      const element = $(el);
      const title = cleanTitle(element.find('.film-name a').text());
      const href = element.find('.film-name a').attr('href') || '';
      const id = href.replace('/watch/', '').replace(/\?.*$/, '');
      const image = element.find('.film-poster img').attr('data-src') || 
                    element.find('.film-poster img').attr('src') || '';
      
      results.push({
        id,
        title,
        image,
        url: `${BASE_URL}${href}`,
      });
    });
    
    return results;
  } catch (error) {
    console.error('Zoro getTopAiring error:', error);
    return [];
  }
}

const zoroProvider = {
  search,
  getInfo,
  getEpisodeSources,
  getRecentEpisodes,
  getTopAiring,
  name: PROVIDER_NAME,
  baseUrl: BASE_URL,
};

export default zoroProvider;
