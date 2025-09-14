import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string; timeframe: string }> }
) {
  const { symbol, timeframe } = await params;
  
  // Generate mock OHLCV data based on timeframe
  const dataPoints = getDataPointsForTimeframe(timeframe);
  const basePrice = getBasePrice(symbol);
  
  const chartData = generateOHLCVData(basePrice, dataPoints);
  
  return NextResponse.json({
    symbol,
    timeframe,
    data: chartData,
    timestamp: new Date().toISOString()
  });
}

function getDataPointsForTimeframe(timeframe: string): number {
  const timeframes: Record<string, number> = {
    '1M': 1,
    '5M': 5,
    '15M': 15,
    '30M': 30,
    '1H': 24,
    '4H': 6 * 24,
    '1D': 30,
    '1W': 12,
    '1MN': 12
  };
  
  return timeframes[timeframe] || 24;
}

function getBasePrice(symbol: string): number {
  const basePrices: Record<string, number> = {
    'Volatility 75 Index': 4500,
    'Volatility 100 Index': 6500,
    'Volatility 150 Index': 8500,
    'Boom 500 Index': 12000,
    'Crash 1000 Index': 8000,
    'EURUSD': 1.0850,
    'GBPUSD': 1.2650,
    'USDJPY': 149.50,
    'AUDUSD': 0.6550,
    'USDCAD': 1.3650
  };
  
  return basePrices[symbol] || 1000;
}

function generateOHLCVData(basePrice: number, dataPoints: number) {
  const data = [];
  let currentPrice = basePrice;
  const now = new Date();
  
  for (let i = dataPoints; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000); // 1 hour intervals
    
    // Generate realistic price movement
    const volatility = 0.02; // 2% volatility
    const change = (Math.random() - 0.5) * volatility * currentPrice;
    const open = currentPrice;
    const close = currentPrice + change;
    
    // Generate high and low within the candle
    const high = Math.max(open, close) + Math.random() * volatility * currentPrice * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * currentPrice * 0.5;
    
    const volume = Math.floor(Math.random() * 1000000) + 100000;
    
    data.push({
      timestamp: timestamp.toISOString(),
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume
    });
    
    currentPrice = close;
  }
  
  return data;
}
