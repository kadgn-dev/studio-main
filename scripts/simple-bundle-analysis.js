#!/usr/bin/env node

/**
 * Simple Bundle Analysis for Next.js with Turbopack
 * 
 * This script provides basic bundle analysis without webpack configuration
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Starting Simple Bundle Analysis...\n');

// 1. Build the application
console.log('📦 Building application...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build completed successfully\n');
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}

// 2. Analyze the build output
console.log('📊 Analyzing build output...');
try {
  const outDir = path.join(__dirname, '../out');
  const staticDir = path.join(outDir, 'static');
  
  if (!fs.existsSync(outDir)) {
    console.error('❌ Build output directory not found. Make sure to run "npm run build" first.');
    process.exit(1);
  }

  // Get file sizes
  const getFileSize = (filePath) => {
    try {
      const stats = fs.statSync(filePath);
      return stats.size;
    } catch (error) {
      return 0;
    }
  };

  const walkDir = (dir, fileList = []) => {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        walkDir(filePath, fileList);
      } else {
        fileList.push({
          path: filePath,
          size: stat.size,
          relativePath: path.relative(outDir, filePath)
        });
      }
    });
    return fileList;
  };

  const files = walkDir(staticDir);
  const jsFiles = files.filter(file => file.path.endsWith('.js'));
  const cssFiles = files.filter(file => file.path.endsWith('.css'));
  const otherFiles = files.filter(file => !file.path.endsWith('.js') && !file.path.endsWith('.css'));

  // Calculate totals
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const jsSize = jsFiles.reduce((sum, file) => sum + file.size, 0);
  const cssSize = cssFiles.reduce((sum, file) => sum + file.size, 0);
  const otherSize = otherFiles.reduce((sum, file) => sum + file.size, 0);

  // Sort files by size
  const sortedJsFiles = jsFiles.sort((a, b) => b.size - a.size);
  const sortedCssFiles = cssFiles.sort((a, b) => b.size - a.size);

  // Generate analysis report
  const analysis = {
    timestamp: new Date().toISOString(),
    summary: {
      totalFiles: files.length,
      totalSize: totalSize,
      totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
      jsFiles: jsFiles.length,
      jsSize: jsSize,
      jsSizeMB: (jsSize / 1024 / 1024).toFixed(2),
      cssFiles: cssFiles.length,
      cssSize: cssSize,
      cssSizeMB: (cssSize / 1024 / 1024).toFixed(2),
      otherFiles: otherFiles.length,
      otherSize: otherSize,
      otherSizeMB: (otherSize / 1024 / 1024).toFixed(2)
    },
    largestFiles: {
      js: sortedJsFiles.slice(0, 10).map(file => ({
        name: file.relativePath,
        size: file.size,
        sizeKB: (file.size / 1024).toFixed(2)
      })),
      css: sortedCssFiles.slice(0, 5).map(file => ({
        name: file.relativePath,
        size: file.size,
        sizeKB: (file.size / 1024).toFixed(2)
      }))
    },
    recommendations: generateRecommendations(analysis.summary, sortedJsFiles)
  };

  // Save analysis report
  const analysisDir = path.join(__dirname, '../bundle-analysis');
  if (!fs.existsSync(analysisDir)) {
    fs.mkdirSync(analysisDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(analysisDir, 'bundle-analysis.json'),
    JSON.stringify(analysis, null, 2)
  );

  // Generate human-readable report
  const report = generateHumanReadableReport(analysis);
  fs.writeFileSync(path.join(analysisDir, 'bundle-report.txt'), report);

  console.log('✅ Analysis completed successfully\n');
  console.log('📊 Bundle Analysis Summary:');
  console.log(`   Total Size: ${analysis.summary.totalSizeMB} MB`);
  console.log(`   JS Files: ${analysis.summary.jsFiles} files (${analysis.summary.jsSizeMB} MB)`);
  console.log(`   CSS Files: ${analysis.summary.cssFiles} files (${analysis.summary.cssSizeMB} MB)`);
  console.log(`   Other Files: ${analysis.summary.otherFiles} files (${analysis.summary.otherSizeMB} MB)`);
  console.log(`\n📁 Results saved to: ${analysisDir}`);
  console.log('📄 Check bundle-report.txt for detailed analysis');

} catch (error) {
  console.error('❌ Analysis failed:', error.message);
  process.exit(1);
}

function generateRecommendations(summary, jsFiles) {
  const recommendations = [];

  if (summary.jsSizeMB > 1) {
    recommendations.push({
      type: 'bundle-size',
      priority: 'High',
      description: 'JavaScript bundle is large',
      suggestion: 'Consider code splitting and lazy loading'
    });
  }

  if (jsFiles.length > 20) {
    recommendations.push({
      type: 'file-count',
      priority: 'Medium',
      description: 'High number of JavaScript files',
      suggestion: 'Consider bundling optimization'
    });
  }

  if (summary.totalSizeMB > 5) {
    recommendations.push({
      type: 'total-size',
      priority: 'High',
      description: 'Total bundle size is large',
      suggestion: 'Review dependencies and remove unused code'
    });
  }

  return recommendations;
}

function generateHumanReadableReport(analysis) {
  return `
# Bundle Analysis Report

Generated: ${analysis.timestamp}

## Summary
- Total Files: ${analysis.summary.totalFiles}
- Total Size: ${analysis.summary.totalSizeMB} MB
- JavaScript: ${analysis.summary.jsFiles} files (${analysis.summary.jsSizeMB} MB)
- CSS: ${analysis.summary.cssFiles} files (${analysis.summary.cssSizeMB} MB)
- Other: ${analysis.summary.otherFiles} files (${analysis.summary.otherSizeMB} MB)

## Largest JavaScript Files
${analysis.largestFiles.js.map(file => `- ${file.name}: ${file.sizeKB} KB`).join('\n')}

## Largest CSS Files
${analysis.largestFiles.css.map(file => `- ${file.name}: ${file.sizeKB} KB`).join('\n')}

## Recommendations
${analysis.recommendations.map(rec => `- [${rec.priority}] ${rec.description}: ${rec.suggestion}`).join('\n')}

## Next Steps
1. Review the largest files and consider optimization
2. Implement code splitting for large components
3. Use dynamic imports for non-critical features
4. Consider lazy loading for images and heavy components
5. Review and remove unused dependencies
`;
}
