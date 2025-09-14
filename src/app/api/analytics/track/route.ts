import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { rateLimiters } from '@/lib/rate-limiter';

interface AnalyticsEvent {
  event: string;
  properties?: Record<string, unknown>;
  timestamp?: string;
  userId?: string;
  sessionId?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting for analytics tracking
    const clientIP = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    const rateLimitResult = rateLimiters.general.isAllowed(`analytics:${clientIP}`);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Analytics tracking rate limit exceeded' },
        { 
          status: 429,
          headers: rateLimiters.general.getHeaders(`analytics:${clientIP}`)
        }
      );
    }

    const event: AnalyticsEvent = await request.json();
    
    // Validate event structure
    if (!event.event || typeof event.event !== 'string') {
      return NextResponse.json(
        { error: 'Invalid event structure. Event name is required.' },
        { status: 400 }
      );
    }

    // Sanitize and validate event data
    const sanitizedEvent: AnalyticsEvent = {
      event: event.event,
      properties: sanitizeProperties(event.properties),
      timestamp: event.timestamp || new Date().toISOString(),
      userId: event.userId,
      sessionId: event.sessionId
    };

    // Store event (in production, this would go to a database)
    await storeAnalyticsEvent(sanitizedEvent);

    // Send to external analytics services if configured
    await sendToExternalServices(sanitizedEvent);

    return NextResponse.json(
      { 
        success: true, 
        message: 'Event tracked successfully',
        eventId: generateEventId()
      },
      {
        status: 200,
        headers: rateLimiters.general.getHeaders(`analytics:${clientIP}`)
      }
    );

  } catch (error) {
    console.error('Analytics tracking error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to track analytics event',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

function sanitizeProperties(properties?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!properties) return undefined;

  const sanitized: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(properties)) {
    // Remove sensitive data
    if (isSensitiveKey(key)) {
      continue;
    }
    
    // Sanitize value
    if (typeof value === 'string') {
      sanitized[key] = value.substring(0, 1000); // Limit string length
    } else if (typeof value === 'number' && isFinite(value)) {
      sanitized[key] = value;
    } else if (typeof value === 'boolean') {
      sanitized[key] = value;
    } else if (value instanceof Date) {
      sanitized[key] = value.toISOString();
    } else if (typeof value === 'object' && value !== null) {
      // Recursively sanitize nested objects (with depth limit)
      sanitized[key] = sanitizeNestedObject(value, 2);
    }
  }
  
  return sanitized;
}

function isSensitiveKey(key: string): boolean {
  const sensitiveKeys = [
    'password', 'token', 'secret', 'key', 'auth', 'credential',
    'ssn', 'social', 'credit', 'card', 'bank', 'account'
  ];
  
  return sensitiveKeys.some(sensitive => 
    key.toLowerCase().includes(sensitive.toLowerCase())
  );
}

function sanitizeNestedObject(obj: unknown, maxDepth: number): unknown {
  if (maxDepth <= 0 || typeof obj !== 'object' || obj === null) {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.slice(0, 10).map(item => sanitizeNestedObject(item, maxDepth - 1));
  }
  
  const sanitized: Record<string, unknown> = {};
  const entries = Object.entries(obj as Record<string, unknown>).slice(0, 20); // Limit object size
  
  for (const [key, value] of entries) {
    if (!isSensitiveKey(key)) {
      sanitized[key] = sanitizeNestedObject(value, maxDepth - 1);
    }
  }
  
  return sanitized;
}

async function storeAnalyticsEvent(event: AnalyticsEvent): Promise<void> {
  try {
    // In production, this would store to a database
    // For now, we'll just log it
    console.log('Storing analytics event:', {
      event: event.event,
      timestamp: event.timestamp,
      userId: event.userId,
      sessionId: event.sessionId,
      propertiesCount: event.properties ? Object.keys(event.properties).length : 0
    });
    
    // Here you would typically:
    // 1. Connect to your database
    // 2. Insert the event record
    // 3. Handle any database errors
    
  } catch (error) {
    console.error('Failed to store analytics event:', error);
    throw error;
  }
}

async function sendToExternalServices(event: AnalyticsEvent): Promise<void> {
  try {
    // Send to external analytics services
    const promises: Promise<void>[] = [];
    
    // Google Analytics 4 (if configured)
    if (process.env.GOOGLE_ANALYTICS_MEASUREMENT_ID) {
      promises.push(sendToGoogleAnalytics(event));
    }
    
    // Mixpanel (if configured)
    if (process.env.MIXPANEL_TOKEN) {
      promises.push(sendToMixpanel(event));
    }
    
    // Custom webhook (if configured)
    if (process.env.ANALYTICS_WEBHOOK_URL) {
      promises.push(sendToWebhook(event));
    }
    
    await Promise.allSettled(promises);
    
  } catch (error) {
    console.error('Failed to send to external services:', error);
    // Don't throw - external service failures shouldn't break the main flow
  }
}

async function sendToGoogleAnalytics(event: AnalyticsEvent): Promise<void> {
  try {
    const measurementId = process.env.GOOGLE_ANALYTICS_MEASUREMENT_ID;
    const apiSecret = process.env.GOOGLE_ANALYTICS_API_SECRET;
    
    if (!measurementId || !apiSecret) {
      return;
    }
    
    const payload = {
      client_id: event.sessionId || 'anonymous',
      events: [{
        name: event.event,
        params: {
          ...event.properties,
          timestamp_micros: new Date(event.timestamp || Date.now()).getTime() * 1000
        }
      }]
    };
    
    const response = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${apiSecret}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      }
    );
    
    if (!response.ok) {
      throw new Error(`Google Analytics request failed: ${response.status}`);
    }
    
  } catch (error) {
    console.error('Failed to send to Google Analytics:', error);
  }
}

async function sendToMixpanel(event: AnalyticsEvent): Promise<void> {
  try {
    const token = process.env.MIXPANEL_TOKEN;
    
    if (!token) {
      return;
    }
    
    const payload = {
      event: event.event,
      properties: {
        ...event.properties,
        token,
        time: new Date(event.timestamp || Date.now()).getTime() / 1000,
        distinct_id: event.userId || event.sessionId || 'anonymous'
      }
    };
    
    const response = await fetch('https://api.mixpanel.com/track', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([payload])
    });
    
    if (!response.ok) {
      throw new Error(`Mixpanel request failed: ${response.status}`);
    }
    
  } catch (error) {
    console.error('Failed to send to Mixpanel:', error);
  }
}

async function sendToWebhook(event: AnalyticsEvent): Promise<void> {
  try {
    const webhookUrl = process.env.ANALYTICS_WEBHOOK_URL;
    
    if (!webhookUrl) {
      return;
    }
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'NeuraTradic-Dashboard/1.0'
      },
      body: JSON.stringify(event)
    });
    
    if (!response.ok) {
      throw new Error(`Webhook request failed: ${response.status}`);
    }
    
  } catch (error) {
    console.error('Failed to send to webhook:', error);
  }
}

function generateEventId(): string {
  return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
