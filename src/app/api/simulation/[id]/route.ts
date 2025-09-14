import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { API_CONFIG } from '@/lib/api-config';
import { offlineFallback } from '@/lib/api-fallback';

// Use the centralized API configuration
const BOT_ENGINE_URL = API_CONFIG.BOT_ENGINE_URL;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    
    if (action === 'status') {
      const fullUrl = `${BOT_ENGINE_URL}/api/v1/simulation/status/${id}`;
      console.log("Fetching simulation status from Bot Engine:", fullUrl);
      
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
      console.log("Successfully fetched simulation status from Bot Engine");
      return NextResponse.json(data);
    } else {
      const fullUrl = `${BOT_ENGINE_URL}/api/v1/simulation/results/${id}`;
      console.log("Fetching simulation results from Bot Engine:", fullUrl);
      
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
      console.log("Successfully fetched simulation results from Bot Engine");
      return NextResponse.json(data);
    }
  } catch (error) {
    console.error('Failed to fetch simulation from Bot Engine:', error);
    return offlineFallback();
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    
    if (action === 'cancel') {
      const fullUrl = `${BOT_ENGINE_URL}/api/v1/simulation/stop/${id}`;
      console.log("Cancelling simulation via Bot Engine:", fullUrl);
      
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
      console.log("Successfully cancelled simulation via Bot Engine");
      return NextResponse.json(data);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Failed to update simulation via Bot Engine:', error);
    return offlineFallback();
  }
}
