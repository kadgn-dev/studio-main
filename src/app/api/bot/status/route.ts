import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';
import { offlineFallback } from '@/lib/api-fallback';
import { botEngineLogger } from '@/services/api-logger';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET() {
  const startTime = Date.now();
  const fullUrl = `${BOT_ENGINE_URL}/bot/status`;
  
  // Log API call start
  botEngineLogger.logStart('/bot/status', 'GET', { url: fullUrl });
  
  try {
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
    const duration = Date.now() - startTime;

    if (!response.ok) {
      botEngineLogger.logError('/bot/status', 'GET', `HTTP ${response.status}: ${response.statusText}`, duration);
      return offlineFallback();
    }

    const data = await response.json();
    botEngineLogger.logSuccess('/bot/status', 'GET', response.status, duration, { dataKeys: Object.keys(data) });
    return NextResponse.json(data);

  } catch (error) {
    const duration = Date.now() - startTime;
    botEngineLogger.logError('/bot/status', 'GET', error instanceof Error ? error : new Error(String(error)), duration);
    return offlineFallback();
  }
}

export async function POST(request: NextRequest) {
  const fullUrl = `${BOT_ENGINE_URL}/health`;
  console.log("Sending POST request to Bot Engine:", fullUrl);
  
  try {
    const body = await request.json();
    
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
      console.error(`Bot Engine POST responded with status: ${response.status} ${response.statusText}`);
      return offlineFallback();
    }

    const data = await response.json();
    console.log("Successfully sent POST request to Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to send command to Bot Engine:', error);
    return offlineFallback();
  }
}
