"use client";

import React, { useState } from 'react';

import { 
  Eye, 
  Keyboard, 
  Volume2, 
  CheckCircle, 
  AlertTriangle,
  Info,
  Accessibility,
  Focus
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


interface AccessibilityTest {
  id: string;
  name: string;
  description: string;
  category: 'visual' | 'keyboard' | 'screen-reader' | 'color' | 'navigation';
  status: 'pass' | 'fail' | 'warning' | 'not-tested';
  instructions: string[];
  fix?: string;
}

const accessibilityTests: AccessibilityTest[] = [
  {
    id: 'keyboard-navigation',
    name: 'Keyboard Navigation',
    description: 'Test if all interactive elements are accessible via keyboard',
    category: 'keyboard',
    status: 'not-tested',
    instructions: [
      'Press Tab to navigate through interactive elements',
      'Ensure focus indicators are visible',
      'Check that all buttons and links are reachable',
      'Verify that focus order is logical'
    ]
  },
  {
    id: 'alt-text',
    name: 'Image Alt Text',
    description: 'Verify all images have descriptive alt text',
    category: 'visual',
    status: 'not-tested',
    instructions: [
      'Inspect all images on the page',
      'Check that alt attributes are present',
      'Verify alt text is descriptive, not just decorative',
      'Ensure decorative images have empty alt=""'
    ]
  },
  {
    id: 'color-contrast',
    name: 'Color Contrast',
    description: 'Test color contrast ratios meet WCAG standards',
    category: 'color',
    status: 'not-tested',
    instructions: [
      'Use browser dev tools to check contrast ratios',
      'Ensure text has at least 4.5:1 contrast ratio',
      'Test with different color vision deficiencies',
      'Verify information isn\'t conveyed by color alone'
    ]
  },
  {
    id: 'heading-structure',
    name: 'Heading Structure',
    description: 'Verify proper heading hierarchy (h1, h2, h3, etc.)',
    category: 'navigation',
    status: 'not-tested',
    instructions: [
      'Check that there is only one h1 per page',
      'Verify heading levels are not skipped',
      'Ensure headings are used for structure, not styling',
      'Test with screen reader heading navigation'
    ]
  },
  {
    id: 'form-labels',
    name: 'Form Labels',
    description: 'Ensure all form controls have proper labels',
    category: 'screen-reader',
    status: 'not-tested',
    instructions: [
      'Check that all inputs have associated labels',
      'Verify labels use htmlFor and id attributes',
      'Ensure error messages are associated with fields',
      'Test with screen reader form navigation'
    ]
  },
  {
    id: 'focus-management',
    name: 'Focus Management',
    description: 'Test focus management in dynamic content',
    category: 'keyboard',
    status: 'not-tested',
    instructions: [
      'Test focus when content changes dynamically',
      'Verify focus is not trapped in modals',
      'Check that focus returns to trigger after closing modals',
      'Ensure focus is visible at all times'
    ]
  }
];

export default function AccessibilityTestingPanel() {
  const [tests, setTests] = useState<AccessibilityTest[]>(accessibilityTests);
  const [activeTest, setActiveTest] = useState<string | null>(null);

  const updateTestStatus = (testId: string, status: AccessibilityTest['status']) => {
    setTests(prev => prev.map(test => 
      test.id === testId ? { ...test, status } : test
    ));
  };

  const getStatusIcon = (status: AccessibilityTest['status']) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'fail':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default:
        return <Info className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: AccessibilityTest['status']) => {
    switch (status) {
      case 'pass':
        return <Badge variant="default" className="bg-green-100 text-green-800">Pass</Badge>;
      case 'fail':
        return <Badge variant="destructive">Fail</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Warning</Badge>;
      default:
        return <Badge variant="outline">Not Tested</Badge>;
    }
  };

  const getCategoryIcon = (category: AccessibilityTest['category']) => {
    switch (category) {
      case 'visual':
        return <Eye className="w-4 h-4" />;
      case 'keyboard':
        return <Keyboard className="w-4 h-4" />;
      case 'screen-reader':
        return <Volume2 className="w-4 h-4" />;
      case 'color':
        return <Focus className="w-4 h-4" />;
      case 'navigation':
        return <Accessibility className="w-4 h-4" />;
    }
  };

  const groupedTests = tests.reduce((acc, test) => {
    if (!acc[test.category]) {
      acc[test.category] = [];
    }
    acc[test.category].push(test);
    return acc;
  }, {} as Record<string, AccessibilityTest[]>);

  const testSummary = {
    total: tests.length,
    passed: tests.filter(t => t.status === 'pass').length,
    failed: tests.filter(t => t.status === 'fail').length,
    warnings: tests.filter(t => t.status === 'warning').length,
    notTested: tests.filter(t => t.status === 'not-tested').length
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Accessibility className="w-5 h-5" />
            Accessibility Testing Panel
          </CardTitle>
          <CardDescription>
            Test and verify accessibility features of the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{testSummary.passed}</div>
              <div className="text-sm text-gray-600">Passed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{testSummary.failed}</div>
              <div className="text-sm text-gray-600">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{testSummary.warnings}</div>
              <div className="text-sm text-gray-600">Warnings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{testSummary.notTested}</div>
              <div className="text-sm text-gray-600">Not Tested</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="keyboard" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          {Object.keys(groupedTests).map(category => (
            <TabsTrigger key={category} value={category} className="flex items-center gap-2">
              {getCategoryIcon(category as AccessibilityTest['category'])}
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.entries(groupedTests).map(([category, categoryTests]) => (
          <TabsContent key={category} value={category} className="space-y-4">
            {categoryTests.map(test => (
              <Card key={test.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader 
                  className="pb-3"
                  onClick={() => setActiveTest(activeTest === test.id ? null : test.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(test.status)}
                      <div>
                        <CardTitle className="text-lg">{test.name}</CardTitle>
                        <CardDescription>{test.description}</CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(test.status)}
                  </div>
                </CardHeader>

                {activeTest === test.id && (
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Test Instructions:</h4>
                        <ol className="list-decimal list-inside space-y-1 text-sm">
                          {test.instructions.map((instruction, index) => (
                            <li key={index}>{instruction}</li>
                          ))}
                        </ol>
                      </div>

                      {test.fix && (
                        <div>
                          <h4 className="font-semibold mb-2">Fix:</h4>
                          <p className="text-sm text-gray-600">{test.fix}</p>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateTestStatus(test.id, 'pass')}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Pass
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateTestStatus(test.id, 'fail')}
                        >
                          <AlertTriangle className="w-4 h-4 mr-1" />
                          Fail
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateTestStatus(test.id, 'warning')}
                        >
                          <Info className="w-4 h-4 mr-1" />
                          Warning
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateTestStatus(test.id, 'not-tested')}
                        >
                          Reset
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
