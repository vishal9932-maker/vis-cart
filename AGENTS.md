# NovaCart Development Guide

## Architecture
- **FastAPI** (port 8000): Primary REST API - Python/SQLAlchemy/MySQL
- **Flask** (port 6000): AI microservices - recommendations, chatbot, fraud detection
- **Node.js/Express** (port 5000): Legacy API - Prisma/PostgreSQL
- **Node.js/Socket.IO** (port 4000): Realtime services - WebSockets, live tracking
- **Next.js** (port 3000): Frontend - React 19, Tailwind CSS v4, Zustand

## Commands

### Frontend
```bash
cd frontend
npm run dev     # Start dev server (port 3000)
npm run build   # Production build
npm run lint    # ESLint
```

### FastAPI Backend
```bash
cd backend-fastapi
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### AI Services
```bash
cd ai-services
pip install -r requirements.txt
python app/main.py
```

### Node.js Backend
```bash
cd backend
npm install
npm run dev     # tsx watch
npm run build   # TypeScript compile
```

### Realtime Service
```bash
cd realtime-service
npm install
npm start
```

### Infrastructure
```bash
docker compose up -d          # Start all services
docker compose up -d mysql redis elasticsearch  # Start only DB services
```

## API Endpoints
- FastAPI: http://localhost:8000/docs (Swagger UI)
- AI Services: http://localhost:6000/api/ai/
- Node API: http://localhost:5000/health
- Realtime: http://localhost:4000/api/health

## Key Files
- `backend-fastapi/app/main.py` - FastAPI entry point
- `backend-fastapi/app/api/v1/` - API route handlers
- `backend-fastapi/app/models/` - SQLAlchemy models
- `ai-services/app/main.py` - Flask AI entry point
- `ai-services/app/services/` - AI service implementations
- `frontend/src/app/page.tsx` - Main app component
- `frontend/src/components/` - React components
- `frontend/src/store/` - Zustand stores

## Database
- MySQL on port 3306 (FastAPI)
- PostgreSQL on port 5432 (Node.js legacy)
- Redis on port 6379 (cache/pub-sub)
- Elasticsearch on port 9200 (full-text search)

## Environment Variables
Copy `.env.example` files and configure:
- `backend-fastapi/.env` - FastAPI config
- `backend/.env` - Node.js config
- `frontend/.env.local` - Frontend config

## Deployment
- Docker: `docker compose up --build`
- Kubernetes: `kubectl apply -f k8s/`
- CI/CD: GitHub Actions in `.github/workflows/`
