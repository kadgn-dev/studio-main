import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';
import { offlineFallback } from '@/lib/api-fallback';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'V100';
    
    const fullUrl = `${BOT_ENGINE_URL}/price?symbol=${symbol}`;
    console.log("Fetching price data from Bot Engine:", fullUrl);
    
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

    const data = await response.json();
    console.log("Successfully fetched price data from Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to fetch price data from Bot Engine:', error);
    return offlineFallback();
  }
}
