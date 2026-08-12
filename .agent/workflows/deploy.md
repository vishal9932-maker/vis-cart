---
description: How to run and deploy the NovaCart E-Commerce platform
---

# Deploy Workflow for NovaCart

Follow these steps to run the application locally or deploy it to a production server.

## Local Execution Workflow

1. Start the PostgreSQL and Redis services (either locally or through Docker)
   ```bash
   docker-compose up -d postgres redis
   ```

2. Run backend migrations, seed database, and launch API gateway
   ```bash
   cd backend
   npm install
   npx prisma db push
   npm run prisma:seed
   npm run dev
   ```

3. Initialize and run Next.js client
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

## Production Docker Deploy Workflow

// turbo
1. Build and boot all containers (API Gateway, Client, PostgreSQL, Redis) synchronously
   ```bash
   docker-compose up --build -d
   ```
