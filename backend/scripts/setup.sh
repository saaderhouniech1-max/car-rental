#!/bin/bash

echo "🚀 Setting up Nas Laan AI Platform Backend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. Please install PostgreSQL 14 or higher."
    echo "   You can continue with the setup, but you'll need to install PostgreSQL later."
fi

# Check if Redis is installed
if ! command -v redis-server &> /dev/null; then
    echo "⚠️  Redis is not installed. Please install Redis 6 or higher."
    echo "   You can continue with the setup, but you'll need to install Redis later."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create environment file
if [ ! -f .env ]; then
    echo "🔧 Creating .env file..."
    cp env.example .env
    echo "✅ .env file created. Please update it with your configuration."
else
    echo "✅ .env file already exists."
fi

# Create logs directory
mkdir -p logs

# Create uploads directory
mkdir -p uploads

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Update .env file with your configuration"
echo "2. Start PostgreSQL and Redis services"
echo "3. Run database migrations: npm run migration:run"
echo "4. Start development server: npm run start:dev"
echo ""
echo "📚 Useful commands:"
echo "  npm run start:dev     - Start development server"
echo "  npm run build         - Build for production"
echo "  npm run test          - Run tests"
echo "  npm run migration:run - Run database migrations"
echo "  npm run docs          - View API documentation"
echo ""
echo "🌐 API will be available at: http://localhost:3001"
echo "📖 API Documentation: http://localhost:3001/docs"
echo "🏥 Health Check: http://localhost:3001/health"
