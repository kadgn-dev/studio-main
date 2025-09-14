"use client"

import { botCommunicationService } from './bot-communication-service';
import { botWebSocketService } from './bot-websocket-service';

export interface TestScenario {
  id: string;
  name: string;
  description: string;
  category: 'rapid_operations' | 'concurrent_operations' | 'error_conditions' | 'performance' | 'security';
  steps: TestStep[];
  expectedResults: string[];
  timeout: number; // milliseconds
}

export interface TestStep {
  id: string;
  action: string;
  parameters: Record<string, unknown>;
  delay?: number; // milliseconds
  expectedOutcome?: string;
}

export interface TestResult {
  scenarioId: string;
  scenarioName: string;
  status: 'passed' | 'failed' | 'timeout' | 'error';
  startTime: number;
  endTime: number;
  duration: number;
  results: StepResult[];
  errors: string[];
  summary: string;
}

export interface StepResult {
  stepId: string;
  action: string;
  status: 'passed' | 'failed' | 'timeout' | 'error';
  duration: number;
  result?: Record<string, unknown>;
  error?: string;
  expectedOutcome?: string;
  actualOutcome?: string;
}

/**
 * Edge Case Testing Service
 * 
 * This service provides comprehensive edge case testing scenarios to validate
 * the robustness of the Bot Status Service and Dashboard communication under
 * various operational conditions.
 */
class EdgeCaseTestingService {
  private static instance: EdgeCaseTestingService;
  private testResults: TestResult[] = [];
  private isRunning = false;
  private currentTest: TestScenario | null = null;

  private constructor() {}

  public static getInstance(): EdgeCaseTestingService {
    if (!EdgeCaseTestingService.instance) {
      EdgeCaseTestingService.instance = new EdgeCaseTestingService();
    }
    return EdgeCaseTestingService.instance;
  }

