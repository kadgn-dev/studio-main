import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';
import { offlineFallback } from '@/lib/api-fallback';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET() {
  try {
    const fullUrl = `${BOT_ENGINE_URL}/api/engine/status`;
    console.log("Fetching engine status from Bot Engine:", fullUrl);
    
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
    console.log("Successfully fetched engine status from Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to fetch engine status from Bot Engine:', error);
    return offlineFallback();
  }
}

export async function POST() {
  try {
    const fullUrl = `${BOT_ENGINE_URL}/api/engine/status`;
    console.log("Sending engine status request to Bot Engine:", fullUrl);
    
    // Forward the request to the Bot Engine with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(fullUrl, {
      method: 'POST',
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
    console.log("Successfully sent engine status request to Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to send engine status request to Bot Engine:', error);
    return offlineFallback();
  }
}
