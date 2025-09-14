import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("Unified request received:", body);
    
    // Forward the request to the Bot Engine
    const response = await fetch(`${BOT_ENGINE_URL}/api/unified/request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      console.error(`Bot Engine unified request failed: ${response.status} ${response.statusText}`);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'BOT_ENGINE_ERROR',
            message: `Bot Engine responded with ${response.status}: ${response.statusText}`,
            details: { status: response.status, statusText: response.statusText }
          },
          request_id: body.request_id || `req_${Date.now()}`,
          timestamp: new Date().toISOString(),
          version: 'v1',
          execution_time_ms: 0
        },
        { status: 503 }
      );
    }

    const data = await response.json();
    console.log("Unified request successful");
    return NextResponse.json(data);

  } catch (error) {
    console.error('Unified request failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'REQUEST_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: { error: String(error) }
        },
        request_id: `req_${Date.now()}`,
        timestamp: new Date().toISOString(),
        version: 'v1',
        execution_time_ms: 0
      },
      { status: 500 }
    );
  }
}
