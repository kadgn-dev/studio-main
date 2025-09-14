/**
 * Hydration Debugging Utilities
 * 
 * This module provides utilities to detect and debug hydration mismatches
 * between server-side and client-side rendering.
 */

interface HydrationWarning {
  type: 'text-mismatch' | 'attribute-mismatch' | 'hydration-failed' | 'useEffect-loop';
  message: string;
  component?: string;
  timestamp: number;
}

class HydrationDebugger {
  private warnings: HydrationWarning[] = [];
  private isEnabled: boolean = false;

  constructor() {
    this.isEnabled = process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_DEBUG_HYDRATION === 'true';
  }

  /**
   * Enable hydration debugging
   */
  enable() {
    this.isEnabled = true;
    this.setupConsoleInterception();
    this.setupErrorBoundary();
  }

  /**
   * Disable hydration debugging
   */
  disable() {
    this.isEnabled = false;
  }

  /**
   * Get all collected warnings
   */
  getWarnings(): HydrationWarning[] {
    return [...this.warnings];
  }

  /**
   * Clear all warnings
   */
  clearWarnings() {
    this.warnings = [];
  }

  /**
   * Log a hydration warning
   */
  logWarning(type: HydrationWarning['type'], message: string, component?: string) {
    if (!this.isEnabled) return;

    const warning: HydrationWarning = {
      type,
      message,
      component,
      timestamp: Date.now()
    };

    this.warnings.push(warning);
    console.warn(`[Hydration Debug] ${type.toUpperCase()}:`, message, component ? `in ${component}` : '');
  }

  /**
   * Setup console interception to catch hydration warnings
   */
  private setupConsoleInterception() {
    if (typeof window === 'undefined') return;

    const originalError = console.error;
    const originalWarn = console.warn;

    console.error = (...args) => {
      const message = args.join(' ');
      
      if (message.includes('Text content did not match')) {
        this.logWarning('text-mismatch', message);
      } else if (message.includes('Hydration failed')) {
        this.logWarning('hydration-failed', message);
      } else if (message.includes('Warning: Expected server HTML to contain')) {
        this.logWarning('attribute-mismatch', message);
      }
      
      originalError.apply(console, args);
    };

    console.warn = (...args) => {
      const message = args.join(' ');
      
      if (message.includes('Maximum update depth exceeded')) {
        this.logWarning('useEffect-loop', message);
      }
      
      originalWarn.apply(console, args);
    };
  }

  /**
   * Setup error boundary for React errors
   */
  private setupErrorBoundary() {
    if (typeof window === 'undefined') return;

    window.addEventListener('error', (event) => {
      if (event.message.includes('Hydration') || event.message.includes('hydration')) {
        this.logWarning('hydration-failed', event.message);
      }
    });
  }

  /**
   * Check for common hydration issues in a component
   */
  checkComponent(componentName: string, element: HTMLElement | null) {
    if (!this.isEnabled || !element) return;

    // Check for text content mismatches
    const textNodes = this.getTextNodes(element);
    textNodes.forEach(node => {
      if (node.textContent?.includes('undefined') || node.textContent?.includes('null')) {
        this.logWarning('text-mismatch', `Text node contains undefined/null: "${node.textContent}"`, componentName);
      }
    });

    // Check for conditional rendering based on window
    const hasWindowConditionals = element.querySelector('[data-window-conditional]');
    if (hasWindowConditionals) {
      this.logWarning('useEffect-loop', 'Component uses window-based conditional rendering', componentName);
    }
  }

  /**
   * Get all text nodes in an element
   */
  private getTextNodes(element: HTMLElement): Text[] {
    const textNodes: Text[] = [];
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node;
    while ((node = walker.nextNode())) {
      textNodes.push(node as Text);
    }

    return textNodes;
  }

  /**
   * Generate a hydration report
   */
  generateReport(): string {
    if (this.warnings.length === 0) {
      return '✅ No hydration issues detected';
    }

    const report = [
      '🚨 Hydration Issues Detected:',
      `Total warnings: ${this.warnings.length}`,
      ''
    ];

    const groupedWarnings = this.warnings.reduce((acc, warning) => {
      if (!acc[warning.type]) acc[warning.type] = [];
      acc[warning.type].push(warning);
      return acc;
    }, {} as Record<string, HydrationWarning[]>);

    Object.entries(groupedWarnings).forEach(([type, warnings]) => {
      report.push(`${type.toUpperCase()} (${warnings.length}):`);
      warnings.forEach(warning => {
        report.push(`  - ${warning.message}`);
        if (warning.component) {
          report.push(`    Component: ${warning.component}`);
        }
      });
      report.push('');
    });

    return report.join('\n');
  }
}

// Export singleton instance
export const hydrationDebugger = new HydrationDebugger();

// Auto-enable in development
if (typeof window !== 'undefined') {
  hydrationDebugger.enable();
}

// Export utility functions
export const checkHydrationIssues = (componentName: string, element: HTMLElement | null) => {
  hydrationDebugger.checkComponent(componentName, element);
};

export const getHydrationReport = () => {
  return hydrationDebugger.generateReport();
};

export const clearHydrationWarnings = () => {
  hydrationDebugger.clearWarnings();
};
