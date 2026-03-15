// Video Stream Extractor
import * as cheerio from 'cheerio';
import { cachedRequest } from '../utils/request';
import { StreamResult, VideoSource } from '../types';

// Extract video from Vidstream/RapidStream
export async function extractVidstream(url: string): Promise<StreamResult> {
  try {
    const html = await cachedRequest<string>(url);
    const $ = cheerio.load(html);
    
    const sources: VideoSource[] = [];
    
    // Look for player configuration in scripts
    const scripts = $('script').toArray();
    
    for (const script of scripts) {
      const content = $(script).html() || '';
      
      // Try to find direct video URLs
      const patterns = [
        /https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/g,
        /https?:\/\/[^"'\s]+\.mp4[^"'\s]*/g,
        /file\s*:\s*["']([^"']+)["']/g,
        /source\s*:\s*["']([^"']+)["']/g,
      ];
      
      for (const pattern of patterns) {
        const matches = content.match(pattern);
        if (matches) {
          matches.forEach(match => {
            // Clean up the URL
            let videoUrl = match
              .replace(/^file\s*:\s*["']|^source\s*:\s*["']/, '')
              .replace(/["']$/, '');
            
            if (videoUrl.startsWith('http')) {
              sources.push({
                url: videoUrl,
                quality: detectQuality(videoUrl),
                isM3U8: videoUrl.includes('.m3u8'),
              });
            }
          });
        }
      }
    }
    
    // If no sources found, try iframe approach
    if (sources.length === 0) {
      const iframe = $('iframe').attr('src');
      if (iframe) {
        return extractFromIframe(iframe);
      }
    }
    
    return { sources };
  } catch (error) {
    console.error('Vidstream extraction error:', error);
    return { sources: [] };
  }
}

// Extract from generic iframe
async function extractFromIframe(iframeUrl: string): Promise<StreamResult> {
  try {
    const html = await cachedRequest<string>(iframeUrl);
    const $ = cheerio.load(html);
    
    const sources: VideoSource[] = [];
    
    // Common patterns for video URLs
    $('script').each((_, el) => {
      const content = $(el).html() || '';
      
      // M3U8 pattern
      const m3u8Matches = content.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/g);
      if (m3u8Matches) {
        m3u8Matches.forEach(url => {
          sources.push({
            url,
            quality: detectQuality(url),
            isM3U8: true,
          });
        });
      }
      
      // MP4 pattern
      const mp4Matches = content.match(/https?:\/\/[^"'\s]+\.mp4[^"'\s]*/g);
      if (mp4Matches) {
        mp4Matches.forEach(url => {
          sources.push({
            url,
            quality: detectQuality(url),
            isM3U8: false,
          });
        });
      }
      
      // JSON-encoded URLs
      const jsonMatch = content.match(/sources\s*:\s*(\[[\s\S]*?\])/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[1].replace(/'/g, '"'));
          parsed.forEach((source: { file?: string; src?: string; label?: string }) => {
            const videoUrl = source.file || source.src;
            if (videoUrl) {
              sources.push({
                url: videoUrl,
                quality: source.label || 'default',
                isM3U8: videoUrl.includes('.m3u8'),
              });
            }
          });
        } catch (e) {
          // JSON parsing failed, continue with other methods
        }
      }
    });
    
    return { sources };
  } catch (error) {
    console.error('Iframe extraction error:', error);
    return { sources: [] };
  }
}

// Detect quality from URL
function detectQuality(url: string): string {
  const urlLower = url.toLowerCase();
  
  if (urlLower.includes('2160') || urlLower.includes('4k')) {
    return '4K';
  }
  if (urlLower.includes('1080')) {
    return '1080p';
  }
  if (urlLower.includes('720')) {
    return '720p';
  }
  if (urlLower.includes('480')) {
    return '480p';
  }
  if (urlLower.includes('360')) {
    return '360p';
  }
  
  return 'default';
}

// Main extractor function
export async function extractVideo(embedUrl: string): Promise<StreamResult> {
  const urlLower = embedUrl.toLowerCase();
  
  // Route to appropriate extractor based on URL
  if (urlLower.includes('vidstream') || urlLower.includes('rapid')) {
    return extractVidstream(embedUrl);
  }
  
  // Default extraction
  return extractFromIframe(embedUrl);
}

const vidstreamExtractor = {
  extractVidstream,
  extractVideo,
};

export default vidstreamExtractor;
