# Quiz App

A simple Node.js quiz application with a web interface that runs on port 5000.

## Features

- Interactive web-based quiz interface
- 10 diverse questions covering general knowledge, science, and technology
- Real-time scoring and detailed results
- Responsive design that works on all devices
- Docker support with health checks
- RESTful API endpoints
- Comprehensive test suite

## Running Locally

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation
```bash
npm install
```

### Start the application
```bash
npm start
```

The app will be available at `http://localhost:5000`

### Development mode (with auto-restart)
```bash
npm run dev
```

### Run tests
```bash
npm test
```

## Running with Docker

### Method 1: Using Docker directly

```bash
# Build the image
docker build -t quiz-app .

# Run the container
docker run -d --name quiz-app-container -p 5000:5000 quiz-app

# Check if it's running
docker ps

# View logs
docker logs -f quiz-app-container

# Stop and remove
docker stop quiz-app-container
docker rm quiz-app-container
```

### Method 2: Using Docker Compose (Recommended)

#### Basic Usage
```bash
# Start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

#### Development Environment
```bash
# Start development environment with volume mounting
docker-compose -f docker-compose.dev.yml up -d

# Stop development environment
docker-compose -f docker-compose.dev.yml down
```

#### Production Environment (with Nginx)
```bash
# Start production environment with nginx reverse proxy
docker-compose -f docker-compose.prod.yml up -d

# Access via nginx on port 80
# Direct app access still available on port 5000

# Stop production environment
docker-compose -f docker-compose.prod.yml down
```

### Using the Makefile (Linux/Mac/WSL)

```bash
# See all available commands
make help

# Quick start with Docker
make quick-start

# Quick start with Docker Compose
make quick-compose

# Development environment
make up-dev

# Production environment
make up-prod

# View logs
make compose-logs

# Clean up everything
make clean
```

### Using Windows Batch Scripts

```cmd
# See available commands
scripts\docker-commands.bat help

# Build and run with Docker
scripts\docker-commands.bat build
scripts\docker-commands.bat run

# Use Docker Compose
scripts\docker-commands.bat up

# Stop services
scripts\docker-commands.bat down
```

The app will be available at `http://localhost:5000`

## API Endpoints

- `GET /api/quiz` - Get quiz questions (without correct answers)
- `POST /api/quiz/submit` - Submit quiz answers and get results
- `GET /health` - Health check endpoint

### Example API Usage

#### Get Questions
```bash
curl http://localhost:5000/api/quiz
```

#### Submit Answers
```bash
curl -X POST http://localhost:5000/api/quiz/submit \
  -H "Content-Type: application/json" \
  -d '{"answers":[{"id":1,"answer":2},{"id":2,"answer":1}]}'
```

## Project Structure

```
quiz-app/
├── public/
│   ├── index.html           # Main HTML file
│   ├── style.css            # Styling
│   └── script.js            # Frontend JavaScript
├── scripts/
│   └── docker-commands.bat  # Windows Docker commands
├── logs/                    # Application logs (created by Docker)
├── server.js                # Express server
├── test.js                  # API test suite
├── healthcheck.js           # Health check for Docker
├── package.json             # Dependencies and scripts
├── docker-compose.yml       # Main Docker Compose config
├── docker-compose.dev.yml   # Development Docker Compose config
├── docker-compose.prod.yml  # Production Docker Compose config
├── Dockerfile               # Docker configuration
├── nginx.conf               # Nginx configuration for production
├── Makefile                 # Make commands for Docker operations
├── .dockerignore            # Docker ignore file
├── .gitignore               # Git ignore file
├── .env.example             # Environment variables example
└── README.md                # This file
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```bash
PORT=5000
NODE_ENV=development
```

## Docker Health Checks

The application includes health checks that monitor the `/api/quiz` endpoint every 30 seconds. You can check the health status with:

```bash
docker ps
```

Look for the health status in the STATUS column.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Submit a pull request

## License

MIT