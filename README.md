# NovaCart - AI-Powered Multi-Vendor Marketplace

![NovaCart](https://img.shields.io/badge/NovaCart-v2.0.0-blueviolet)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)
![Python](https://img.shields.io/badge/Python-3.12-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)
![License](https://img.shields.io/badge/License-MIT-green)

> A production-ready, enterprise-grade AI-powered e-commerce marketplace built with modern technologies.

## ✨ Features

### 🛍️ User Experience
- AI-powered personalized homepage
- Smart search with autocomplete & voice/image search
- Product comparison, wishlist, save for later
- Instant checkout with multiple payment methods
- Real-time order tracking with live map
- Multi-language & multi-currency support
- Dark/Light mode with glassmorphism UI
- Progressive Web App (PWA)

### 🤖 AI Features
- AI Shopping Assistant (ChatGPT-like chatbot)
- Product recommendation engine
- Product review summarizer
- Fraud detection system
- Dynamic pricing engine
- Sales & inventory prediction
- Sentiment analysis
- Trending products prediction

### 🏪 Seller Dashboard
- Store management & KYC verification
- Product upload & bulk import
- Inventory & order management
- Revenue analytics & earnings reports
- Coupon & shipping management
- Customer chat & return approval

### 👑 Admin Dashboard
- Enterprise analytics & revenue reports
- User, seller & product management
- Category, brand & coupon management
- Fraud detection & AI analytics
- Audit logs & backup management
- System settings & notifications

### 🔒 Security
- JWT with refresh tokens
- Two-factor authentication
- Role-based access control (RBAC)
- Rate limiting & DDoS protection
- SQL injection & XSS protection
- Encrypted passwords & secure cookies
- Audit logging & activity monitoring

### 📦 Delivery System
- Live order tracking
- OTP delivery verification
- Multiple courier integration
- Return pickup & refund management

## 🏗️ Architecture

```
Frontend (Next.js) ─── API Gateway (Nginx) ─── Services ─── Databases
                                                    │
    Next.js          FastAPI (Main API)        MySQL (Primary)
    React 19         Flask (AI Services)       PostgreSQL (Legacy)
    Tailwind CSS     Node.js (Realtime)        Redis (Cache)
    Zustand          Socket.IO                 Elasticsearch (Search)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+, Python 3.12+, Docker

### Run with Docker
```bash
git clone https://github.com/your-org/novacart.git
cd novacart
docker compose up --build
```

### Manual Setup
See [AGENTS.md](AGENTS.md) for detailed development setup instructions.

## 📚 Documentation
- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## 🧪 Testing
```bash
# Backend tests
cd backend-fastapi && pytest

# Frontend tests
cd frontend && npm test

# API integration tests
cd backend && npm test
```

## 📊 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| State | Zustand |
| Animations | Framer Motion |
| Primary API | FastAPI (Python) |
| AI Services | Flask (Python) |
| Legacy API | Express.js (Node.js) |
| Realtime | Socket.IO (Node.js) |
| Database | MySQL, PostgreSQL |
| Cache | Redis |
| Search | Elasticsearch |
| Container | Docker, Kubernetes |
| CI/CD | GitHub Actions |
| Proxy | Nginx |

## 🤝 Contributing
Please read [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

## 📄 License
MIT License - see [LICENSE](LICENSE) for details.
