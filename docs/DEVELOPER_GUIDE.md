# NeuraTradic Dashboard - Developer Guide

## Table of Contents
- [Project Structure](#project-structure)
- [Development Setup](#development-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Migrations](#database-migrations)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Project Structure

```
neura-tradic-dashboard/
├── .github/                 # GitHub workflows and templates
├── public/                  # Static files
├── src/
│   ├── api/                 # API routes
│   ├── components/          # Reusable UI components
│   ├── config/              # Configuration files
│   ├── db/                  # Database models and migrations
│   ├── hooks/               # Custom React hooks
│   ├── middleware/          # Express middleware
│   ├── pages/               # Next.js pages
│   ├── services/            # Business logic and external services
│   ├── styles/              # Global styles
│   ├── types/               # TypeScript type definitions
│   └── utils/               # Utility functions
├── tests/                   # Test files
└── .env.example             # Example environment variables
```

## Development Setup

### Prerequisites

- Node.js 18.x or later
- PostgreSQL 13+
- Redis 6+
- npm 9.x or later

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/neura-tradic-dashboard.git
   cd neura-tradic-dashboard
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

4. Update the environment variables in `.env.local` with your configuration.

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | Application environment (`development`, `test`, `production`) |
| `PORT` | No | `3000` | Port to run the application |
| `DATABASE_URL` | Yes | - | PostgreSQL connection string |
| `REDIS_URL` | Yes | - | Redis connection URL |
| `JWT_SECRET` | Yes | - | Secret key for JWT token signing |
| `JWT_EXPIRES_IN` | No | `7d` | JWT token expiration time |
| `CORS_ORIGIN` | No | `*` | Allowed CORS origins |
| `SENTRY_DSN` | No | - | Sentry DSN for error tracking |

## API Documentation

### Authentication

#### Login

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

**Response:**
```json
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Protected Routes

Include the JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

## Database Migrations

### Create a new migration
```bash
npm run migrate:create <migration-name>
```

### Run migrations
```bash
npm run migrate:up
```

### Rollback last migration
```bash
npm run migrate:down
```

## Testing

### Run unit tests
```bash
npm test
```

### Run integration tests
```bash
npm run test:integration
```

### Run tests with coverage
```bash
npm run test:coverage
```

## Deployment

### Production Build
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Using PM2
```bash
npm install -g pm2
pm2 start ecosystem.config.js --env production
```

## Troubleshooting

### Common Issues

#### Database Connection Issues
- Verify the database is running
- Check the connection string in `.env`
- Ensure the database user has proper permissions

#### Port Already in Use
```bash
lsof -i :3000
kill -9 <PID>
```

#### Missing Dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

## Support

For support, please contact the development team at [support@neuratradic.com](mailto:support@neuratradic.com).

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
