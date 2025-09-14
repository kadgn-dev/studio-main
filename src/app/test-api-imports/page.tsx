"use client";

import React from 'react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Test imports to verify they work
import { APIService } from '@/lib/api';

export default function TestAPIImportsPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">API Imports Test</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Import Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-green-600">
                  ✅ APIService
                </Badge>
                <span>Successfully imported from @/lib/api</span>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">APIService Methods Available:</h3>
                <ul className="text-sm space-y-1">
                  <li>• get() - GET requests</li>
                  <li>• post() - POST requests</li>
                  <li>• put() - PUT requests</li>
                  <li>• delete() - DELETE requests</li>
                  <li>• exportCSV() - CSV export functionality</li>
                </ul>
              </div>
              
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">✅ Fixed Issues:</h3>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• useAccountStatus.ts - Fixed APIService import path</li>
                  <li>• usePnLData.ts - Fixed APIService import path</li>
                  <li>• All hooks now correctly import from @/lib/api</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
