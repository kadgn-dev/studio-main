import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';
import { offlineFallback } from '@/lib/api-fallback';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    
    if (action === 'all') {
      const fullUrl = `${BOT_ENGINE_URL}/api/v1/simulation/all`;
      console.log("Fetching simulations from Bot Engine:", fullUrl);
      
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
      console.log("Successfully fetched simulations from Bot Engine");
      return NextResponse.json(data);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Failed to fetch simulations from Bot Engine:', error);
    return offlineFallback();
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullUrl = `${BOT_ENGINE_URL}/api/v1/simulation/start`;
    console.log("Starting simulation via Bot Engine:", fullUrl);
    
    // Forward the request to the Bot Engine with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout for simulation start
    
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
    console.log("Successfully started simulation via Bot Engine");
    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to start simulation via Bot Engine:', error);
    return offlineFallback();
  }
}
