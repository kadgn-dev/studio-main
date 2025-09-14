import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';
import { API_CONFIG } from '@/lib/api-config';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET(request: NextRequest) {
  try {
    const fullUrl = `${BOT_ENGINE_URL}/api/charting/patterns`;
    console.log("Fetching patterns from Bot Engine:", fullUrl);
    
    // Forward the request to the Bot Engine with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error(`Bot Engine responded with status: ${response.status} ${response.statusText}`);
      return offlineFallback();
    }

    const patternsData = await response.json();
    console.log("Successfully fetched patterns from Bot Engine");
    return NextResponse.json(patternsData);

  } catch (error) {
    console.error('Failed to fetch patterns from Bot Engine:', error);
    return offlineFallback();
  }
}
