import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';
import { offlineFallback } from '@/lib/api-fallback';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET() {
  try {
    const fullUrl = `${BOT_ENGINE_URL}/portfolio/positions`;
    console.log("Fetching portfolio positions from Bot Engine:", fullUrl);
    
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
    console.log("Successfully fetched portfolio positions from Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to fetch portfolio positions from Bot Engine:', error);
    return offlineFallback();
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullUrl = `${BOT_ENGINE_URL}/portfolio/positions`;
    console.log("Creating position via Bot Engine:", fullUrl);
    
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
    console.log("Successfully created position via Bot Engine");
    return NextResponse.json(data, { status: 201 });

  } catch (error) {
    console.error('Failed to create position via Bot Engine:', error);
    return offlineFallback();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const positionId = searchParams.get('id');
    
    if (!positionId) {
      return NextResponse.json(
        { error: 'Position ID is required' },
        { status: 400 }
      );
    }

    const fullUrl = `${BOT_ENGINE_URL}/portfolio/positions?id=${positionId}`;
    console.log("Closing position via Bot Engine:", fullUrl);
    
    // Forward the request to the Bot Engine with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(fullUrl, {
      method: 'DELETE',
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
    console.log("Successfully closed position via Bot Engine");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Failed to close position via Bot Engine:', error);
    return offlineFallback();
  }
}
