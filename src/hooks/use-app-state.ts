
import { useContext } from 'react';

import { AppContext } from '@/context/app-context';
import { APIService } from '@/lib/api';

import { useToast } from './use-toast';

import type { EngineStatus } from '@/types';

export const useAppState = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  const { toast } = useToast();
  const { state, dispatch, sendBotCommand, startTrading, stopTrading, pauseTrading } = context;

  // Action creators for components to use

  const setTradingMode = (mode: 'live' | 'paper' | 'simulation') => {
    try {
        // Map UI mode to engine enum expected payload
        const engineMode = mode === 'live' ? 'FULLY_AUTOMATED' : 'SEMI';

        // Guard when engine is offline
        if (state.connectionStatus !== 'connected') {
          toast({
            variant: 'destructive',
            title: 'Engine Offline',
            description: 'Cannot change trading mode while the bot engine is offline.',
          });
          return;
        }

        // Send command over WebSocket
        sendBotCommand('set_trading_mode', { trading_mode: engineMode });

        // Optimistically update local state for immediate UI feedback
        const humanReadable = engineMode === 'FULLY_AUTOMATED' ? 'Fully-Automated' : 'Semi-Automated';
        dispatch({
          type: 'UPDATE_TRADING_CONFIGURATION',
          payload: {
            ...state.tradingConfiguration,
            tradingMode: humanReadable,
            tradingModeDescription: humanReadable === 'Fully-Automated'
              ? 'Automatic execution - No manual approval required'
              : 'Manual approval required',
          },
        });
      
      toast({
        title: `Trading mode changed`,
        description: `The bot engine will now operate in ${humanReadable} mode.`,
      });
  } catch (error) {
      console.error("Failed to set trading mode", error);
      toast({
          variant: 'destructive',
          title: 'Error',
          description: `Failed to set trading mode.`,
      });
  }
}

  const sendEngineCommand = async (command: 'start' | 'pause' | 'resume' | 'stop' | 'restart') => {
    try {
        // Use WebSocket command system for real-time communication
        const commandMap = {
            'start': 'start_engine',
            'pause': 'pause_engine', 
            'resume': 'resume_engine',
            'stop': 'stop_engine',
            'restart': 'restart_engine'
        };
        
        const wsCommand = commandMap[command];
        if (wsCommand) {
            sendBotCommand(wsCommand);
            toast({
                title: 'Command Sent',
                description: `Engine command '${command}' sent via WebSocket.`,
            });
        } else {
            // Fallback to API if WebSocket command not available
            const { status } = await APIService.post<{ status: EngineStatus }>(`engine/${command}`, {});
            dispatch({ type: 'UPDATE_ENGINE_STATUS', payload: status });
            dispatch({ type: 'ADD_LOG_EVENT', payload: {id: `cmd-${command}-${Date.now()}`, type: 'System', message: `Engine command '${command}' sent. New status: ${status}`, timestamp: new Date() }});
            toast({
                title: 'Command Sent',
                description: `Engine command '${command}' acknowledged.`,
            });
        }
    } catch (error) {
        console.error(`Failed to send engine command '${command}'`, error);
        toast({
            variant: 'destructive',
            title: 'Command Failed',
            description: `Could not send command '${command}' to the engine.`,
        });
    }
  };

  // Missing function definitions
  const toggleStrategy = (strategyId: string, enabled: boolean) => {
    try {
      sendBotCommand('toggle_strategy', { strategy_id: strategyId, enabled });
      dispatch({
        type: 'UPDATE_STRATEGY',
        payload: { id: strategyId, enabled }
      });
      toast({
        title: 'Strategy Updated',
        description: `Strategy ${enabled ? 'enabled' : 'disabled'} successfully.`,
      });
    } catch (error) {
      console.error('Failed to toggle strategy', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to toggle strategy.',
      });
    }
  };

  const updateStrategyParams = (strategyId: string, params: Record<string, unknown>) => {
    try {
      sendBotCommand('update_strategy_params', { strategy_id: strategyId, params });
      dispatch({
        type: 'UPDATE_STRATEGY_PARAMS',
        payload: { id: strategyId, params }
      });
      toast({
        title: 'Strategy Updated',
        description: 'Strategy parameters updated successfully.',
      });
    } catch (error) {
      console.error('Failed to update strategy params', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update strategy parameters.',
      });
    }
  };

  const closeTradeAPI = async (tradeId: string) => {
    try {
      await APIService.post('trades/close', { trade_id: tradeId });
      dispatch({
        type: 'CLOSE_TRADE',
        payload: { id: tradeId }
      });
      toast({
        title: 'Trade Closed',
        description: 'Trade closed successfully.',
      });
    } catch (error) {
      console.error('Failed to close trade', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to close trade.',
      });
    }
  };

  const approveTrade = (tradeId: string) => {
    try {
      sendBotCommand('approve_trade', { trade_id: tradeId });
      dispatch({
        type: 'APPROVE_TRADE',
        payload: { id: tradeId }
      });
      toast({
        title: 'Trade Approved',
        description: 'Trade approved successfully.',
      });
    } catch (error) {
      console.error('Failed to approve trade', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to approve trade.',
      });
    }
  };

  const rejectTrade = (tradeId: string) => {
    try {
      sendBotCommand('reject_trade', { trade_id: tradeId });
      dispatch({
        type: 'REJECT_TRADE',
        payload: { id: tradeId }
      });
      toast({
        title: 'Trade Rejected',
        description: 'Trade rejected successfully.',
      });
    } catch (error) {
      console.error('Failed to reject trade', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to reject trade.',
      });
    }
  };

  const emergencyStop = () => {
    try {
      sendBotCommand('emergency_stop');
      dispatch({
        type: 'EMERGENCY_STOP'
      });
      toast({
        variant: 'destructive',
        title: 'Emergency Stop',
        description: 'Emergency stop activated.',
      });
    } catch (error) {
      console.error('Failed to execute emergency stop', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to execute emergency stop.',
      });
    }
  };

  return {
    state,
    dispatch,
    toggleStrategy,
    updateStrategyParams,
    closeTrade: closeTradeAPI,
    approveTrade,
    rejectTrade,
    setTradingMode,
    emergencyStop,
    sendEngineCommand,
    // Enhanced command system
    sendBotCommand,
    startTrading,
    stopTrading,
    pauseTrading,
  };
};
