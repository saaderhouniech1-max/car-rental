#!/bin/bash

# 🚀 NAS Laan AI Platform - Launch Script
# This script launches the complete platform

set -e

echo "🚀 Launching NAS Laan AI Platform..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found. Please run this script from the project root."
    exit 1
fi

print_status "Starting NAS Laan AI Platform..."

# Start backend services
print_status "Starting backend services..."
cd backend

# Start database and Redis with Docker
if command -v docker &> /dev/null; then
    print_status "Starting database and Redis..."
    docker-compose -f docker-compose.dev.yml up -d db redis
    
    # Wait for services to be ready
    print_status "Waiting for services to be ready..."
    sleep 10
    
    # Run migrations
    print_status "Running database migrations..."
    npm run migration:run
    
    # Seed database
    print_status "Seeding database..."
    npm run seed:dev
    
    print_success "Backend services started"
else
    print_warning "Docker not found. Please ensure PostgreSQL and Redis are running manually."
fi

cd ..

# Install frontend dependencies if needed
if [ ! -d "node_modules" ]; then
    print_status "Installing frontend dependencies..."
    npm install
fi

# Start frontend development server
print_status "Starting frontend development server..."
npm run dev &

# Wait for frontend to start
sleep 5

# Start backend development server
print_status "Starting backend development server..."
cd backend
npm run start:dev &

cd ..

# Wait for services to be ready
sleep 10

# Display access information
echo ""
echo "🎉 NAS Laan AI Platform is now running!"
echo "========================================"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:3001"
echo "📚 API Documentation: http://localhost:3001/docs"
echo "🗄️  Database: PostgreSQL on localhost:5432"
echo "⚡ Cache: Redis on localhost:6379"
echo ""
echo "🔑 Default Admin Credentials:"
echo "   Email: admin@naslaan.com"
echo "   Password: admin123"
echo ""
echo "👤 Default User Credentials:"
echo "   Email: user@naslaan.com"
echo "   Password: user123"
echo ""
echo "🤖 AI Features Available:"
echo "   - Voice Assistant: Click the microphone icon"
echo "   - AI Search: Use natural language queries"
echo "   - 3D Car Viewer: Click on car images"
echo "   - AR Preview: Use camera for AR experience"
echo "   - Smart Recommendations: AI-powered suggestions"
echo ""
echo "📱 Mobile Features:"
echo "   - Responsive design for all devices"
echo "   - PWA features for mobile app experience"
echo "   - Touch-optimized interactions"
echo ""
echo "🔒 Security Features:"
echo "   - JWT authentication"
echo "   - Role-based access control"
echo "   - Input validation and sanitization"
echo "   - XSS and CSRF protection"
echo ""
echo "📊 Monitoring:"
echo "   - Health checks: http://localhost:3001/health"
echo "   - Performance metrics available"
echo "   - Error tracking enabled"
echo ""
echo "🛠️ Development Tools:"
echo "   - TypeScript with strict mode"
echo "   - ESLint for code quality"
echo "   - Hot reload for development"
echo "   - Debug mode enabled"
echo ""
echo "🚀 Ready to explore the future of car rental!"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Keep the script running
wait
