
"use client";

import { useEffect, useState } from 'react';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAppState } from '@/hooks/use-app-state';
import { useToast } from "@/hooks/use-toast";
import { APIService } from "@/lib/api";
import { settingsService } from "@/services/settings-service";


import { MultiSelect } from '../ui/multi-select';
import { Skeleton } from '../ui/skeleton';

import type { AvailableSymbol, Strategy } from "@/types";


const FormSchema = z.object({
  selectedSymbols: z.array(z.string()).min(1, "Please select at least one symbol."),
});

export function SymbolsForm() {
  const { toast } = useToast();
  const { dispatch } = useAppState();
  const [availableSymbols, setAvailableSymbols] = useState<AvailableSymbol[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      selectedSymbols: [],
    },
  });

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [settings, available] = await Promise.all([
          settingsService.getSymbolSettings(),
          APIService.get<AvailableSymbol[]>('symbols')
        ]);
        form.reset({ selectedSymbols: settings.selectedSymbols });
        
        // Ensure available is an array and transform to the expected format
        const symbolsArray = Array.isArray(available) ? available : [];
        const formattedSymbols = symbolsArray.map(symbol => ({
          label: String(symbol.label || symbol.value || symbol),
          value: String(symbol.value || symbol.label || symbol)
        }));
        setAvailableSymbols(formattedSymbols);
      } catch (error) {
        console.error('Failed to fetch symbol settings:', error);
        toast({ variant: "destructive", title: "Failed to fetch symbol settings." });
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []); // Empty dependency array - only run once on mount
  
  async function onSubmit(data: z.infer<typeof FormSchema>) {
    try {
      const success = await settingsService.updateSymbolSettings(data);
      if (success) {
        // The API will now return the updated strategies list directly
        const updatedStrategies = await APIService.post<Strategy[]>('settings/symbols', data);
        dispatch({ type: 'SET_STRATEGIES', payload: updatedStrategies });
        toast({ title: "Success", description: "Symbol settings saved and synced with bot engine." });
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to save symbol settings." });
      }
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to save symbol settings." });
    }
  }

  if (isLoading) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-24" />
        </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="selectedSymbols"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tradeable Symbols</FormLabel>
              <FormControl>
                 <MultiSelect
                    options={availableSymbols}
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    placeholder="Select symbols to trade..."
                    className="w-full"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={form.formState.isSubmitting}>Save Changes</Button>
      </form>
    </Form>
  );
}
