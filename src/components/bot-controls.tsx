
"use client";

import { useEffect, useState } from "react";

import { Play, Square, RefreshCw, Wifi, WifiOff } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBotWebSocket } from "@/hooks/use-bot-websocket";


export default function BotControls() {
  const {
    connectionStatus,
    botStatus,
    sendCommand,
    connect,
    disconnect
  } = useBotWebSocket();
  
  const { isConnected, isConnecting } = connectionStatus;

  const [localStatus, setLocalStatus] = useState<string>('idle');
  const [isProcessing, setIsProcessing] = useState(false);

  // Debug connection state
  useEffect(() => {
    console.log('🔍 BotControls: Connection state changed:', { isConnected, isConnecting });
  }, [isConnected, isConnecting]);

  // Update local status based on bot status
  useEffect(() => {
    if (botStatus) {
      setLocalStatus(botStatus.status || 'unknown');
    }
  }, [botStatus]);


  const handleStart = () => {
    setIsProcessing(true);
    sendCommand('start');
    // Reset processing state after a delay
    setTimeout(() => setIsProcessing(false), 2000);
  };

  const handleStop = () => {
    setIsProcessing(true);
    sendCommand('stop');
    setTimeout(() => setIsProcessing(false), 2000);
  };

  return (
    <Card>
      <CardHeader className="pb-2 pt-3">
        <CardTitle className="flex items-center gap-2 text-base">
          Bot Controls
          <div className="flex items-center gap-2 ml-auto">
            <Badge variant={isConnected ? "default" : isConnecting ? "secondary" : "destructive"}>
              {isConnected ? "Connected" : isConnecting ? "Connecting..." : "Disconnected"}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-2 pb-3">
        {/* Connection Controls */}
        <div className="flex items-center gap-2">
          {!isConnected && !isConnecting ? (
            <Button onClick={connect} size="sm" className="w-full h-9">
              <Wifi className="h-3.5 w-3.5 mr-2" />
              Connect to Bot
            </Button>
          ) : (
            <Button onClick={disconnect} variant="outline" size="sm" className="w-full h-9">
              <WifiOff className="h-3.5 w-3.5 mr-2" />
              Disconnect
            </Button>
          )}
        </div>

        {/* Bot Control Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button 
            onClick={handleStart} 
            disabled={localStatus === 'running' || !isConnected || isConnecting || isProcessing}
            size="sm"
            className="flex-1 h-9"
          >
            <Play className="mr-2 h-3.5 w-3.5" />
            {isProcessing ? 'Processing...' : 'Start'}
          </Button>
          <Button 
            onClick={handleStop} 
            disabled={localStatus === 'stopped' || localStatus === 'idle' || isConnecting || isProcessing} 
            variant="destructive"
            size="sm"
            className="flex-1 h-9"
          >
            <Square className="mr-2 h-3.5 w-3.5" />
            {isProcessing ? 'Processing...' : 'Stop'}
          </Button>
          <Button 
            onClick={() => {
              // Restart is not supported by the bot, so we'll do stop + start instead
              if (localStatus === 'running') {
                setIsProcessing(true);
                handleStop();
                setTimeout(() => {
                  handleStart();
                  setTimeout(() => setIsProcessing(false), 2000);
                }, 1000);
              } else {
                setIsProcessing(true);
                handleStart();
                setTimeout(() => setIsProcessing(false), 2000);
              }
            }}
            variant="outline"
            size="sm"
            className="flex-1 h-9"
            disabled={isConnecting || isProcessing}
            title="Restart (not directly supported by bot - will stop then start)"
          >
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            {isProcessing ? 'Processing...' : 'Restart'}
          </Button>
        </div>

        {/* Connection Status */}
        <div className="flex items-center justify-between text-sm">
          <span>Connection:</span>
          <span className={isConnected ? 'text-green-600' : 'text-red-600'}>
            {isConnected ? 'Connected' : isConnecting ? 'Connecting...' : 'Disconnected'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
