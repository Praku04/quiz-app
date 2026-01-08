#!/bin/bash

echo "🚀 Quiz App Quick Start for Linux/Mac"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js and npm are available${NC}"
echo ""

# Run quick setup
echo -e "${BLUE}📝 Running quick setup...${NC}"
npm run quick-setup
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Setup failed${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}🚀 Starting the application...${NC}"
echo ""
echo -e "${GREEN}📋 The app will be available at: http://localhost:5000${NC}"
echo -e "${GREEN}🔑 Default login: admin@quizapp.com / Admin123!${NC}"
echo ""
echo -e "${YELLOW}⚠️  Note: You may need to seed the database first${NC}"
echo -e "${YELLOW}   Open another terminal and run: npm run seed${NC}"
echo ""

# Start the application
npm start