#!/bin/bash

echo "🚀 AI Career Assistant - Quick Setup Script"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Backend setup
echo "📦 Setting up Backend..."
cd backend

if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env and add your MongoDB URI and OpenAI API key"
fi

echo "📦 Installing backend dependencies..."
npm install

cd ..

# Frontend setup
echo ""
echo "📦 Setting up Frontend..."
cd frontend

if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
fi

echo "📦 Installing frontend dependencies..."
npm install

cd ..

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Edit backend/.env and add your MongoDB URI and OpenAI API key"
echo "2. Start MongoDB (if running locally): mongod"
echo "3. Seed database (optional): cd backend && node seed.js"
echo "4. Start backend: cd backend && npm run dev"
echo "5. Start frontend (new terminal): cd frontend && npm run dev"
echo ""
echo "🌐 Frontend will run on: http://localhost:3000"
echo "🌐 Backend will run on: http://localhost:5000"
echo ""
echo "Happy coding! 🎉"
