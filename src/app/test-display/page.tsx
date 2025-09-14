"use client";

import React from 'react';

import { DebugDashboard } from '@/components/debug-dashboard';
import { TestBotStatus } from '@/components/test-bot-status';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AccountStatusWidget } from '@/components/widgets/AccountStatusWidget';
import { BotStatusWidget } from '@/components/widgets/BotStatusWidget';
import { PnLWidget } from '@/components/widgets/PnLWidget';
import { TradingAccountCard } from '@/components/widgets/TradingAccountCard';

export default function TestDisplayPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Dashboard Display Test</h1>
          <p className="text-muted-foreground mb-8">
            This page tests all dashboard components to ensure they're displaying correctly.
          </p>
        </div>

        {/* Test Cards */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Basic Card Test</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Test Card 1</CardTitle>
              </CardHeader>
              <CardContent>
                <p>This is a test card to verify basic styling and layout.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Test Card 2</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Another test card with different content.</p>
                <Button className="mt-2">Test Button</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Test Card 3</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-green-600 font-bold">✓ Green text</div>
                  <div className="text-red-600 font-bold">✗ Red text</div>
                  <div className="text-blue-600 font-bold">ℹ Blue text</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Widget Tests */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Widget Tests</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <BotStatusWidget />
            <AccountStatusWidget />
            <PnLWidget />
            <TradingAccountCard />
          </div>
        </section>

        {/* Debug Components */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Debug Information</h2>
          <DebugDashboard />
        </section>

        {/* Bot Status Test */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Bot Status Test</h2>
          <TestBotStatus />
        </section>

        {/* Grid Layout Test */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Grid Layout Test</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Card key={i} className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{i + 1}</div>
                  <div className="text-sm text-muted-foreground">Card {i + 1}</div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Responsive Test */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Responsive Test</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }, (_, i) => (
              <Card key={i} className="p-2">
                <div className="text-center text-xs">
                  <div className="font-bold">R{i + 1}</div>
                  <div className="text-muted-foreground">Responsive</div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
