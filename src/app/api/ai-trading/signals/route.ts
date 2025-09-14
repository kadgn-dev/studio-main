import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { offlineFallback } from '@/lib/api-fallback';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'all';
    const timeframe = searchParams.get('timeframe') || '1h';
    const limit = parseInt(searchParams.get('limit') || '50');

    // Mock AI trading signals data
    const signals = [
      {
        id: 'sig_001',
        symbol: 'V100',
        timeframe: '1h',
        type: 'buy',
        strength: 'strong',
        confidence: 87.5,
        price: 1.2567,
        target: 1.2850,
        stopLoss: 1.2300,
        riskReward: 2.8,
        model: 'ensemble_v2',
        features: {
          rsi: 35.2,
          macd: 0.0012,
          bollinger: 'oversold',
          volume: 'high',
          trend: 'bullish'
        },
        timestamp: '2024-01-15T14:30:00Z',
        expiresAt: '2024-01-15T18:30:00Z',
        status: 'active',
        priority: 'high'
      },
      {
        id: 'sig_002',
        symbol: 'B500',
        timeframe: '4h',
        type: 'sell',
        strength: 'medium',
        confidence: 72.3,
        price: 2.3789,
        target: 2.3200,
        stopLoss: 2.4100,
        riskReward: 2.1,
        model: 'lstm_v1',
        features: {
          rsi: 68.7,
          macd: -0.0008,
          bollinger: 'overbought',
          volume: 'medium',
          trend: 'bearish'
        },
        timestamp: '2024-01-15T12:00:00Z',
        expiresAt: '2024-01-16T12:00:00Z',
        status: 'active',
        priority: 'medium'
      },
      {
        id: 'sig_003',
        symbol: 'G200',
        timeframe: '15m',
        type: 'buy',
        strength: 'weak',
        confidence: 58.9,
        price: 1.0123,
        target: 1.0180,
        stopLoss: 1.0080,
        riskReward: 1.4,
        model: 'transformer_v3',
        features: {
          rsi: 42.1,
          macd: 0.0003,
          bollinger: 'neutral',
          volume: 'low',
          trend: 'sideways'
        },
        timestamp: '2024-01-15T13:45:00Z',
        expiresAt: '2024-01-15T16:45:00Z',
        status: 'active',
        priority: 'low'
      },
      {
        id: 'sig_004',
        symbol: 'S300',
        timeframe: '1h',
        type: 'sell',
        strength: 'strong',
        confidence: 91.2,
        price: 0.9876,
        target: 0.9650,
        stopLoss: 1.0050,
        riskReward: 3.2,
        model: 'ensemble_v2',
        features: {
          rsi: 78.5,
          macd: -0.0015,
          bollinger: 'overbought',
          volume: 'very_high',
          trend: 'bearish'
        },
        timestamp: '2024-01-15T11:20:00Z',
        expiresAt: '2024-01-15T15:20:00Z',
        status: 'active',
        priority: 'critical'
      },
      {
        id: 'sig_005',
        symbol: 'V100',
        timeframe: '4h',
        type: 'buy',
        strength: 'medium',
        confidence: 76.8,
        price: 1.2450,
        target: 1.2750,
        stopLoss: 1.2200,
        riskReward: 2.0,
        model: 'cnn_lstm_v1',
        features: {
          rsi: 38.9,
          macd: 0.0009,
          bollinger: 'oversold',
          volume: 'high',
          trend: 'bullish'
        },
        timestamp: '2024-01-15T08:00:00Z',
        expiresAt: '2024-01-16T08:00:00Z',
        status: 'expired',
        priority: 'medium'
      }
    ];

    // Filter signals based on query parameters
    let filteredSignals = signals;
    
    if (symbol !== 'all') {
      filteredSignals = filteredSignals.filter(signal => signal.symbol === symbol);
    }
    
    if (timeframe !== 'all') {
      filteredSignals = filteredSignals.filter(signal => signal.timeframe === timeframe);
    }

    // Sort by confidence and timestamp
    filteredSignals = filteredSignals
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, limit);

    // Calculate summary statistics
    const summary = {
      totalSignals: filteredSignals.length,
      activeSignals: filteredSignals.filter(s => s.status === 'active').length,
      expiredSignals: filteredSignals.filter(s => s.status === 'expired').length,
      averageConfidence: filteredSignals.reduce((sum, s) => sum + s.confidence, 0) / filteredSignals.length,
      buySignals: filteredSignals.filter(s => s.type === 'buy').length,
      sellSignals: filteredSignals.filter(s => s.type === 'sell').length,
      highPrioritySignals: filteredSignals.filter(s => s.priority === 'high' || s.priority === 'critical').length,
      symbols: [...new Set(filteredSignals.map(s => s.symbol))],
      timeframes: [...new Set(filteredSignals.map(s => s.timeframe))],
      models: [...new Set(filteredSignals.map(s => s.model))]
    };

    return NextResponse.json({
      signals: filteredSignals,
      summary,
      lastUpdated: new Date().toISOString(),
      query: { symbol, timeframe, limit }
    });
  } catch (error) {
    console.error('Error fetching AI trading signals:', error);
    return offlineFallback();
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Mock signal creation/validation
    const newSignal = {
      id: `sig_${Date.now()}`,
      symbol: body.symbol,
      timeframe: body.timeframe || '1h',
      type: body.type,
      strength: body.strength || 'medium',
      confidence: body.confidence || 50.0,
      price: body.price,
      target: body.target,
      stopLoss: body.stopLoss,
      riskReward: body.riskReward || 1.0,
      model: body.model || 'manual',
      features: body.features || {},
      timestamp: new Date().toISOString(),
      expiresAt: body.expiresAt || new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours default
      status: 'active',
      priority: body.priority || 'medium'
    };

    return NextResponse.json(newSignal, { status: 201 });
  } catch (error) {
    console.error('Error creating signal:', error);
    return offlineFallback();
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const signalId = searchParams.get('id');
    const body = await request.json();
    
    if (!signalId) {
      return NextResponse.json(
        { error: 'Signal ID is required' },
        { status: 400 }
      );
    }

    // Mock signal update
    const updatedSignal = {
      id: signalId,
      ...body,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json(updatedSignal);
  } catch (error) {
    console.error('Error updating signal:', error);
    return offlineFallback();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const signalId = searchParams.get('id');
    
    if (!signalId) {
      return NextResponse.json(
        { error: 'Signal ID is required' },
        { status: 400 }
      );
    }

    // Mock signal deletion
    return NextResponse.json({ 
      message: `Signal ${signalId} deleted successfully`,
      deletedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error deleting signal:', error);
    return offlineFallback();
  }
}
