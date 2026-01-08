# Quiz App Docker Commands

# Variables
IMAGE_NAME = quiz-app
CONTAINER_NAME = quiz-app-container
PORT = 5000

# Help command
help:
	@echo "Available commands:"
	@echo "  make build          - Build Docker image"
	@echo "  make run            - Run container with Docker"
	@echo "  make stop           - Stop running container"
	@echo "  make clean          - Remove container and image"
	@echo "  make logs           - Show container logs"
	@echo "  make shell          - Access container shell"
	@echo ""
	@echo "Docker Compose commands:"
	@echo "  make up             - Start with docker-compose"
	@echo "  make up-dev         - Start development environment"
	@echo "  make up-prod        - Start production environment"
	@echo "  make down           - Stop docker-compose services"
	@echo "  make restart        - Restart docker-compose services"
	@echo "  make compose-logs   - Show docker-compose logs"

# Docker commands
build:
	docker build -t $(IMAGE_NAME) .

run:
	docker run -d --name $(CONTAINER_NAME) -p $(PORT):$(PORT) $(IMAGE_NAME)

stop:
	docker stop $(CONTAINER_NAME) || true
	docker rm $(CONTAINER_NAME) || true

clean: stop
	docker rmi $(IMAGE_NAME) || true

logs:
	docker logs -f $(CONTAINER_NAME)

shell:
	docker exec -it $(CONTAINER_NAME) /bin/sh

# Docker Compose commands
up:
	docker-compose up -d

up-dev:
	docker-compose -f docker-compose.dev.yml up -d

up-prod:
	docker-compose -f docker-compose.prod.yml up -d

down:
	docker-compose down
	docker-compose -f docker-compose.dev.yml down || true
	docker-compose -f docker-compose.prod.yml down || true

restart:
	docker-compose restart

compose-logs:
	docker-compose logs -f

# Test commands
test-local:
	npm test

test-docker:
	docker exec -it $(CONTAINER_NAME) npm test

# Development commands
dev:
	npm run dev

install:
	npm install

# Combined commands
quick-start: build run
	@echo "Quiz app is running at http://localhost:$(PORT)"

quick-compose: up
	@echo "Quiz app is running at http://localhost:$(PORT)"

.PHONY: help build run stop clean logs shell up up-dev up-prod down restart compose-logs test-local test-docker dev install quick-start quick-compose