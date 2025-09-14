

import { CheckCircle } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import type { RiskSummary } from "@/types";

const SummaryCard = ({ title, value, description, footer, footerIcon }: { title: string, value: string, description: string, footer: string, footerIcon?: React.ElementType }) => {
    const FooterIcon = footerIcon;
    return (
        <Card className="bg-card/50 h-full">
            <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{title}</p>
                <p className="text-2xl font-bold my-1">{value}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
                <div className="flex items-center text-xs text-green-400 mt-2">
                    {FooterIcon && <FooterIcon className="h-3 w-3 mr-1" />}
                    <span>{footer}</span>
                </div>
            </CardContent>
        </Card>
    )
}

interface RiskSummaryWidgetProps {
  summary: RiskSummary;
}

export function RiskSummaryWidget({ summary }: RiskSummaryWidgetProps) {
  // Add safety checks for summary properties
  if (!summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard 
          title="Equity Protection"
          value="--"
          description="No data available"
          footer="Offline"
        />
        <SummaryCard 
          title="ATR Risk Level"
          value="--"
          description="No data available"
          footer="Offline"
        />
        <SummaryCard 
          title="Daily Summary"
          value="--"
          description="No data available"
          footer="Offline"
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard 
            title="Equity Protection"
            value={summary.equityProtection?.value || '--'}
            description={summary.equityProtection?.description || 'No data available'}
            footer={summary.equityProtection?.footer || 'Offline'}
            footerIcon={CheckCircle}
        />
        <SummaryCard 
            title="ATR Risk Level"
            value={summary.atrRiskLevel?.value || '--'}
            description={summary.atrRiskLevel?.description || 'No data available'}
            footer={summary.atrRiskLevel?.footer || 'Offline'}
        />
        <SummaryCard 
            title="Daily Summary"
            value={summary.dailySummary?.value || '--'}
            description={summary.dailySummary?.description || 'No data available'}
            footer={summary.dailySummary?.footer || 'Offline'}
        />
    </div>
  );
}
