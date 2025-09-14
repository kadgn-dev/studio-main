#!/usr/bin/env node

/**
 * CSP Debug Script
 * 
 * This script helps debug Content Security Policy violations
 * by checking for common issues and providing solutions.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');

console.log('🔍 CSP Debug Script');
console.log('==================\n');

// Check if middleware.ts exists
const middlewarePath = path.join(projectRoot, 'middleware.ts');
if (fs.existsSync(middlewarePath)) {
  console.log('✅ middleware.ts exists');
  
  const middlewareContent = fs.readFileSync(middlewarePath, 'utf8');
  
  // Check for proper CSP configuration
  if (middlewareContent.includes('Content-Security-Policy')) {
    console.log('✅ CSP headers configured in middleware');
  } else {
    console.log('❌ CSP headers not found in middleware');
  }
  
  // Check for nonce handling
  if (middlewareContent.includes('nonce')) {
    console.log('✅ Nonce handling implemented');
  } else {
    console.log('❌ Nonce handling not found');
  }
  
  // Check for WebSocket support
  if (middlewareContent.includes('ws:') || middlewareContent.includes('wss:')) {
    console.log('✅ WebSocket connections allowed');
  } else {
    console.log('❌ WebSocket connections not configured');
  }
} else {
  console.log('❌ middleware.ts not found');
}

// Check next.config.ts
const nextConfigPath = path.join(projectRoot, 'next.config.ts');
if (fs.existsSync(nextConfigPath)) {
  console.log('✅ next.config.ts exists');
  
  const nextConfigContent = fs.readFileSync(nextConfigPath, 'utf8');
  
  // Check if CSP is removed from next.config (should be in middleware)
  if (nextConfigContent.includes('Content-Security-Policy')) {
    console.log('⚠️  CSP still configured in next.config.ts (should be in middleware)');
  } else {
    console.log('✅ CSP properly moved to middleware');
  }
  
  // Check for Turbopack configuration
  if (nextConfigContent.includes('turbopack')) {
    console.log('✅ Turbopack configuration found');
  } else {
    console.log('⚠️  Turbopack configuration not found');
  }
} else {
  console.log('❌ next.config.ts not found');
}

// Check layout.tsx
const layoutPath = path.join(projectRoot, 'src', 'app', 'layout.tsx');
if (fs.existsSync(layoutPath)) {
  console.log('✅ layout.tsx exists');
  
  const layoutContent = fs.readFileSync(layoutPath, 'utf8');
  
  // Check for nonce handling in layout
  if (layoutContent.includes('nonce')) {
    console.log('✅ Nonce handling in layout.tsx');
  } else {
    console.log('❌ Nonce handling not found in layout.tsx');
  }
  
  // Check for headers import
  if (layoutContent.includes('from "next/headers"')) {
    console.log('✅ Next.js headers import found');
  } else {
    console.log('❌ Next.js headers import not found');
  }
} else {
  console.log('❌ layout.tsx not found');
}

// Check for inline scripts/styles in components
console.log('\n🔍 Checking for inline scripts/styles...');
const srcDir = path.join(projectRoot, 'src');
const components = findFiles(srcDir, ['.tsx', '.ts']);

let inlineScripts = 0;
let inlineStyles = 0;

components.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  
  // Check for inline scripts
  if (content.includes('dangerouslySetInnerHTML') && content.includes('<script')) {
    inlineScripts++;
    console.log(`⚠️  Inline script found in: ${path.relative(projectRoot, file)}`);
  }
  
  // Check for inline styles
  if (content.includes('style={{') || content.includes('style=')) {
    inlineStyles++;
  }
});

if (inlineScripts === 0) {
  console.log('✅ No inline scripts found');
} else {
  console.log(`⚠️  Found ${inlineScripts} files with inline scripts`);
}

if (inlineStyles === 0) {
  console.log('✅ No inline styles found');
} else {
  console.log(`ℹ️  Found ${inlineStyles} files with inline styles (this is usually OK)`);
}

console.log('\n📋 Recommendations:');
console.log('==================');
console.log('1. Ensure all inline scripts use nonce attributes');
console.log('2. Move inline scripts to separate .js files when possible');
console.log('3. Test in incognito mode to avoid extension interference');
console.log('4. Check browser console for specific CSP violations');
console.log('5. Use the nonce hook for dynamic script injection');

console.log('\n🚀 Next steps:');
console.log('==============');
console.log('1. Run: npm run dev');
console.log('2. Open browser dev tools');
console.log('3. Check Console tab for CSP violations');
console.log('4. Check Network tab for blocked resources');

function findFiles(dir, extensions) {
  let files = [];
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        files = files.concat(findFiles(fullPath, extensions));
      } else if (stat.isFile() && extensions.some(ext => item.endsWith(ext))) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    // Ignore errors for directories we can't read
  }
  
  return files;
}
