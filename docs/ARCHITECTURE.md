# NovaCart Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              Next.js Frontend (React 19)                 │ │
│  │  - Tailwind CSS (v4)                                     │ │
│  │  - Framer Motion (animations)                            │ │
│  │  - Zustand (state management)                            │ │
│  │  - Socket.IO Client (real-time)                          │ │
│  │  - PWA Support                                           │ │
│  └──────────────┬──────────────────────────────────────────┘ │
└─────────────────┼───────────────────────────────────────────┘
                  │
┌─────────────────┼───────────────────────────────────────────┐
│         API Gateway (Nginx / Kubernetes Ingress)            │
│         Load Balancer, SSL Termination, Rate Limiting       │
└─────────────────┼───────────────────────────────────────────┘
                  │
    ┌─────────────┼─────────────┬─────────────────┐
    │             │             │                  │
┌───▼──────┐ ┌───▼──────┐ ┌───▼──────┐    ┌──────▼─────┐
│ FastAPI  │ │ Flask    │ │Node/Expr │    │   Socket   │
│ (Primary)│ │(AI Svc)  │ │(Legacy)  │    │   (Realtime)│
│ :8000    │ │:6000     │ │:5000     │    │   :4000     │
└───┬──────┘ └───┬──────┘ └───┬──────┘    └──────┬─────┘
    │            │            │                   │
    └────────────┴────────────┴───────────────────┘
                         │
              ┌──────────┼──────────┐
              │          │          │
         ┌────▼───┐ ┌───▼────┐ ┌───▼─────┐
         │ MySQL  │ │ Redis  │ │Elastic  │
         │ (Main) │ │(Cache) │ │(Search) │
         └────────┘ └────────┘ └─────────┘
```

## Services

### 1. Frontend (Next.js)
- **Port**: 3000
- **Framework**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS v4, Glassmorphism
- **State**: Zustand
- **Features**: PWA, SEO, responsive design, dark/light mode

### 2. FastAPI Backend (Primary API)
- **Port**: 8000
- **Framework**: FastAPI with SQLAlchemy 2.0
- **Database**: MySQL via aiomysql
- **Features**: REST API, JWT auth, rate limiting, Swagger docs

### 3. Flask AI Services
- **Port**: 6000
- **Services**: Recommendations, chatbot, fraud detection, review analysis
- **AI Models**: Sentence transformers, OpenAI integration

### 4. Node.js Express (Legacy API)
- **Port**: 5000
- **ORM**: Prisma with PostgreSQL
- **Features**: Socket.IO, existing API endpoints

### 5. Realtime Service (Node.js)
- **Port**: 4000
- **Framework**: Socket.IO, Express
- **Features**: WebSocket connections, live tracking, notifications

## Database
- **MySQL**: Primary transactional database
- **PostgreSQL**: Legacy database (Prisma)
- **Redis**: Caching, rate limiting, pub/sub
- **Elasticsearch**: Full-text search, product indexing

## Deployment
- **Container**: Docker
- **Orchestration**: Kubernetes
- **Reverse Proxy**: Nginx
- **CI/CD**: GitHub Actions
