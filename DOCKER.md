# Docker Setup Guide

This guide explains how to run the LoveBites frontend and backend using Docker.

## Prerequisites

- Docker Desktop installed
- Docker Compose v2.0+
- Backend repository available at `../lovebites-backend` (or adjust path in `docker-compose.yml`)

## Quick Start

1. **Create environment file:**
   ```bash
   cp .env.docker .env
   ```

2. **Edit `.env` with your credentials:**
   ```bash
   DESCOPE_PROJECT_ID=your_project_id
   DESCOPE_MANAGEMENT_KEY=your_management_key
   ```

3. **Start all services:**
   ```bash
   docker-compose up -d
   ```

4. **Access the application:**
   - Frontend: http://localhost
   - Backend API: http://localhost:8000
   - API Health: http://localhost:8000/health

## Individual Commands

**Build images:**
```bash
docker-compose build
```

**Start services:**
```bash
docker-compose up -d
```

**View logs:**
```bash
docker-compose logs -f          # All services
docker-compose logs -f frontend # Frontend only
docker-compose logs -f backend  # Backend only
```

**Stop services:**
```bash
docker-compose down
```

**Rebuild and restart:**
```bash
docker-compose down
docker-compose up -d --build
```

## Directory Structure

Ensure your directories are structured like this:
```
parent-directory/
├── lovebites-send/          # This frontend repo
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── ...
└── lovebites-backend/       # Backend FastAPI repo
    ├── Dockerfile
    └── ...
```

If your backend is in a different location, update the `context` path in `docker-compose.yml`:
```yaml
backend:
  build:
    context: /path/to/your/backend  # Change this
```

## Troubleshooting

**Port already in use:**
- Change ports in `docker-compose.yml` (e.g., `"8080:80"` for frontend)

**Backend not found:**
- Verify backend path in `docker-compose.yml`
- Ensure backend has a Dockerfile

**Environment variables not working:**
- Ensure `.env` file exists in the same directory as `docker-compose.yml`
- Check that variable names match in `.env` and `docker-compose.yml`

**Frontend can't reach backend:**
- Check that both services are on the same network (`lovebites-network`)
- Verify `VITE_API_URL` points to `http://localhost:8000`

## Production Deployment

For production, update `VITE_API_URL` to your actual backend domain:

```yaml
frontend:
  build:
    args:
      - VITE_API_URL=https://api.yourdomain.com
```

## Notes

- Frontend is served by nginx in production mode
- Environment variables are baked into the frontend build
- Backend must be rebuilt to change environment variables
- Frontend must be rebuilt to change API URL
