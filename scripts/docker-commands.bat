@echo off
REM Quiz App Docker Commands for Windows

if "%1"=="build" goto build
if "%1"=="run" goto run
if "%1"=="stop" goto stop
if "%1"=="logs" goto logs
if "%1"=="shell" goto shell
if "%1"=="clean" goto clean
if "%1"=="up" goto up
if "%1"=="down" goto down
if "%1"=="help" goto help

:help
echo Available commands:
echo   docker-commands.bat build    - Build Docker image
echo   docker-commands.bat run      - Run container
echo   docker-commands.bat stop     - Stop container
echo   docker-commands.bat logs     - Show logs
echo   docker-commands.bat shell    - Access container shell
echo   docker-commands.bat clean    - Remove container and image
echo   docker-commands.bat up       - Start with docker-compose
echo   docker-commands.bat down     - Stop docker-compose
goto end

:build
echo Building Docker image...
docker build -t quiz-app .
goto end

:run
echo Running container...
docker run -d --name quiz-app-container -p 5000:5000 quiz-app
echo Quiz app is running at http://localhost:5000
goto end

:stop
echo Stopping container...
docker stop quiz-app-container
docker rm quiz-app-container
goto end

:logs
echo Showing container logs...
docker logs -f quiz-app-container
goto end

:shell
echo Accessing container shell...
docker exec -it quiz-app-container /bin/sh
goto end

:clean
echo Cleaning up...
docker stop quiz-app-container 2>nul
docker rm quiz-app-container 2>nul
docker rmi quiz-app 2>nul
echo Cleanup complete
goto end

:up
echo Starting with docker-compose...
docker-compose up -d
echo Quiz app is running at http://localhost:5000
goto end

:down
echo Stopping docker-compose services...
docker-compose down
goto end

:end