#!/bin/bash

echo "🔍 AI Career Assistant - Startup Checker"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo -n "Checking Node.js... "
if command -v node &> /dev/null; then
    VERSION=$(node --version)
    echo -e "${GREEN}✓${NC} Found: $VERSION"
else
    echo -e "${RED}✗${NC} Node.js not found!"
    echo "  Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check npm
echo -n "Checking npm... "
if command -v npm &> /dev/null; then
    VERSION=$(npm --version)
    echo -e "${GREEN}✓${NC} Found: v$VERSION"
else
    echo -e "${RED}✗${NC} npm not found!"
    exit 1
fi

# Check MongoDB
echo -n "Checking MongoDB... "
if command -v mongod &> /dev/null; then
    echo -e "${GREEN}✓${NC} Found (local installation)"
    
    # Check if MongoDB is running
    if pgrep -x mongod > /dev/null; then
        echo -e "  ${GREEN}✓${NC} MongoDB is running"
    else
        echo -e "  ${YELLOW}!${NC} MongoDB is not running"
        echo "  Start it with: sudo systemctl start mongod (Linux) or brew services start mongodb-community (Mac)"
    fi
else
    echo -e "${YELLOW}!${NC} MongoDB not found locally"
    echo "  You can use MongoDB Atlas (cloud) instead"
    echo "  Or install locally: https://www.mongodb.com/try/download/community"
fi

echo ""
echo "📦 Checking Dependencies..."

# Check backend dependencies
echo -n "Backend dependencies... "
if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Installed"
else
    echo -e "${YELLOW}!${NC} Not installed"
    echo "  Run: cd backend && npm install"
fi

# Check frontend dependencies
echo -n "Frontend dependencies... "
if [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Installed"
else
    echo -e "${YELLOW}!${NC} Not installed"
    echo "  Run: cd frontend && npm install"
fi

echo ""
echo "⚙️  Checking Configuration..."

# Check backend .env
echo -n "Backend .env file... "
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✓${NC} Found"
    
    # Check MongoDB URI
    if grep -q "mongodb://" backend/.env || grep -q "mongodb+srv://" backend/.env; then
        echo -e "  ${GREEN}✓${NC} MongoDB URI configured"
    else
        echo -e "  ${YELLOW}!${NC} MongoDB URI may not be configured"
    fi
    
    # Check JWT Secret
    if grep -q "JWT_SECRET=" backend/.env; then
        echo -e "  ${GREEN}✓${NC} JWT Secret configured"
    fi
    
    # Check OpenAI (optional)
    if grep -q "sk-" backend/.env; then
        echo -e "  ${GREEN}✓${NC} OpenAI API key configured"
    else
        echo -e "  ${YELLOW}ℹ${NC} OpenAI not configured (app works with fallback methods)"
    fi
else
    echo -e "${RED}✗${NC} Not found!"
    echo "  Copy from template: cp backend/.env.example backend/.env"
fi

# Check frontend .env.local
echo -n "Frontend .env.local... "
if [ -f "frontend/.env.local" ]; then
    echo -e "${GREEN}✓${NC} Found"
else
    echo -e "${YELLOW}!${NC} Not found"
    echo "  Create it: echo 'NEXT_PUBLIC_API_URL=http://localhost:5000/api' > frontend/.env.local"
fi

echo ""
echo "🚀 Startup Instructions:"
echo "========================"
echo ""
echo "1. Start MongoDB (if using local):"
echo "   Linux: sudo systemctl start mongod"
echo "   Mac: brew services start mongodb-community"
echo ""
echo "2. Start Backend (Terminal 1):"
echo "   cd backend"
echo "   npm run dev"
echo ""
echo "3. Start Frontend (Terminal 2):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "4. Open Browser:"
echo "   http://localhost:3000"
echo ""

# Check if ports are in use
echo "🔌 Port Status:"
if lsof -Pi :5000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "  ${YELLOW}!${NC} Port 5000 (backend) is already in use"
else
    echo -e "  ${GREEN}✓${NC} Port 5000 (backend) is available"
fi

if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "  ${YELLOW}!${NC} Port 3000 (frontend) is already in use"
else
    echo -e "  ${GREEN}✓${NC} Port 3000 (frontend) is available"
fi

echo ""
echo "📚 For help: see TROUBLESHOOTING.md"
echo ""