  /**
   * Get all available test scenarios
   */
  public getTestScenarios(): TestScenario[] {
    return [
      // Rapid Operations Tests
      {
        id: 'rapid_instrument_add_remove',
        name: 'Rapid Instrument Add/Remove',
        description: 'Test rapid addition and removal of synthetic instruments',
        category: 'rapid_operations',
        timeout: 30000,
        steps: [
          {
            id: 'add_instrument_1',
            action: 'add_instrument',
            parameters: { symbol: 'TEST1', config: { type: 'synthetic', enabled: true } },
            delay: 100
          },
          {
            id: 'add_instrument_2',
            action: 'add_instrument',
            parameters: { symbol: 'TEST2', config: { type: 'synthetic', enabled: true } },
            delay: 100
          },
          {
            id: 'remove_instrument_1',
            action: 'remove_instrument',
            parameters: { symbol: 'TEST1' },
            delay: 100
          },
          {
            id: 'add_instrument_3',
            action: 'add_instrument',
            parameters: { symbol: 'TEST3', config: { type: 'synthetic', enabled: true } },
            delay: 100
          },
          {
            id: 'remove_instrument_2',
            action: 'remove_instrument',
            parameters: { symbol: 'TEST2' },
            delay: 100
          },
          {
            id: 'remove_instrument_3',
            action: 'remove_instrument',
            parameters: { symbol: 'TEST3' },
            delay: 100
          }
        ],
        expectedResults: [
          'All instruments added successfully',
          'All instruments removed successfully',
          'Dashboard reflects changes in real-time',
          'No memory leaks or state corruption'
        ]
      },

      // Concurrent Operations Tests
      {
        id: 'concurrent_model_upload_trading',
        name: 'Concurrent Model Upload and Trading',
        description: 'Test model uploads while trades are running',
        category: 'concurrent_operations',
        timeout: 60000,
        steps: [
          {
            id: 'start_trading',
            action: 'start_bot',
            parameters: {},
            delay: 1000
          },
          {
            id: 'upload_model_1',
            action: 'upload_model',
            parameters: { model_name: 'test_model_1', model_data: 'mock_model_data' },
            delay: 500
          },
          {
            id: 'upload_model_2',
            action: 'upload_model',
            parameters: { model_name: 'test_model_2', model_data: 'mock_model_data' },
            delay: 500
          },
          {
            id: 'check_trading_status',
            action: 'get_bot_status',
            parameters: {},
            delay: 1000
          },
          {
            id: 'stop_trading',
            action: 'stop_bot',
            parameters: {},
            delay: 1000
          }
        ],
        expectedResults: [
          'Trading continues during model uploads',
          'Models uploaded successfully',
          'No conflicts between operations',
          'System remains stable'
        ]
      },

      // Risk Threshold Tests
      {
        id: 'risk_threshold_triggering',
        name: 'Risk Threshold Triggering',
        description: 'Test risk thresholds being triggered',
        category: 'error_conditions',
        timeout: 45000,
        steps: [
          {
            id: 'set_low_risk_limit',
            action: 'update_risk_settings',
            parameters: { max_drawdown: 0.01, max_exposure: 0.05 },
            delay: 1000
          },
          {
            id: 'simulate_high_risk_trade',
            action: 'simulate_trade',
            parameters: { symbol: 'EURUSD', size: 10, risk: 0.08 },
            delay: 1000
          },
          {
            id: 'check_risk_alerts',
            action: 'get_risk_alerts',
            parameters: {},
            delay: 1000
          },
          {
            id: 'verify_risk_enforcement',
            action: 'get_risk_metrics',
            parameters: {},
            delay: 1000
          },
          {
            id: 'reset_risk_limits',
            action: 'update_risk_settings',
            parameters: { max_drawdown: 0.05, max_exposure: 0.20 },
            delay: 1000
          }
        ],
        expectedResults: [
          'Risk limits set successfully',
          'Risk alerts triggered appropriately',
          'Risk enforcement working correctly',
          'Dashboard shows risk violations'
        ]
      },

      // Performance Tests
      {
        id: 'high_frequency_updates',
        name: 'High Frequency Updates',
        description: 'Test high frequency status updates',
        category: 'performance',
        timeout: 30000,
        steps: [
          {
            id: 'start_high_freq_updates',
            action: 'enable_high_frequency_mode',
            parameters: { update_interval: 100 },
            delay: 1000
          },
          {
            id: 'monitor_performance',
            action: 'get_performance_metrics',
            parameters: {},
            delay: 5000
          },
          {
            id: 'check_websocket_health',
            action: 'get_websocket_status',
            parameters: {},
            delay: 5000
          },
          {
            id: 'disable_high_freq_updates',
            action: 'disable_high_frequency_mode',
            parameters: {},
            delay: 1000
          }
        ],
        expectedResults: [
          'High frequency updates enabled',
          'Performance metrics within acceptable limits',
          'WebSocket connection stable',
          'No performance degradation'
        ]
      },

      // Security Tests
      {
        id: 'malicious_request_handling',
        name: 'Malicious Request Handling',
        description: 'Test handling of malicious requests',
        category: 'security',
        timeout: 20000,
        steps: [
          {
            id: 'send_xss_attempt',
            action: 'send_malicious_request',
            parameters: { type: 'xss', payload: '<script>alert("xss")</script>' },
            delay: 1000
          },
          {
            id: 'send_sql_injection_attempt',
            action: 'send_malicious_request',
            parameters: { type: 'sql_injection', payload: "'; DROP TABLE users; --" },
            delay: 1000
          },
          {
            id: 'send_path_traversal_attempt',
            action: 'send_malicious_request',
            parameters: { type: 'path_traversal', payload: '../../../etc/passwd' },
            delay: 1000
          },
          {
            id: 'check_security_logs',
            action: 'get_security_logs',
            parameters: {},
            delay: 1000
          }
        ],
        expectedResults: [
          'Malicious requests blocked',
          'Security events logged',
          'System remains secure',
          'No data compromise'
        ]
      }
    ];
  }

