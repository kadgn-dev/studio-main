
"use client";

import { useEffect, useState } from 'react';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { settingsService } from "@/services/settings-service";

import { Skeleton } from '../ui/skeleton';

const FormSchema = z.object({
  maxDailyDrawdown: z.coerce.number().positive("Must be a positive number."),
  maxRiskPerTrade: z.coerce.number().positive("Must be a positive number."),
  maxOpenTrades: z.coerce.number().int().positive("Must be a positive integer."),
  trailingStop: z.boolean(),
  stopLossPercentage: z.coerce.number().positive("Must be a positive number."),
  takeProfitPercentage: z.coerce.number().positive("Must be a positive number."),
  maxSlippage: z.coerce.number().positive("Must be a positive number."),
});

export function RiskForm() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
        maxDailyDrawdown: 0,
        maxRiskPerTrade: 0,
        maxOpenTrades: 0,
        trailingStop: false,
        stopLossPercentage: 0,
        takeProfitPercentage: 0,
        maxSlippage: 0,
    },
  });

  useEffect(() => {
    async function fetchSettings() {
      setIsLoading(true);
      try {
        const settings = await settingsService.getRiskSettings();
        form.reset(settings);
      } catch {
        toast({ variant: "destructive", title: "Failed to fetch risk settings." });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, []); // Empty dependency array - only run once on mount

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    try {
      const success = await settingsService.updateRiskSettings(data);
      if (success) {
        toast({ title: "Success", description: "Risk settings saved and synced with bot engine." });
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to save risk settings." });
      }
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to save risk settings." });
    }
  }

  if (isLoading) {
    return (
        <div className="space-y-8">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-10 w-24" />
        </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="maxDailyDrawdown"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Max Daily Drawdown (%)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 5" {...field} />
              </FormControl>
              <FormDescription>Maximum percentage of account balance allowed to be lost in a single day.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="maxRiskPerTrade"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Max Risk per Trade (%)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 1" {...field} />
              </FormControl>
              <FormDescription>Maximum percentage of account balance to risk on any single trade.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="maxOpenTrades"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Max Open Trades</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 3" {...field} />
              </FormControl>
              <FormDescription>The maximum number of trades that can be open simultaneously.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="trailingStop"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel>Enable Trailing Stops</FormLabel>
                <FormDescription>Automatically adjust the stop loss as the trade moves in your favor.</FormDescription>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="stopLossPercentage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stop Loss Percentage (%)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 2" {...field} />
              </FormControl>
              <FormDescription>Default stop loss percentage for new trades.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="takeProfitPercentage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Take Profit Percentage (%)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 3" {...field} />
              </FormControl>
              <FormDescription>Default take profit percentage for new trades.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="maxSlippage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Max Slippage (%)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 0.5" step="0.1" {...field} />
              </FormControl>
              <FormDescription>Maximum acceptable slippage for trade execution.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={form.formState.isSubmitting}>Save Changes</Button>
      </form>
    </Form>
  );
}
