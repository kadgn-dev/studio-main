
"use client";

import { ArrowUp, ArrowDown, CheckCircle, XCircle, BrainCircuit, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

import type { Signal, TradingConfiguration } from "@/types";


interface LiveSignalsWidgetProps {
  signals: Signal[];
  onApproveTrade: (signalId: string) => void;
  onRejectTrade: (signalId: string) => void;
  tradingMode: TradingConfiguration['tradingMode'];
}

const PriceDetail = ({ label, value, colorClass }: { label: string; value: string | number, colorClass?: string }) => (
    <div className="flex flex-col items-center">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={`text-lg font-semibold ${colorClass}`}>{value}</span>
    </div>
);

const SignalCard = ({ signal, onApprove, onReject, tradingMode }: { signal: Signal; onApprove: (id: string) => void; onReject: (id: string) => void; tradingMode: TradingConfiguration['tradingMode'] }) => {
    const isBuy = signal.direction === 'BUY';
    const directionColor = isBuy ? 'text-green-400' : 'text-red-400';
    const directionBg = isBuy ? 'bg-green-500/20' : 'bg-red-500/20';
    const stopLossColor = !isBuy ? 'text-green-400' : 'text-red-400';
    const takeProfitColor = isBuy ? 'text-green-400' : 'text-red-400';

    const statusConfig = {
        'PENDING REVIEW': { text: 'PENDING REVIEW', color: 'bg-yellow-500/80 text-white' },
        'AUTO EXECUTED': { text: 'AUTO EXECUTED', color: 'bg-green-500/80 text-white' },
        'REJECTED': { text: 'REJECTED', color: 'bg-red-500/80 text-white' },
        'EXECUTED': { text: 'EXECUTED', color: 'bg-blue-500/80 text-white' },
        'EXECUTING': { text: 'EXECUTING...', color: 'bg-blue-500/80 text-white' },
        'REJECTING': { text: 'REJECTING...', color: 'bg-red-500/80 text-white' }
    };
    
    const currentStatus = statusConfig[signal.status];
    const isActionInProgress = signal.status === 'EXECUTING' || signal.status === 'REJECTING';
    const showActionButtons = signal.status === 'PENDING REVIEW' && tradingMode === 'Semi-Automated';

    const getFooterText = () => {
        switch(signal.status) {
            case 'AUTO EXECUTED': return `Automatically executed at ${signal.entryPrice.toFixed(2)}`;
            case 'EXECUTED': return `Manually approved at ${signal.entryPrice.toFixed(2)}`;
            case 'REJECTED': return 'Trade signal was rejected.';
            case 'PENDING REVIEW':
                return tradingMode === 'Fully-Automated' ? 'Awaiting automatic execution...' : 'Awaiting manual approval...';
            case 'EXECUTING': return 'Sending approval to the bot engine...';
            case 'REJECTING': return 'Sending rejection to the bot engine...';
            default: return `Signal received`;
        }
    }


    return (
        <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
                <div className="flex items-center gap-4">
                    <Badge className={`flex items-center gap-2 text-base px-3 py-1 ${directionBg} ${directionColor} border-none`}>
                        {isBuy ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                        {signal.direction}
                    </Badge>
                    <Badge variant="outline">{signal.type}</Badge>
                    <Badge variant="outline">{signal.confidence}% Confidence</Badge>
                    <Badge variant="outline">R/R: {signal.riskRewardRatio}:1</Badge>
                </div>
                {currentStatus && <Badge className={`text-xs ${currentStatus.color}`}>{currentStatus.text}</Badge>}
            </CardHeader>
            <CardContent className="grid grid-cols-5 gap-4 text-center border-y border-border/50 py-4">
                <PriceDetail label="Entry Price" value={signal.entryPrice.toFixed(2)} colorClass={directionColor} />
                <PriceDetail label="Stop Loss" value={signal.stopLoss.toFixed(2)} colorClass={stopLossColor} />
                <PriceDetail label="TP1" value={signal.tp1.toFixed(2)} colorClass={takeProfitColor} />
                <PriceDetail label="TP2" value={signal.tp2.toFixed(2)} colorClass={takeProfitColor} />
                <PriceDetail label="TP3" value={signal.tp3.toFixed(2)} colorClass={takeProfitColor} />
            </CardContent>

            {signal.autoExecutionQualified && (
                <div className="px-6 py-3 text-sm text-green-400 border-b border-border/50">
                    <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        <p>Auto-Execution Qualified</p>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                        Confidence: {signal.confidence}% (≥85%) | Risk/Reward: {signal.riskRewardRatio}:1 (≥2.0)
                    </p>
                </div>
            )}
            
            <CardFooter className="flex justify-between items-center pt-4">
                <p className="text-xs text-muted-foreground">
                    {new Date(signal.timestamp).toLocaleString()}
                </p>

                {showActionButtons || isActionInProgress ? (
                    <div className="flex gap-2">
                        <Button variant="destructive" size="sm" onClick={() => onReject(signal.id)} disabled={isActionInProgress}>
                            {signal.status === 'REJECTING' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
                            {signal.status === 'REJECTING' ? 'Rejecting...' : 'Reject'}
                        </Button>
                        <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => onApprove(signal.id)} disabled={isActionInProgress}>
                             {signal.status === 'EXECUTING' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                             {signal.status === 'EXECUTING' ? 'Approving...' : 'Approve Trade'}
                        </Button>
                    </div>
                ) : (
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                        <BrainCircuit className="h-4 w-4" />
                       {getFooterText()}
                    </p>
                )}
            </CardFooter>
        </Card>
    );
};


export default function LiveSignalsWidget({ signals, onApproveTrade, onRejectTrade, tradingMode }: LiveSignalsWidgetProps) {
  // Handle empty signals array
  if (!signals || signals.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <BrainCircuit className="h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-muted-foreground">No Active Signals</h3>
            <p className="text-sm text-muted-foreground">
              No trading signals are currently available. Signals will appear here when generated by the bot engine.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {signals.map((signal) => (
        <SignalCard key={signal.id} signal={signal} onApprove={onApproveTrade} onReject={onRejectTrade} tradingMode={tradingMode} />
      ))}
    </div>
  );
}
