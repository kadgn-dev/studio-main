# NeuraTradic Dashboard - Quick Start Guide

This guide will help you quickly set up the NeuraTradic Dashboard for local development.

## Prerequisites

- Node.js 18.x or later
- npm 9.x or later
- Docker (optional, for running dependencies)

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/neura-tradic-dashboard.git
   cd neura-tradic-dashboard
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Update the `.env.local` file with your configuration.

3. **Start development environment with Docker**
   ```bash
   # Start PostgreSQL and Redis
   docker-compose -f docker-compose.dev.yml up -d
   
   # Install dependencies
   npm install
   
   # Run database migrations
   npm run migrate:up
   
   # Start development server
   npm run dev
   ```

4. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Common Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm start` | Start production server |
| `npm test` | Run tests |
| `npm run lint` | Run linter |
| `npm run migrate:up` | Run database migrations |
| `npm run migrate:down` | Rollback last migration |

## Need Help?

- Check the [Developer Guide](DEVELOPER_GUIDE.md) for detailed information
- Review the [API Documentation](API_DOCS.md) for endpoint details
- Contact the development team at [dev@neuratradic.com](mailto:dev@neuratradic.com)
