
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { NotificationSettings } from "./notifications/notification-settings";
import { AIForm } from "./settings/ai-form";
import { MT5Form } from "./settings/mt5-form";
import { RiskForm } from "./settings/risk-form";
import { SymbolsForm } from "./settings/symbols-form";
import { TelegramForm } from "./settings/telegram-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

export default function SettingsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your trading bot configuration.</p>
      </div>
      <Tabs defaultValue="symbols" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="symbols">Symbols</TabsTrigger>
          <TabsTrigger value="risk">Risk Management</TabsTrigger>
          <TabsTrigger value="telegram">Telegram</TabsTrigger>
          <TabsTrigger value="mt5">MT5 Login</TabsTrigger>
          <TabsTrigger value="ai">AI</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsContent value="symbols">
          <Card>
            <CardHeader>
              <CardTitle>Symbol Configuration</CardTitle>
              <CardDescription>Select the currency pairs you want the bot to trade.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <SymbolsForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="risk">
          <Card>
            <CardHeader>
              <CardTitle>Risk Management</CardTitle>
              <CardDescription>Define your global risk parameters for all strategies.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <RiskForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="telegram">
          <Card>
            <CardHeader>
              <CardTitle>Telegram Integration</CardTitle>
              <CardDescription>Connect your Telegram bot to receive real-time notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <TelegramForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="mt5">
          <Card>
            <CardHeader>
              <CardTitle>MetaTrader 5 Credentials</CardTitle>
              <CardDescription>Configure the connection to your MT5 trading account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <MT5Form />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle>AI Configuration</CardTitle>
              <CardDescription>Manage settings for AI-powered features like insights.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <AIForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="notifications">
          <NotificationSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
