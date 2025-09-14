
"use client";

import { useEffect, useState } from 'react';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAppState } from '@/hooks/use-app-state';
import { useToast } from "@/hooks/use-toast";
import { settingsService, MT5Settings } from "@/services/settings-service";

import { Skeleton } from '../ui/skeleton';

const FormSchema = z.object({
  accountNumber: z.string().min(1, "Account number is required."),
  password: z.string().optional(),
  server: z.string().min(1, "Server is required."),
});

export function MT5Form() {
  const { toast } = useToast();
  const { dispatch } = useAppState();
  const [isLoading, setIsLoading] = useState(true);
  const [isTesting, setIsTesting] = useState(false);
  const [settings, setSettings] = useState<MT5Settings | null>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { accountNumber: "", password: "", server: "" },
  });

  useEffect(() => {
    async function fetchSettings() {
      setIsLoading(true);
      try {
        const settings = await settingsService.getMT5Settings();
        // Don't prefill password for security
        if (settings) {
          setSettings(settings);
          form.reset({ ...settings, password: '' });
        }
      } catch (error) {
        console.error('Failed to fetch MT5 settings:', error);
        toast({ variant: "destructive", title: "Failed to fetch MT5 settings." });
        // Reset to default values if fetch fails
        form.reset({ accountNumber: '', password: '', server: '' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, []); // Empty dependency array - only run once on mount

  async function onTest() {
    setIsTesting(true);
    dispatch({ type: 'SET_MT5_STATUS', payload: 'degraded' });
    try {
      const success = await settingsService.testMT5Connection(form.getValues());
      if (success) {
        toast({ title: "Success", description: "MT5 connection successful!" });
        dispatch({ type: 'SET_MT5_STATUS', payload: 'online' });
        // Reload settings to show updated connection status
        const updatedSettings = await settingsService.getMT5Settings();
        if (updatedSettings) {
          setSettings(updatedSettings);
          form.reset({ ...updatedSettings, password: '' });
        }
      } else {
        toast({ variant: "destructive", title: "Connection Failed", description: "Could not connect to MT5. Check credentials." });
        dispatch({ type: 'SET_MT5_STATUS', payload: 'offline' });
        // Reload settings to show updated connection status
        const updatedSettings = await settingsService.getMT5Settings();
        if (updatedSettings) {
          setSettings(updatedSettings);
          form.reset({ ...updatedSettings, password: '' });
        }
      }
    } catch {
      toast({ variant: "destructive", title: "Connection Failed", description: "Could not connect to MT5. Check credentials." });
      dispatch({ type: 'SET_MT5_STATUS', payload: 'offline' });
      // Reload settings to show updated connection status
      const updatedSettings = await settingsService.getMT5Settings();
      if (updatedSettings) {
        setSettings(updatedSettings);
        form.reset({ ...updatedSettings, password: '' });
      }
    } finally {
      setIsTesting(false);
    }
  }

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    // Create payload with only the values that are filled
    const payload: Record<string, unknown> = {
      accountNumber: data.accountNumber,
      server: data.server
    };
    
    // Only include password if it's not empty
    if (data.password && data.password.trim() !== '') {
      payload.password = data.password;
    }
    
    console.log('MT5 Form data being submitted:', data);
    console.log('MT5 Payload being sent:', payload);

    try {
      const success = await settingsService.updateMT5Settings(payload);
      if (success) {
        toast({ title: "Success", description: "MT5 settings saved and synced with bot engine." });
        // Reload settings to show the saved values
        const updatedSettings = await settingsService.getMT5Settings();
        console.log('MT5 Settings after save:', updatedSettings);
        if (updatedSettings) {
          setSettings(updatedSettings);
          // Only reset the form with the saved values, don't call onTest
          const formValues = { 
            accountNumber: updatedSettings.accountNumber || '', 
            server: updatedSettings.server || '', 
            password: '' 
          };
          console.log('MT5 Form values being set:', formValues);
          form.reset(formValues);
        }
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to save MT5 settings." });
      }
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to save MT5 settings." });
    }
  }

  if (isLoading) {
    return (
        <div className="space-y-8">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <div className="flex gap-2">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-32" />
            </div>
        </div>
      )
  }

  return (
    <div className="space-y-6">
      {/* Current Status Display */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-blue-900">Current Status</h3>
              <p className="text-sm text-blue-700">
                {form.watch('accountNumber') && form.watch('server') ? '✅ Configured' : '⚠️ Not Configured'}
                {form.watch('accountNumber') && form.watch('server') ? ' • Ready to Test' : ' • Enter Account Details'}
                {settings?.isConnected ? ' • 🔗 Connected' : settings?.isConnected === false ? ' • ❌ Disconnected' : ''}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="accountNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account Number</FormLabel>
              <FormControl>
                <Input placeholder="Your MT5 account number" autoComplete="username" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Leave blank to keep unchanged" autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="server"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Server</FormLabel>
              <FormControl>
                <Input placeholder="Your broker's server name" autoComplete="off" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>Save Changes</Button>
          <Button type="button" variant="outline" onClick={onTest} disabled={isTesting}>
            {isTesting ? "Testing..." : "Test MT5 Connection"}
          </Button>
        </div>
      </form>
    </Form>
    </div>
  );
}
