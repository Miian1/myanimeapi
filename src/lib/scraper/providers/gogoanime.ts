// GogoAnime Provider
import * as cheerio from 'cheerio';
import { cachedRequest, formatEpisodeId, extractEpisodeNumber, cleanTitle } from '../utils/request';
import { AnimeResult, AnimeInfo, Episode, SearchResponse } from '../types';

const BASE_URL = 'https://gogoanime3.co';
const PROVIDER_NAME = 'gogoanime';

export async function search(query: string, page: number = 1): Promise<SearchResponse> {
  try {
    const searchUrl = `${BASE_URL}/search.html?keyword=${encodeURIComponent(query)}&page=${page}`;
    const html = await cachedRequest<string>(searchUrl);
    const $ = cheerio.load(html);
    
    const results: AnimeResult[] = [];
    
    $('ul.items li').each((_, el) => {
      const element = $(el);
      const titleElement = element.find('p.name a');
      const title = cleanTitle(titleElement.text());
      const href = titleElement.attr('href') || '';
      const id = href.replace('/category/', '');
      const image = element.find('img').attr('src') || '';
      const releaseDate = element.find('p.released').text().trim();
      
      // Check if it's dubbed
      const subOrDub = title.toLowerCase().includes('(dub)') ? 'dub' : 'sub';
      
      results.push({
        id,
        title,
        image,
        releaseDate: releaseDate.replace('Released: ', ''),
        subOrDub,
        url: `${BASE_URL}${href}`,
      });
    });
    
    // Check for next page
    const hasNextPage = $('.pagination-list li:last-child a').length > 0;
    
    return {
      provider: PROVIDER_NAME,
      results,
      hasNextPage,
      currentPage: page,
    };
  } catch (error) {
    console.error('GogoAnime search error:', error);
    return {
      provider: PROVIDER_NAME,
      results: [],
    };
  }
}

