"use client";

import { useEffect, useState } from "react";

import { Info } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "./ui/card";
import { Input } from "./ui/input";

import type { Strategy } from "@/types";

interface StrategyManagementWidgetProps {
  strategies: Strategy[];
  onStrategyToggle: (id: string) => void;
  onStrategyUpdate: (id: string, lotSize: number) => void;
}

export default function StrategyManagementWidget({ strategies, onStrategyToggle, onStrategyUpdate }: StrategyManagementWidgetProps) {
  const [modifiedStrategies, setModifiedStrategies] = useState<Strategy[]>(strategies);

  useEffect(() => {
    setModifiedStrategies(strategies);
  }, [strategies]);

  const handleLotSizeChange = (strategyId: string, newLotSize: string) => {
    setModifiedStrategies(currentStrategies =>
      currentStrategies.map(s =>
        s.id === strategyId ? { ...s, lotSize: parseFloat(newLotSize) || 0 } : s
      )
    );
  };
  
  const handleSaveChanges = (strategyId: string) => {
      const strategy = modifiedStrategies.find(s => s.id === strategyId);
      if (strategy) {
          onStrategyUpdate(strategy.id, strategy.lotSize);
      }
  };

  if (!modifiedStrategies || modifiedStrategies.length === 0) {
      return (
        <Card>
            <CardHeader>
                <CardTitle>Strategy Control Panel</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8 space-y-4">
                    <Info className="h-8 w-8" />
                    <h3 className="font-semibold">No Strategies Found</h3>
                    <p className="text-sm">
                        There are no active trading strategies. Please go to the 
                        <span className="font-semibold text-foreground"> Settings</span> tab to configure which symbols to trade.
                    </p>
                </div>
            </CardContent>
        </Card>
      )
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>Strategy Control Panel</CardTitle>
            <CardDescription>Enable, disable, and configure parameters for each trading strategy.</CardDescription>
        </CardHeader>
        <CardContent>
            <Accordion type="multiple" defaultValue={strategies.filter(s => s.enabled).map(s => s.id)} className="w-full">
            {modifiedStrategies.map((strategy) => (
                <AccordionItem value={strategy.id} key={strategy.id}>
                <AccordionTrigger className="text-base px-2 hover:no-underline">
                    <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full transition-colors ${strategy.enabled ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        {strategy.name}
                    </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-4 px-2 pt-2">
                    <p className="text-sm text-muted-foreground">{strategy.description}</p>
                    <div className="flex items-center justify-between rounded-lg border p-3">
                        <Label htmlFor={`switch-${strategy.id}`} className="font-medium">
                            {strategy.enabled ? "Enabled" : "Disabled"}
                        </Label>
                        <Switch
                            id={`switch-${strategy.id}`}
                            checked={strategy.enabled}
                            onCheckedChange={() => onStrategyToggle(strategy.id)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`lot-${strategy.id}`} className="font-medium text-muted-foreground">Lot Size</Label>
                        <Input 
                            id={`lot-${strategy.id}`} 
                            type="number" 
                            value={strategy.lotSize}
                            onChange={(e) => handleLotSizeChange(strategy.id, e.target.value)}
                            step="0.01" />
                    </div>
                    <div className="space-y-2">
                        <Label className="font-medium text-muted-foreground">Target Symbols</Label>
                        <div className="flex flex-wrap gap-2">
                            {strategy.symbols.map(symbol => <Badge key={symbol} variant="secondary">{symbol}</Badge>)}
                        </div>
                    </div>
                    <Button size="sm" className="w-full" onClick={() => handleSaveChanges(strategy.id)}>Save Changes</Button>
                </AccordionContent>
                </AccordionItem>
            ))}
            </Accordion>
        </CardContent>
    </Card>
  );
}
