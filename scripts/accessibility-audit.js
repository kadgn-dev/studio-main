#!/usr/bin/env node

/**
 * Accessibility Audit Script for NeuraTradic Dashboard
 * 
 * This script provides comprehensive accessibility testing and reporting
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('♿ Starting Accessibility Audit...\n');

// 1. Run ESLint accessibility checks
console.log('🔍 Running ESLint accessibility checks...');
try {
  const lintOutput = execSync('npm run lint:a11y', { 
    encoding: 'utf8',
    stdio: 'pipe'
  });
  
  console.log('✅ ESLint accessibility checks completed\n');
  
  // Parse lint output for accessibility issues
  const a11yIssues = parseLintOutput(lintOutput);
  
  // Generate accessibility report
  const auditReport = {
    timestamp: new Date().toISOString(),
    summary: {
      totalIssues: a11yIssues.length,
      errors: a11yIssues.filter(issue => issue.severity === 'error').length,
      warnings: a11yIssues.filter(issue => issue.severity === 'warn').length,
      criticalIssues: a11yIssues.filter(issue => isCriticalIssue(issue)).length
    },
    issues: a11yIssues,
    recommendations: generateAccessibilityRecommendations(a11yIssues),
    nextSteps: [
      'Review and fix all error-level accessibility issues',
      'Address warning-level issues for better user experience',
      'Test with screen readers and keyboard navigation',
      'Validate color contrast ratios',
      'Ensure all interactive elements are keyboard accessible'
    ]
  };

  // Save audit report
  const auditDir = path.join(__dirname, '../accessibility-audit');
  if (!fs.existsSync(auditDir)) {
    fs.mkdirSync(auditDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(auditDir, 'accessibility-report.json'),
    JSON.stringify(auditReport, null, 2)
  );

  // Generate human-readable report
  const report = generateHumanReadableReport(auditReport);
  fs.writeFileSync(path.join(auditDir, 'accessibility-report.md'), report);

  console.log('📊 Accessibility Audit Summary:');
  console.log(`   Total Issues: ${auditReport.summary.totalIssues}`);
  console.log(`   Errors: ${auditReport.summary.errors}`);
  console.log(`   Warnings: ${auditReport.summary.warnings}`);
  console.log(`   Critical Issues: ${auditReport.summary.criticalIssues}`);
  console.log(`\n📁 Results saved to: ${auditDir}`);
  console.log('📄 Check accessibility-report.md for detailed analysis');

} catch (error) {
  console.error('❌ Accessibility audit failed:', error.message);
  process.exit(1);
}

// Helper functions
function parseLintOutput(output) {
  const issues = [];
  const lines = output.split('\n');
  
  for (const line of lines) {
    if (line.includes('jsx-a11y/')) {
      const match = line.match(/^(.+):(\d+):(\d+)\s+(error|warn)\s+(.+?)\s+(.+)$/);
      if (match) {
        const [, file, lineNum, col, severity, rule, message] = match;
        issues.push({
          file: file.trim(),
          line: parseInt(lineNum),
          column: parseInt(col),
          severity,
          rule: rule.trim(),
          message: message.trim()
        });
      }
    }
  }
  
  return issues;
}

function isCriticalIssue(issue) {
  const criticalRules = [
    'jsx-a11y/alt-text',
    'jsx-a11y/anchor-has-content',
    'jsx-a11y/aria-props',
    'jsx-a11y/aria-role',
    'jsx-a11y/click-events-have-key-events',
    'jsx-a11y/heading-has-content',
    'jsx-a11y/html-has-lang',
    'jsx-a11y/label-has-associated-control',
    'jsx-a11y/role-has-required-aria-props'
  ];
  
  return criticalRules.includes(issue.rule) && issue.severity === 'error';
}

function generateAccessibilityRecommendations(issues) {
  const recommendations = [];
  
  const issueCounts = {};
  issues.forEach(issue => {
    issueCounts[issue.rule] = (issueCounts[issue.rule] || 0) + 1;
  });
  
  // Generate recommendations based on common issues
  if (issueCounts['jsx-a11y/alt-text']) {
    recommendations.push({
      type: 'images',
      priority: 'High',
      description: 'Missing alt text on images',
      count: issueCounts['jsx-a11y/alt-text'],
      action: 'Add descriptive alt text to all images'
    });
  }
  
  if (issueCounts['jsx-a11y/click-events-have-key-events']) {
    recommendations.push({
      type: 'keyboard',
      priority: 'High',
      description: 'Click events without keyboard support',
      count: issueCounts['jsx-a11y/click-events-have-key-events'],
      action: 'Add keyboard event handlers for all clickable elements'
    });
  }
  
  if (issueCounts['jsx-a11y/label-has-associated-control']) {
    recommendations.push({
      type: 'forms',
      priority: 'High',
      description: 'Form labels not associated with controls',
      count: issueCounts['jsx-a11y/label-has-associated-control'],
      action: 'Associate labels with form controls using htmlFor and id'
    });
  }
  
  if (issueCounts['jsx-a11y/aria-role']) {
    recommendations.push({
      type: 'aria',
      priority: 'Medium',
      description: 'Invalid ARIA roles',
      count: issueCounts['jsx-a11y/aria-role'],
      action: 'Use valid ARIA roles or remove invalid ones'
    });
  }
  
  return recommendations;
}

function generateHumanReadableReport(auditReport) {
  return `
# Accessibility Audit Report

Generated: ${auditReport.timestamp}

## Summary
- Total Issues: ${auditReport.summary.totalIssues}
- Errors: ${auditReport.summary.errors}
- Warnings: ${auditReport.summary.warnings}
- Critical Issues: ${auditReport.summary.criticalIssues}

## Issues by File
${auditReport.issues.reduce((acc, issue) => {
  if (!acc[issue.file]) acc[issue.file] = [];
  acc[issue.file].push(issue);
  return acc;
}, {}).map(([file, issues]) => `
### ${file}
${issues.map(issue => `- Line ${issue.line}: ${issue.severity.toUpperCase()} - ${issue.rule}: ${issue.message}`).join('\n')}
`).join('\n')}

## Recommendations
${auditReport.recommendations.map(rec => `
### ${rec.type.toUpperCase()} - ${rec.priority} Priority
- **Issue**: ${rec.description} (${rec.count} occurrences)
- **Action**: ${rec.action}
`).join('\n')}

## Next Steps
${auditReport.nextSteps.map(step => `- ${step}`).join('\n')}

## Accessibility Testing Checklist
- [ ] All images have descriptive alt text
- [ ] All interactive elements are keyboard accessible
- [ ] Form labels are properly associated with controls
- [ ] Color contrast meets WCAG AA standards
- [ ] Focus indicators are visible and clear
- [ ] Page has proper heading structure (h1, h2, h3, etc.)
- [ ] All content is accessible via screen reader
- [ ] No keyboard traps exist
- [ ] Error messages are clearly associated with form fields
- [ ] Interactive elements have appropriate ARIA labels

## Resources
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WebAIM Accessibility Checklist](https://webaim.org/articles/checklist)
- [React Accessibility Guide](https://reactjs.org/docs/accessibility.html)
`;
}