export async function getInfo(animeId: string): Promise<AnimeInfo | null> {
  try {
    const animeUrl = `${BASE_URL}/category/${animeId}`;
    const html = await cachedRequest<string>(animeUrl);
    const $ = cheerio.load(html);
    
    const title = cleanTitle($('.anime_info_body_bg h1').text());
    const image = $('.anime_info_body_bg img').attr('src') || '';
    
    // Extract metadata
    let description = '';
    let status = '';
    let releaseDate = '';
    let type = '';
    const genres: string[] = [];
    
    $('.anime_info_body_bg .anime_info_body p.type').each((_, el) => {
      const text = $(el).text().toLowerCase();
      const value = $(el).find('a').text() || $(el).contents().last().text();
      
      if (text.includes('plot')) {
        description = $(el).find('span').text() || value;
      } else if (text.includes('status')) {
        status = value.trim();
      } else if (text.includes('released')) {
        releaseDate = value.trim();
      } else if (text.includes('type')) {
        type = value.trim();
      } else if (text.includes('genre')) {
        $(el).find('a').each((_, a) => {
          genres.push($(a).text().trim());
        });
      }
    });
    
    // Get episode range
    const episodeRange = $('#episode_page li:last-child a').attr('ep_end') || '0';
    const totalEpisodes = parseInt(episodeRange, 10);
    
    // Build episode list
    const episodes: Episode[] = [];
    const movieId = $('#movie_id').attr('value') || '';
    const alias = $('#alias_anime').attr('value') || '';
    
    for (let i = 1; i <= Math.min(totalEpisodes, 100); i++) { // Limit to 100 episodes for performance
      const episodeId = `${animeId}-episode-${i}`;
      episodes.push({
        id: episodeId,
        number: i,
        title: `Episode ${i}`,
        url: `${BASE_URL}/${episodeId}`,
      });
    }
    
    const subOrDub = title.toLowerCase().includes('(dub)') ? 'dub' : 'sub';
    
    return {
      id: animeId,
      title,
      image,
      description: description.replace(/"/g, ''),
      status,
      releaseDate: releaseDate.replace('Released: ', ''),
      genres,
      subOrDub,
      type: type || 'TV',
      episodes,
      totalEpisodes,
      url: animeUrl,
    };
  } catch (error) {
    console.error('GogoAnime getInfo error:', error);
    return null;
  }
}

export async function getEpisodeSources(episodeId: string): Promise<{ sources: { url: string; quality: string }[] } | null> {
  try {
    const episodeUrl = `${BASE_URL}/${episodeId}`;
    const html = await cachedRequest<string>(episodeUrl);
    const $ = cheerio.load(html);
    
    // Find the streaming link
    const iframeSrc = $('.play-video iframe').attr('src') || '';
    
    if (!iframeSrc) {
      return null;
    }
    
    // Extract the streaming URL from the embedded player
    // GogoAnime typically uses streamtape, vidstream, or similar
    const sources: { url: string; quality: string }[] = [];
    
    // Try to get the direct video link from various sources
    if (iframeSrc.includes('streaming.php') || iframeSrc.includes('embedplus')) {
      // Get the actual streaming URL
      const embedUrl = iframeSrc.startsWith('//') ? `https:${iframeSrc}` : iframeSrc;
      const embedHtml = await cachedRequest<string>(embedUrl);
      const embed$ = cheerio.load(embedHtml);
      
      // Look for m3u8 links in the page
      const scripts = embed$('script').toArray();
      for (const script of scripts) {
        const content = embed$(script).html() || '';
        
        // Try to find m3u8 URL
        const m3u8Match = content.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/g);
        if (m3u8Match) {
          sources.push({
            url: m3u8Match[0],
            quality: 'default',
          });
        }
        
        // Try to find mp4 URL
        const mp4Match = content.match(/https?:\/\/[^"'\s]+\.mp4[^"'\s]*/g);
        if (mp4Match) {
          sources.push({
            url: mp4Match[0],
            quality: 'default',
          });
        }
      }
    }
    
    // If no sources found, return the iframe URL for external players
    if (sources.length === 0) {
      sources.push({
        url: iframeSrc.startsWith('//') ? `https:${iframeSrc}` : iframeSrc,
        quality: 'embed',
      });
    }
    
    return { sources };
  } catch (error) {
    console.error('GogoAnime getEpisodeSources error:', error);
    return null;
  }
}

export async function getRecentEpisodes(page: number = 1): Promise<AnimeResult[]> {
  try {
    const url = `${BASE_URL}/?page=${page}`;
    const html = await cachedRequest<string>(url);
    const $ = cheerio.load(html);
    
    const results: AnimeResult[] = [];
    
    $('.last_episodes li').each((_, el) => {
      const element = $(el);
      const title = cleanTitle(element.find('.name a').text());
      const href = element.find('.name a').attr('href') || '';
      const image = element.find('img').attr('src') || '';
      const episode = element.find('.episode').text().trim();
      
      results.push({
        id: href.replace('/', ''),
        title,
        image,
        releaseDate: episode,
        url: `${BASE_URL}${href}`,
      });
    });
    
    return results;
  } catch (error) {
    console.error('GogoAnime getRecentEpisodes error:', error);
    return [];
  }
}

export async function getPopular(page: number = 1): Promise<AnimeResult[]> {
  try {
    const url = `${BASE_URL}/popular.html?page=${page}`;
    const html = await cachedRequest<string>(url);
    const $ = cheerio.load(html);
    
    const results: AnimeResult[] = [];
    
    $('.last_episodes li').each((_, el) => {
      const element = $(el);
      const title = cleanTitle(element.find('.name a').text());
      const href = element.find('.name a').attr('href') || '';
      const image = element.find('img').attr('src') || '';
      
      results.push({
        id: href.replace('/category/', ''),
        title,
        image,
        url: `${BASE_URL}${href}`,
      });
    });
    
    return results;
  } catch (error) {
    console.error('GogoAnime getPopular error:', error);
    return [];
  }
}

const gogoanimeProvider = {
  search,
  getInfo,
  getEpisodeSources,
  getRecentEpisodes,
  getPopular,
  name: PROVIDER_NAME,
  baseUrl: BASE_URL,
};

export default gogoanimeProvider;
