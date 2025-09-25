# Deployment Guide

## Local Development

### Prerequisites
- Node.js 16+ 
- PostgreSQL 12+
- API keys for AI services

### Setup Steps

1. **Clone repository**
```bash
git clone <repository-url>
cd ideacanvas

### Creating .env file
1. Create a `.env` file in the `api/` directory
2. Copy the template below and fill in your actual API keys
3. Never commit `.env` to version control (it's in .gitignore)

### .env Template
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/ideacanvas

# AI Service API Keys (get these from the respective platforms)
OPENAI_API_KEY=sk-your-openai-key-here
STABILITY_AI_KEY=sk-your-stability-key-here

# Server Configuration
PORT=3000
NODE_ENV=development