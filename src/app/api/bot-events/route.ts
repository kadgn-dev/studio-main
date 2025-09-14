import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

// In-memory storage for bot events (in production, use a database)
let botEvents: BotEvent[] = [];

// Types for bot events
interface BotEvent {
  event_type: string;
  data: unknown;
  source: string;
  timestamp?: string;
}

// Note: Unused interfaces removed for cleaner code

// Validate authorization
function validateAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return false;
  }
  
  // Check for Bearer token
  const token = authHeader.replace('Bearer ', '');
  return token === 'neuratradic-bot-key';
}

// POST endpoint to receive bot events
export async function POST(request: NextRequest) {
  try {
    // Validate authorization
    if (!validateAuth(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse the request body
    const event = await request.json() as BotEvent;
    
    // Validate required fields
    if (!event.event_type || !event.data || !event.source) {
      return NextResponse.json(
        { error: 'Missing required fields: event_type, data, source' },
        { status: 400 }
      );
    }

    // Add timestamp if not provided
    if (!event.timestamp) {
      event.timestamp = new Date().toISOString();
    }

    // Store the event
    botEvents.push(event);
    
    // Keep only the last 1000 events to prevent memory issues
    if (botEvents.length > 1000) {
      botEvents = botEvents.slice(-1000);
    }

    // Note: Real-time updates removed as they cannot be implemented in API routes

    // Log the event
    console.log(`Bot Event Received: ${event.event_type} from ${event.source}`, {
      timestamp: event.timestamp,
      data: event.data
    });

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Event received successfully',
      event_id: botEvents.length,
      timestamp: event.timestamp
    });

  } catch (error) {
    console.error('Error processing bot event:', error);
    return offlineFallback();
  }
}

// GET endpoint to retrieve bot events
export async function GET(request: NextRequest) {
  try {
    // Validate authorization
    if (!validateAuth(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventType = searchParams.get('event_type');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Filter events by type if specified
    let filteredEvents = botEvents;
    if (eventType) {
      filteredEvents = botEvents.filter(event => event.event_type === eventType);
    }

    // Apply pagination
    const paginatedEvents = filteredEvents.slice(offset, offset + limit);

    // Get event statistics
    const eventStats = {
      total_events: botEvents.length,
      filtered_events: filteredEvents.length,
      event_types: [...new Set(botEvents.map(e => e.event_type))],
      latest_event: botEvents.length > 0 ? botEvents[botEvents.length - 1].timestamp : null
    };

    return NextResponse.json({
      success: true,
      events: paginatedEvents,
      stats: eventStats,
      pagination: {
        limit,
        offset,
        total: filteredEvents.length,
        has_more: offset + limit < filteredEvents.length
      }
    });

  } catch (error) {
    console.error('Error retrieving bot events:', error);
    return offlineFallback();
  }
}

// Note: Utility functions removed as they cannot be exported from API routes
