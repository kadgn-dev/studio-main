# Development Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm ci
   ```

2. **Create Environment File**
   ```bash
   cp production.env.example .env.local
   ```

3. **Configure Development Environment**
   Edit `.env.local` with the following development settings:
   ```bash
   # Development Environment Configuration
   NODE_ENV=development
   NEXT_TELEMETRY_DISABLED=1
   PORT=3000
   HOSTNAME=localhost

   # Bot Engine Configuration (Development)
   BOT_ENGINE_URL=http://localhost:9003
   NEXT_PUBLIC_BOT_ENGINE_API_URL=http://localhost:9003/api
   NEXT_PUBLIC_BOT_WEBSOCKET_URL=ws://localhost:9003/ws/stream
   NEXT_PUBLIC_COLLABORATION_WS_URL=ws://localhost:9003/ws/collaboration
   NEXT_PUBLIC_ENABLE_BOT=true

   # Security (Development)
   NEXTAUTH_SECRET=dev-secret-key-change-in-production
   NEXTAUTH_URL=http://localhost:3000

   # Rate Limiting (Development - More lenient)
   RATE_LIMIT_MAX=1000
   RATE_LIMIT_WINDOW=900000

   # Performance Settings
   NEXT_PUBLIC_THROTTLE_HIGH_PRIORITY=50
   NEXT_PUBLIC_THROTTLE_MEDIUM_PRIORITY=200
   NEXT_PUBLIC_THROTTLE_LOW_PRIORITY=500
   NEXT_PUBLIC_THROTTLE_BATCH_DELAY=100

   # Logging (Development)
   LOG_LEVEL=debug
   LOG_FORMAT=pretty

   # Health Check
   HEALTH_CHECK_INTERVAL=30000
   HEALTH_CHECK_TIMEOUT=5000

   # API Key (Development - Optional)
   API_KEY_REQUIRED=false
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Open in Browser**
   Navigate to `http://localhost:3000`

## Development Commands

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm test` - Run tests

## Bot Engine Setup

For full functionality, you'll need to run the bot engine on port 9003. The dashboard will work in offline mode without it, but real-time features will be limited.

## Troubleshooting

### Port Already in Use
The development server will automatically find an available port if 3000 is occupied.

### Bot Engine Connection Issues
- Check if bot engine is running on port 9003
- Verify environment variables in `.env.local`
- Check browser console for connection errors

### Build Issues
- Run `npm run typecheck` to check for TypeScript errors
- Run `npm run lint` to check for ESLint errors
- Clear `.next` folder and rebuild if needed

## Environment Variables

All environment variables are now centralized in `src/lib/api-config.ts`. This ensures consistent configuration across the application.

## Security Notes

- Never commit `.env.local` to version control
- Use different secrets for development and production
- The development environment has more lenient rate limiting
