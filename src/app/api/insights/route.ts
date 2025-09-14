import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET(request: NextRequest) {
  try {
    console.log("Insights request received");
    
    // Forward the request to the Bot Engine
    const response = await fetch(`${BOT_ENGINE_URL}/insights`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`Bot Engine insights failed: ${response.status} ${response.statusText}`);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'BOT_ENGINE_ERROR',
            message: `Bot Engine responded with ${response.status}: ${response.statusText}`,
            details: { status: response.status, statusText: response.statusText }
          }
        },
        { status: 503 }
      );
    }

    const data = await response.json();
    console.log("Insights request successful");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Insights request failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'REQUEST_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: { error: String(error) }
        }
      },
      { status: 500 }
    );
  }
}
