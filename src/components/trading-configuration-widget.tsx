

"use client"
import { BrainCircuit, FlaskConical, Shield, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { TradingConfiguration } from "@/types";

const ConfigItem = ({ icon: Icon, title, value, description, badgeColor }: { icon: React.ElementType, title: string, value: string, description: string, badgeColor?: string }) => (
    <div className="flex items-start gap-4">
        <Icon className="h-6 w-6 text-muted-foreground mt-1" />
        <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <Badge variant="outline" className={`my-1 ${badgeColor}`}>{value}</Badge>
            <p className="text-xs text-muted-foreground">{description}</p>
        </div>
    </div>
)

interface TradingConfigurationWidgetProps {
    config: TradingConfiguration;
}

export function TradingConfigurationWidget({ config }: TradingConfigurationWidgetProps) {
    const sessionState = config.sessionState;
    const sessionColor = sessionState === "Trading" ? "border-green-500 text-green-500" : "border-yellow-500 text-yellow-500";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-primary" />
            Current Trading Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <ConfigItem 
            icon={BrainCircuit}
            title="Trading Mode"
            value={config.tradingMode}
            description={config.tradingModeDescription}
            badgeColor="border-primary text-primary"
        />
        <ConfigItem 
            icon={FlaskConical}
            title="ML Model"
            value={config.mlModel}
            description={config.mlModelDescription}
            badgeColor="border-accent text-accent"
        />
        <ConfigItem 
            icon={Shield}
            title="Risk Level"
            value={config.riskLevel}
            description={config.riskLevelDescription}
            badgeColor="border-green-500 text-green-500"
        />
        <ConfigItem 
            icon={Clock}
            title="Session Filter"
            value={sessionState}
            description={config.sessionFilterDescription}
            badgeColor={sessionColor}
        />
      </CardContent>
    </Card>
  );
}