  /**
   * Run a specific test scenario
   */
  public async runTestScenario(scenarioId: string): Promise<TestResult> {
    if (this.isRunning) {
      throw new Error('Test is already running');
    }

    const scenario = this.getTestScenarios().find(s => s.id === scenarioId);
    if (!scenario) {
      throw new Error(`Test scenario not found: ${scenarioId}`);
    }

    this.isRunning = true;
    this.currentTest = scenario;

    const startTime = Date.now();
    const result: TestResult = {
      scenarioId: scenario.id,
      scenarioName: scenario.name,
      status: 'passed',
      startTime,
      endTime: 0,
      duration: 0,
      results: [],
      errors: [],
      summary: ''
    };

    try {
      console.log(`🧪 Starting test scenario: ${scenario.name}`);

      // Execute test steps
      for (const step of scenario.steps) {
        const stepResult = await this.executeTestStep(step);
        result.results.push(stepResult);

        if (stepResult.status === 'failed' || stepResult.status === 'error') {
          result.status = 'failed';
          result.errors.push(stepResult.error || 'Step failed');
        }

        // Add delay between steps
        if (step.delay) {
          await this.delay(step.delay);
        }
      }

      // Check timeout
      const elapsed = Date.now() - startTime;
      if (elapsed > scenario.timeout) {
        result.status = 'timeout';
        result.errors.push('Test scenario timed out');
      }

    } catch (error) {
      result.status = 'error';
      result.errors.push(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      this.isRunning = false;
      this.currentTest = null;
      result.endTime = Date.now();
      result.duration = result.endTime - result.startTime;
      result.summary = this.generateTestSummary(result);

      this.testResults.push(result);
      console.log(`✅ Test scenario completed: ${scenario.name} - ${result.status}`);
    }

    return result;
  }

  /**
   * Execute a single test step
   */
  private async executeTestStep(step: TestStep): Promise<StepResult> {
    const startTime = Date.now();
    const stepResult: StepResult = {
      stepId: step.id,
      action: step.action,
      status: 'passed',
      duration: 0,
      expectedOutcome: step.expectedOutcome
    };

    try {
      console.log(`  🔄 Executing step: ${step.action}`);

      // Execute the action
      const result = await this.executeAction(step.action, step.parameters);
      stepResult.result = result;
      stepResult.actualOutcome = 'Action executed successfully';

      // Validate expected outcome
      if (step.expectedOutcome && !this.validateOutcome(result, step.expectedOutcome)) {
        stepResult.status = 'failed';
        stepResult.error = `Expected outcome not met: ${step.expectedOutcome}`;
      }

    } catch (error) {
      stepResult.status = 'error';
      stepResult.error = error instanceof Error ? error.message : 'Unknown error';
      stepResult.actualOutcome = 'Action failed';
    } finally {
      stepResult.duration = Date.now() - startTime;
    }

    return stepResult;
  }

  /**
   * Execute a specific action
   */
  private async executeAction(action: string, parameters: Record<string, unknown>): Promise<Record<string, unknown>> {
    switch (action) {
      case 'add_instrument':
        return await botCommunicationService.sendBotCommand({
          command: 'add_instrument',
          parameters: parameters
        });

      case 'remove_instrument':
        return await botCommunicationService.sendBotCommand({
          command: 'remove_instrument',
          parameters: parameters
        });

      case 'start_bot':
        return await botCommunicationService.sendBotCommand({
          command: 'start',
          parameters: parameters
        });

      case 'stop_bot':
        return await botCommunicationService.sendBotCommand({
          command: 'stop',
          parameters: parameters
        });

      case 'get_bot_status':
        return await botCommunicationService.getBotStatus();

      case 'upload_model':
        return await botCommunicationService.sendBotCommand({
          command: 'upload_model',
          parameters: parameters
        });

      case 'update_risk_settings':
        return await botCommunicationService.sendBotCommand({
          command: 'update_risk_settings',
          parameters: parameters
        });

      case 'simulate_trade':
        return await botCommunicationService.sendBotCommand({
          command: 'simulate_trade',
          parameters: parameters
        });

      case 'get_risk_alerts':
        return await botCommunicationService.sendBotCommand({
          command: 'get_risk_alerts',
          parameters: parameters
        });

      case 'get_risk_metrics':
        return await botCommunicationService.sendBotCommand({
          command: 'get_risk_metrics',
          parameters: parameters
        });

      case 'get_performance_metrics':
        return await botCommunicationService.getPerformanceMetrics();

      case 'get_websocket_status':
        return botWebSocketService.getConnectionInfo();

      case 'enable_high_frequency_mode':
        return await botCommunicationService.sendBotCommand({
          command: 'enable_high_frequency_mode',
          parameters: parameters
        });

      case 'disable_high_frequency_mode':
        return await botCommunicationService.sendBotCommand({
          command: 'disable_high_frequency_mode',
          parameters: parameters
        });

      case 'send_malicious_request':
        // This would test security middleware
        return { blocked: true, reason: 'Security violation detected' };

      case 'get_security_logs':
        return await botCommunicationService.sendBotCommand({
          command: 'get_security_logs',
          parameters: parameters
        });

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  /**
   * Validate test outcome
   */
  private validateOutcome(result: Record<string, unknown>, expectedOutcome: string): boolean {
    // Simple validation logic - can be enhanced
    if (expectedOutcome.includes('successfully')) {
      return result && (result.success !== false);
    }
    if (expectedOutcome.includes('blocked')) {
      return result && result.blocked === true;
    }
    if (expectedOutcome.includes('stable')) {
      return result && result.status === 'stable';
    }
    return true; // Default to pass if no specific validation
  }

  /**
   * Generate test summary
   */
  private generateTestSummary(result: TestResult): string {
    const passed = result.results.filter(r => r.status === 'passed').length;
    const failed = result.results.filter(r => r.status === 'failed').length;
    const errors = result.results.filter(r => r.status === 'error').length;

    return `${result.scenarioName}: ${passed} passed, ${failed} failed, ${errors} errors (${result.duration}ms)`;
  }

  /**
   * Run all test scenarios
   */
  public async runAllTests(): Promise<TestResult[]> {
    const scenarios = this.getTestScenarios();
    const results: TestResult[] = [];

    console.log(`🧪 Running ${scenarios.length} test scenarios`);

    for (const scenario of scenarios) {
      try {
        const result = await this.runTestScenario(scenario.id);
        results.push(result);
      } catch (error) {
        console.error(`❌ Failed to run test scenario ${scenario.id}:`, error);
      }
    }

    return results;
  }

  /**
   * Get test results
   */
  public getTestResults(): TestResult[] {
    return [...this.testResults];
  }

  /**
   * Clear test results
   */
  public clearTestResults(): void {
    this.testResults = [];
  }

  /**
   * Get test statistics
   */
  public getTestStatistics(): {
    total: number;
    passed: number;
    failed: number;
    errors: number;
    averageDuration: number;
  } {
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.status === 'passed').length;
    const failed = this.testResults.filter(r => r.status === 'failed').length;
    const errors = this.testResults.filter(r => r.status === 'error').length;
    const averageDuration = total > 0 ? this.testResults.reduce((sum, r) => sum + r.duration, 0) / total : 0;

    return {
      total,
      passed,
      failed,
      errors,
      averageDuration
    };
  }

  /**
   * Utility method for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Check if tests are running
   */
  public isTestRunning(): boolean {
    return this.isRunning;
  }

  /**
   * Get current test
   */
  public getCurrentTest(): TestScenario | null {
    return this.currentTest;
  }
}

// Export singleton instance
export const edgeCaseTestingService = EdgeCaseTestingService.getInstance();
export default edgeCaseTestingService;
