# NovaCart Deployment Guide

## Local Development

### Prerequisites
- Node.js 20+
- Python 3.12+
- Docker & Docker Compose
- MySQL 8.4
- Redis 7
- Elasticsearch 8.15

### Quick Start

```bash
# Clone the repository
git clone https://github.com/your-org/novacart.git
cd novacart

# Start infrastructure services
docker compose up -d mysql redis elasticsearch

# Start FastAPI backend
cd backend-fastapi
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Start AI services (separate terminal)
cd ai-services
pip install -r requirements.txt
python app/main.py

# Start Node.js backend
cd backend
npm install
npm run dev

# Start frontend (separate terminal)
cd frontend
npm install
npm run dev

# Start realtime service
cd realtime-service
npm install
npm start
```

### Using Docker Compose (Full Stack)

```bash
docker compose up --build
```

## Production Deployment

### Docker Deployment

```bash
# Build all services
docker compose -f docker-compose.prod.yml build

# Deploy
docker compose -f docker-compose.prod.yml up -d
```

### Kubernetes Deployment

```bash
# Create namespace and resources
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n novacart
kubectl get services -n novacart
```

### Environment Variables

Key environment variables for each service:

**FastAPI**: `DATABASE_URL`, `REDIS_URL`, `ELASTICSEARCH_URL`, `SECRET_KEY`, `CORS_ORIGINS`

**AI Services**: `REDIS_URL`, `OPENAI_API_KEY`

**Frontend**: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_AI_SERVICE_URL`, `NEXT_PUBLIC_REALTIME_URL`

## CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/ci-cd.yml`):
1. Lint & Test
2. Build & Push Docker images
3. Deploy to Kubernetes
4. Security scan with Trivy

## Monitoring

- **Health checks**: `/health` endpoint on all services
- **Logging**: Structured JSON logs via Sentry
- **Metrics**: OpenTelemetry instrumentation
- **APM**: Sentry performance monitoring

## Security

- Rate limiting via slowapi (FastAPI) and Nginx
- JWT with refresh tokens
- CORS restricted to frontend domain
- SQL injection protection via SQLAlchemy
- XSS protection via Helmet headers
- HTTPS enforced via Nginx/TLS
