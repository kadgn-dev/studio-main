import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';
import { offlineFallback } from '@/lib/api-fallback';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET() {
  try {
    const fullUrl = `${BOT_ENGINE_URL}/trading-configuration`;
    console.log("Fetching trading configuration from Bot Engine:", fullUrl);
    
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
    console.log("Successfully fetched trading configuration from Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to fetch trading configuration from Bot Engine:', error);
    return offlineFallback();
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullUrl = `${BOT_ENGINE_URL}/trading-configuration`;
    console.log("Updating trading configuration via Bot Engine:", fullUrl);
    
    // Forward the request to the Bot Engine with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error(`Bot Engine responded with status: ${response.status} ${response.statusText}`);
      return offlineFallback();
    }

    const data = await response.json();
    console.log("Successfully updated trading configuration via Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to update trading configuration via Bot Engine:', error);
    return offlineFallback();
  }
}
