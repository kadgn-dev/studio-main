#!/usr/bin/env node

/**
 * Bundle Analysis Script for NeuraTradic Dashboard
 * 
 * This script analyzes the Next.js bundle and provides:
 * - Bundle size analysis
 * - Dependency analysis
 * - Code splitting insights
 * - Performance recommendations
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const BUNDLE_ANALYSIS_DIR = path.join(__dirname, '../bundle-analysis');
const OUTPUT_DIR = path.join(__dirname, '../out');

// Ensure analysis directory exists
if (!fs.existsSync(BUNDLE_ANALYSIS_DIR)) {
  fs.mkdirSync(BUNDLE_ANALYSIS_DIR, { recursive: true });
}

console.log('🔍 Starting Bundle Analysis...\n');

// 1. Build the application
console.log('📦 Building application...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build completed successfully\n');
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}

// 2. Analyze bundle sizes
console.log('📊 Analyzing bundle sizes...');
try {
  // Generate detailed HTML report
  execSync(`npx source-map-explorer 'out/static/chunks/*.js' --html ${path.join(BUNDLE_ANALYSIS_DIR, 'bundle-analysis.html')}`, { stdio: 'inherit' });
  
  // Generate interactive analysis
  execSync(`npx source-map-explorer 'out/static/chunks/*.js' --json ${path.join(BUNDLE_ANALYSIS_DIR, 'bundle-analysis.json')}`, { stdio: 'inherit' });
  
  console.log('✅ Bundle analysis completed\n');
} catch (error) {
  console.error('❌ Bundle analysis failed:', error.message);
}

// 3. Analyze dependencies
console.log('📋 Analyzing dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));
  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  const depAnalysis = {
    totalDependencies: Object.keys(dependencies).length,
    productionDependencies: Object.keys(packageJson.dependencies).length,
    devDependencies: Object.keys(packageJson.devDependencies).length,
    largeDependencies: [],
    potentialOptimizations: []
  };

  // Identify potentially large dependencies
  const largeDeps = [
    'react', 'react-dom', 'next', 'lodash-es', 'recharts', 
    'lucide-react', '@radix-ui', 'firebase', 'genkit'
  ];
  
  largeDeps.forEach(dep => {
    if (dependencies[dep]) {
      depAnalysis.largeDependencies.push({
        name: dep,
        version: dependencies[dep],
        category: getDependencyCategory(dep)
      });
    }
  });

  // Generate optimization recommendations
  depAnalysis.potentialOptimizations = generateOptimizationRecommendations(depAnalysis);

  fs.writeFileSync(
    path.join(BUNDLE_ANALYSIS_DIR, 'dependency-analysis.json'),
    JSON.stringify(depAnalysis, null, 2)
  );

  console.log('✅ Dependency analysis completed\n');
} catch (error) {
  console.error('❌ Dependency analysis failed:', error.message);
}

// 4. Generate performance report
console.log('⚡ Generating performance report...');
try {
  const performanceReport = {
    timestamp: new Date().toISOString(),
    buildInfo: {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch
    },
    recommendations: [
      {
        category: 'Code Splitting',
        priority: 'High',
        description: 'Implement dynamic imports for large components',
        action: 'Use React.lazy() for route-based code splitting'
      },
      {
        category: 'Bundle Optimization',
        priority: 'Medium',
        description: 'Consider tree-shaking unused code',
        action: 'Review imports and remove unused dependencies'
      },
      {
        category: 'Image Optimization',
        priority: 'Medium',
        description: 'Optimize images and use Next.js Image component',
        action: 'Convert <img> tags to Next.js <Image> components'
      },
      {
        category: 'Third-party Libraries',
        priority: 'Low',
        description: 'Review large dependencies for alternatives',
        action: 'Consider lighter alternatives to heavy libraries'
      }
    ],
    nextSteps: [
      'Review bundle-analysis.html for visual bundle breakdown',
      'Check dependency-analysis.json for optimization opportunities',
      'Implement code splitting for large components',
      'Consider implementing service worker for caching'
    ]
  };

  fs.writeFileSync(
    path.join(BUNDLE_ANALYSIS_DIR, 'performance-report.json'),
    JSON.stringify(performanceReport, null, 2)
  );

  console.log('✅ Performance report generated\n');
} catch (error) {
  console.error('❌ Performance report generation failed:', error.message);
}

// 5. Generate summary
console.log('📋 Generating analysis summary...');
try {
  const summary = `
# Bundle Analysis Summary

Generated: ${new Date().toISOString()}

## Files Generated
- \`bundle-analysis.html\` - Interactive bundle visualization
- \`bundle-analysis.json\` - Raw bundle data
- \`dependency-analysis.json\` - Dependency analysis
- \`performance-report.json\` - Performance recommendations

## Quick Actions
1. Open \`bundle-analysis.html\` in your browser to explore the bundle
2. Review \`performance-report.json\` for optimization recommendations
3. Check \`dependency-analysis.json\` for dependency insights

## Next Steps
- Implement code splitting for large components
- Review and optimize image usage
- Consider lazy loading for non-critical components
- Monitor bundle size in CI/CD pipeline

## Commands
- \`npm run build:analyze:detailed\` - Generate detailed HTML report
- \`npm run build:analyze:interactive\` - Interactive bundle explorer
- \`npm run build:analyze\` - Next.js built-in analysis
`;

  fs.writeFileSync(path.join(BUNDLE_ANALYSIS_DIR, 'README.md'), summary);
  console.log('✅ Analysis summary generated\n');
} catch (error) {
  console.error('❌ Summary generation failed:', error.message);
}

console.log('🎉 Bundle analysis completed successfully!');
console.log(`📁 Results saved to: ${BUNDLE_ANALYSIS_DIR}`);
console.log('🌐 Open bundle-analysis.html in your browser to explore the results');

// Helper functions
function getDependencyCategory(dep) {
  if (dep.startsWith('@radix-ui')) return 'UI Components';
  if (dep.includes('react')) return 'React Ecosystem';
  if (dep.includes('next')) return 'Next.js';
  if (dep.includes('chart') || dep.includes('recharts')) return 'Charts/Visualization';
  if (dep.includes('lodash') || dep.includes('utils')) return 'Utilities';
  if (dep.includes('firebase') || dep.includes('auth')) return 'Authentication/Backend';
  return 'Other';
}

function generateOptimizationRecommendations(analysis) {
  const recommendations = [];
  
  if (analysis.largeDependencies.length > 10) {
    recommendations.push({
      type: 'dependency-cleanup',
      description: 'Consider removing unused dependencies',
      impact: 'Medium'
    });
  }
  
  if (analysis.productionDependencies > 30) {
    recommendations.push({
      type: 'bundle-splitting',
      description: 'Implement more aggressive code splitting',
      impact: 'High'
    });
  }
  
  return recommendations;
}
