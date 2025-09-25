#!/bin/bash

# Scalable Web App Setup Script
# Frontend Developer Internship Assignment

echo "🚀 Setting up Scalable Web App - Frontend Developer Internship Assignment"
echo "=========================================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ and try again."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2)
REQUIRED_VERSION="18.0.0"

if [ "$(printf '%s\n%s' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Node.js version $NODE_VERSION is not supported. Please install Node.js 18+ and try again."
    exit 1
fi

echo "✅ Node.js version $NODE_VERSION detected"

# Check if MongoDB is running (optional)
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB detected"
else
    echo "⚠️  MongoDB not detected. Make sure MongoDB is installed and running, or update the connection string in backend/.env"
fi

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Create environment file if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating backend environment file..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please update backend/.env with your MongoDB connection string and other settings"
fi

# Create frontend environment file if it doesn't exist
if [ ! -f frontend/.env ]; then
    echo "📝 Creating frontend environment file..."
    cat > frontend/.env << EOL
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=TaskFlow
REACT_APP_VERSION=1.0.0
EOL
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your MongoDB connection string"
echo "2. Start MongoDB service"
echo "3. Run 'npm run dev' to start both frontend and backend"
echo ""
echo "Available commands:"
echo "  npm run dev          - Start both frontend and backend in development mode"
echo "  npm run server       - Start backend only"
echo "  npm run client       - Start frontend only"
echo "  npm run install-all  - Reinstall all dependencies"
echo ""
echo "🌐 Application URLs:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:5000/api"
echo "  API Health: http://localhost:5000/api/health"
echo ""
echo "📚 Documentation:"
echo "  API Docs: docs/API-Documentation.md"
echo "  Postman Collection: docs/postman-collection.json"
echo "  Scaling Notes: docs/SCALING-NOTES.md"
echo ""
echo "Happy coding! 🚀"
