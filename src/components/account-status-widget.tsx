import { CircleDollarSign, Info, BarChart2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { AccountStatus, EngineStatus } from "@/types";

interface AccountStatusWidgetProps {
  status: AccountStatus;
  engineStatus: EngineStatus;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
};

const StatusCard = ({ title, value, subtext, details, icon: Icon, cardClass }: { title: string; value: string | number; subtext: string; details: string; icon: React.ElementType, cardClass?: string }) => (
    <Card className={cardClass}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium opacity-80">{title}</CardTitle>
            <Icon className="h-5 w-5 opacity-80" />
        </CardHeader>
        <CardContent>
            <div className="text-3xl font-bold">{value}</div>
            <p className="text-xs opacity-90">{subtext}</p>
            <p className="text-xs opacity-90">{details}</p>
        </CardContent>
    </Card>
);

export default function AccountStatusWidget({ status, engineStatus }: AccountStatusWidgetProps) {

  const statusConfig = {
      running: { text: "Active", color: "bg-green-500/20 text-green-400", dot: "bg-green-500" },
      paused: { text: "Paused", color: "bg-yellow-500/20 text-yellow-400", dot: "bg-yellow-500" },
      stopped: { text: "Stopped", color: "bg-red-500/20 text-red-400", dot: "bg-red-500" },
      idle: { text: "Idle", color: "bg-gray-500/20 text-gray-400", dot: "bg-gray-500" },
  } as const;

  const currentStatus =
    statusConfig[engineStatus] ?? { text: "Unknown", color: "bg-gray-200 text-gray-500", dot: "bg-gray-400" };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className={currentStatus.color}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Status</CardTitle>
                <div className={`h-3 w-3 rounded-full ${currentStatus.dot}`} />
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">{currentStatus.text}</div>
                <p className="text-xs">Mode: Semi-Automated</p>
                <p className="text-xs">Active: {status?.exposure ?? 0} positions</p>
            </CardContent>
        </Card>
        <StatusCard 
            title="Total P&L" 
            value={formatCurrency((status?.balance ?? 100000) - 100000)} // Example P&L calculation
            subtext={`Drawdown: ${formatCurrency(245.30)}`}
            details={`Ready to withdraw: ${formatCurrency(1200)}`}
            icon={CircleDollarSign}
            cardClass="bg-primary/20 text-primary-foreground"
        />
        <StatusCard 
            title="Performance" 
            value="74.2%" 
            subtext="342 total trades"
            details="Avg R: 2.15:1"
            icon={BarChart2}
            cardClass="bg-accent/20 text-accent-foreground"
        />
        <StatusCard 
            title="ML Confidence" 
            value="82.4%" 
            subtext="Model: Ensemble"
            details="Today: 12 signals"
            icon={Info}
            cardClass="bg-yellow-500/20 text-yellow-400"
        />
    </div>
  );
}
