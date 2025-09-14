#!/usr/bin/env node

/**
 * Production Startup Script for NeuraTradic Dashboard
 * 
 * This script handles:
 * - Dynamic port binding
 * - Environment validation
 * - Health checks
 * - Graceful shutdown
 */

import { spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const CONFIG = {
  DEFAULT_PORT: process.env.PORT || '3000',
  HOSTNAME: process.env.HOSTNAME || 'localhost',
  NODE_ENV: process.env.NODE_ENV || 'production',
  MAX_PORT_ATTEMPTS: 100,
  HEALTH_CHECK_INTERVAL: 5000,
  STARTUP_TIMEOUT: 30000
};

/**
 * Check if a port is available
 */
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    
    server.listen(port, CONFIG.HOSTNAME, () => {
      server.once('close', () => resolve(true));
      server.close();
    });
    
    server.on('error', () => resolve(false));
  });
}

/**
 * Find available port starting from default
 */
async function findAvailablePort(startPort) {
  console.log(`🔍 Checking port availability starting from ${startPort}...`);
  
  for (let port = startPort; port < startPort + CONFIG.MAX_PORT_ATTEMPTS; port++) {
    if (await isPortAvailable(port)) {
      if (port !== startPort) {
        console.log(`⚠️  Port ${startPort} is in use, using port ${port} instead`);
      } else {
        console.log(`✅ Port ${port} is available`);
      }
      return port;
    }
  }
  
  throw new Error(`No available ports found in range ${startPort}-${startPort + CONFIG.MAX_PORT_ATTEMPTS - 1}`);
}

/**
 * Health check function
 */
async function healthCheck(port) {
  try {
    const options = {
      hostname: CONFIG.HOSTNAME,
      port: port,
      path: '/api/health/simple',
      method: 'GET',
      timeout: 5000
    };
    
    return new Promise((resolve) => {
      const req = http.request(options, (res) => {
        resolve(res.statusCode === 200);
      });
      
      req.on('error', () => resolve(false));
      req.on('timeout', () => resolve(false));
      req.end();
    });
  } catch (error) {
    return false;
  }
}

/**
 * Start the production server
 */
async function startProductionServer() {
  try {
    console.log('🚀 Starting NeuraTradic Dashboard in Production Mode...');
    console.log(`📋 Configuration:`);
    console.log(`   - Environment: ${CONFIG.NODE_ENV}`);
    console.log(`   - Hostname: ${CONFIG.HOSTNAME}`);
    console.log(`   - Default Port: ${CONFIG.DEFAULT_PORT}`);
    
    // Find available port
    const port = await findAvailablePort(parseInt(CONFIG.DEFAULT_PORT, 10));
    
    // Set environment variables
    process.env.PORT = port.toString();
    process.env.NODE_ENV = CONFIG.NODE_ENV;
    process.env.HOSTNAME = CONFIG.HOSTNAME;
    
    // Start the server
    console.log(`🔄 Starting server on port ${port}...`);
    
    const serverProcess = spawn('node', ['server.js'], {
      stdio: 'inherit',
      env: { ...process.env, PORT: port.toString() },
      cwd: __dirname
    });
    
    // Handle process events
    serverProcess.on('error', (error) => {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    });
    
    serverProcess.on('exit', (code) => {
      console.log(`🛑 Server process exited with code ${code}`);
      process.exit(code);
    });
    
    // Wait for server to start and perform health check
    console.log('⏳ Waiting for server to start...');
    
    let healthCheckPassed = false;
    const startTime = Date.now();
    
    while (!healthCheckPassed && (Date.now() - startTime) < CONFIG.STARTUP_TIMEOUT) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      healthCheckPassed = await healthCheck(port);
      
      if (!healthCheckPassed) {
        process.stdout.write('.');
      }
    }
    
    if (healthCheckPassed) {
      console.log('\n✅ Server is healthy and ready!');
      console.log(`📱 Dashboard URL: http://${CONFIG.HOSTNAME}:${port}`);
      console.log(`🔧 Health Check: http://${CONFIG.HOSTNAME}:${port}/api/health/simple`);
      console.log(`⏰ Started at: ${new Date().toISOString()}`);
    } else {
      console.log('\n❌ Server failed health check');
      process.exit(1);
    }
    
    // Graceful shutdown handling
    process.on('SIGTERM', () => {
      console.log('\n🛑 SIGTERM received, shutting down gracefully...');
      serverProcess.kill('SIGTERM');
    });
    
    process.on('SIGINT', () => {
      console.log('\n🛑 SIGINT received, shutting down gracefully...');
      serverProcess.kill('SIGINT');
    });
    
  } catch (error) {
    console.error('❌ Failed to start production server:', error.message);
    process.exit(1);
  }
}

// Start the server
startProductionServer();
