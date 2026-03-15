// Kwik Video Extractor
import axios from 'axios';

const CLIENT = axios.create({
  timeout: 15000,
});

/**
 * Extract video source from Kwik.cx
 * @param url Kwik URL (e.g., https://kwik.cx/f/xxx)
 * @returns Direct video URL or null
 */
export async function extractKwik(url: string): Promise<string | null> {
  try {
    const { data, headers } = await CLIENT.get(url, {
      headers: {
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Referer': 'https://animepahe.si/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      },
    });

    // Method 1: Look for stream URL pattern
    const streamMatch = data.match(/stream\s*=\s*["']([^"']+)["']/);
    if (streamMatch?.[1]) {
      return streamMatch[1];
    }

    // Method 2: Look for source attribute
    const sourceMatch = data.match(/source\s*=\s*["']([^"']+)["']/);
    if (sourceMatch?.[1]) {
      return sourceMatch[1];
    }

    // Method 3: Look for m3u8 URL directly
    const m3u8Match = data.match(/(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/);
    if (m3u8Match?.[1]) {
      return m3u8Match[1];
    }

    // Method 4: Look for mp4 URL directly
    const mp4Match = data.match(/(https?:\/\/[^"'\s]+\.mp4[^"'\s]*)/);
    if (mp4Match?.[1]) {
      return mp4Match[1];
    }

    // Method 5: Try to decode packed JavaScript
    const packedMatch = data.match(/eval\(function\(p,a,c,k,e,d\).*?\)/s);
    if (packedMatch) {
      const decoded = decodePacked(packedMatch[0]);
      const decodedUrlMatch = decoded.match(/(https?:\/\/[^"'\s]+)/);
      if (decodedUrlMatch?.[1]) {
        return decodedUrlMatch[1];
      }
    }

    // Method 6: Look for post URL and parameters
    const postMatch = data.match(/\$\.(?:post|get)\s*\(\s*['"]([^'"]+)['"]/);
    if (postMatch?.[1]) {
      const postUrl = postMatch[1];
      try {
        const postResponse = await CLIENT.post(postUrl, null, {
          headers: {
            'Referer': url,
            'X-Requested-With': 'XMLHttpRequest',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        });
        
        if (typeof postResponse.data === 'string') {
          const urlMatch = postResponse.data.match(/(https?:\/\/[^"'\s]+)/);
          if (urlMatch?.[1]) {
            return urlMatch[1];
          }
        }
      } catch {
        // Continue with other methods
      }
    }

    // Method 7: Look for video src in HTML
    const videoSrcMatch = data.match(/<video[^>]*src=["']([^"']+)["']/i);
    if (videoSrcMatch?.[1]) {
      return videoSrcMatch[1];
    }

    // Method 8: Look for source tag inside video
    const sourceTagMatch = data.match(/<source[^>]*src=["']([^"']+)["']/i);
    if (sourceTagMatch?.[1]) {
      return sourceTagMatch[1];
    }

    return null;
  } catch (error) {
    console.error('Kwik extract error:', error);
    return null;
  }
}

/**
 * Get direct download link from Kwik
 * @param url Kwik download URL
 * @returns Direct download URL or null
 */
export async function getKwikDownload(url: string): Promise<string | null> {
  try {
    const response = await CLIENT.get(url, {
      headers: {
        'Referer': 'https://animepahe.si/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      maxRedirects: 0,
      validateStatus: (status) => status >= 200 && status < 400 || status === 302,
    });

    // Check for redirect location
    const location = response.headers['location'];
    if (location) {
      return location;
    }

    // Try to extract from response body
    const urlMatch = response.data?.match?.(/(https?:\/\/[^"'\s]+)/);
    return urlMatch?.[1] || null;
  } catch (error: unknown) {
    // Handle redirect response
    if (axios.isAxiosError(error) && error.response?.status === 302) {
      return error.response.headers['location'] || null;
    }
    console.error('Kwik download error:', error);
    return null;
  }
}

/**
 * Extract all available sources from Kwik
 * @param url Kwik URL
 * @returns Array of video sources with quality info
 */
export async function extractKwikSources(url: string): Promise<{
  sources: { url: string; quality: string; isM3U8: boolean }[];
}> {
  const sources: { url: string; quality: string; isM3U8: boolean }[] = [];

  const videoUrl = await extractKwik(url);
  
  if (videoUrl) {
    // Determine quality from URL
    let quality = 'default';
    const urlLower = videoUrl.toLowerCase();
    
    if (urlLower.includes('1080')) quality = '1080p';
    else if (urlLower.includes('720')) quality = '720p';
    else if (urlLower.includes('480')) quality = '480p';
    else if (urlLower.includes('360')) quality = '360p';

    sources.push({
      url: videoUrl,
      quality,
      isM3U8: videoUrl.includes('.m3u8'),
    });
  }

  return { sources };
}

/**
 * Decode packed JavaScript (Dean Edwards packer)
 */
function decodePacked(packed: string): string {
  try {
    // Match the packed pattern
    const matches = packed.match(/}\('(.+)',\s*(\d+),\s*(\d+),\s*'([^']+)'\.split\(['"]\|['"]\)/);
    
    if (!matches) {
      return packed;
    }

    const [, p, aStr, cStr, k] = matches;
    const a = parseInt(aStr, 10);
    const c = parseInt(cStr, 10);
    const kArr = k.split('|');

    // Decode base36 string to number
    const base36ToNum = (str: string): number => parseInt(str, 36);

    // Unpack function
    const unpack = (p: string, c: number): string => {
      let result = p;
      
      // Replace each numbered placeholder
      for (let i = c; i >= 0; i--) {
        if (kArr[i]) {
          const placeholder = '\\b' + i.toString(a);
          const regex = new RegExp(placeholder, 'g');
          result = result.replace(regex, kArr[i]);
        }
      }
      
      return result;
    };

    // Simple eval replacement for common patterns
    let result = p;
    
    // Replace \x escaped characters
    result = result.replace(/\\x([0-9a-f]{2})/gi, (_, hex) => 
      String.fromCharCode(parseInt(hex, 16))
    );

    // Apply unpacking
    result = unpack(result, c);

    return result;
  } catch (error) {
    console.error('Decode packed error:', error);
    return packed;
  }
}

const kwikExtractor = {
  extractKwik,
  getKwikDownload,
  extractKwikSources,
};

export default kwikExtractor;
