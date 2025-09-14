
"use client";

import { useEffect, useState } from 'react';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { telegramService } from "@/services/telegram-service";

import { Skeleton } from '../ui/skeleton';

import type { TelegramSettings as TelegramServiceSettings } from "@/services/telegram-service";


const FormSchema = z.object({
  botToken: z.string().min(1, "Bot Token is required."),
  chatId: z.string().min(1, "Chat ID is required."),
  enabled: z.boolean().default(true),
  messageFormat: z.enum(['text', 'html', 'markdown']).default('html'),
  notifications: z.object({
    trades: z.boolean().default(true),
    risk: z.boolean().default(true),
    system: z.boolean().default(true),
    performance: z.boolean().default(false),
    errors: z.boolean().default(true),
  }),
  quietHours: z.object({
    enabled: z.boolean().default(false),
    start: z.string().default('22:00'),
    end: z.string().default('08:00'),
    timezone: z.string().default('UTC'),
  }),
});

export function TelegramForm() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isTesting, setIsTesting] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { 
      botToken: "", 
      chatId: "",
      enabled: true,
      messageFormat: 'html',
      notifications: {
        trades: true,
        risk: true,
        system: true,
        performance: false,
        errors: true,
      },
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00',
        timezone: 'UTC',
      },
    },
  });

  useEffect(() => {
    async function fetchSettings() {
      setIsLoading(true);
      try {
        // Load settings from telegram service (the actual source of truth)
        const settings = telegramService.getSettings();
        if (settings) {
          form.reset(settings);
        }
      } catch (error) {
        console.error("Failed to fetch Telegram settings:", error);
        toast({ variant: "destructive", title: "Failed to fetch Telegram settings." });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, []); // Empty dependency array - only run once on mount

  async function onTest() {
    setIsTesting(true);
    const formData = form.getValues();
    if (!formData.botToken || !formData.chatId) {
        toast({ variant: "destructive", title: "Missing Credentials", description: "Please enter both a Bot Token and a Chat ID."});
        setIsTesting(false);
        return;
    }
    try {
      // Update telegram service settings
      await telegramService.updateSettings(formData as TelegramServiceSettings);
      
      // Test the connection
      const result = await telegramService.testConnection();
      
      if (result.success) {
        toast({ title: "Success", description: "Test message sent successfully!" });
      } else {
        toast({ variant: "destructive", title: "Connection Failed", description: result.error || "Could not send test message." });
      }
    } catch (error: unknown) {
      console.error("Telegram test failed:", error);
      toast({ variant: "destructive", title: "Connection Failed", description: `Could not send test message. ${error instanceof Error ? error.message : 'Unknown error'}` });
    } finally {
      setIsTesting(false);
    }
  }

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    try {
      // Update telegram service settings (this is the working one)
      await telegramService.updateSettings(data as TelegramServiceSettings);
      toast({ title: "Success", description: "Telegram settings saved successfully!" });
    } catch (error) {
      console.error("Failed to save Telegram settings:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to save Telegram settings." });
    }
  }

  if (isLoading) {
      return (
        <div className="space-y-8">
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
                {form.watch('enabled') ? '✅ Notifications Enabled' : '❌ Notifications Disabled'}
                {form.watch('botToken') && form.watch('chatId') ? ' • 🔗 Connected' : ' • ⚠️ Not Configured'}
              </p>
              {form.watch('botToken') && (
                <p className="text-xs text-blue-600 mt-1">
                  Bot Token: {form.watch('botToken').substring(0, 10)}... • Chat ID: {form.watch('chatId')}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="enabled"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Enable Telegram Notifications</FormLabel>
                      <FormDescription>
                        Enable or disable Telegram notifications globally
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="botToken"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telegram Bot Token</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Your secret bot token" autoComplete="current-password" {...field} />
                    </FormControl>
                    <FormDescription>Get this from the BotFather on Telegram.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="chatId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chat ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Your personal or group chat ID" autoComplete="off" {...field} />
                    </FormControl>
                    <FormDescription>The ID of the chat where you want to receive notifications.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="messageFormat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message Format</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select message format" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="text">Plain Text</SelectItem>
                        <SelectItem value="html">HTML</SelectItem>
                        <SelectItem value="markdown">Markdown</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>Choose how messages are formatted in Telegram</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="notifications.trades"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Trade Notifications</FormLabel>
                      <FormDescription>
                        Receive notifications for trade executions and closures
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="notifications.risk"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Risk Alerts</FormLabel>
                      <FormDescription>
                        Receive notifications for risk warnings and alerts
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="notifications.system"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">System Notifications</FormLabel>
                      <FormDescription>
                        Receive notifications for system events and status updates
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="notifications.performance"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Performance Updates</FormLabel>
                      <FormDescription>
                        Receive notifications for performance metrics and reports
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="notifications.errors"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Error Notifications</FormLabel>
                      <FormDescription>
                        Receive notifications for errors and critical issues
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Quiet Hours */}
          <Card>
            <CardHeader>
              <CardTitle>Quiet Hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="quietHours.enabled"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Enable Quiet Hours</FormLabel>
                      <FormDescription>
                        Pause notifications during specified hours
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              {form.watch('quietHours.enabled') && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="quietHours.start"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="quietHours.end"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="quietHours.timezone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Timezone</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select timezone" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="UTC">UTC</SelectItem>
                            <SelectItem value="America/New_York">Eastern Time</SelectItem>
                            <SelectItem value="America/Chicago">Central Time</SelectItem>
                            <SelectItem value="America/Denver">Mountain Time</SelectItem>
                            <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                            <SelectItem value="Europe/London">London</SelectItem>
                            <SelectItem value="Europe/Paris">Paris</SelectItem>
                            <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
            <Button type="button" variant="outline" onClick={onTest} disabled={isTesting}>
              {isTesting ? "Testing..." : "Test Connection"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
