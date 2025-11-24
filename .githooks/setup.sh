#!/bin/bash

# Setup script to configure git hooks and development environment
# Run this after cloning the repository

echo "🛠️  Setting up Calendar App development environment..."

# Make hooks executable
chmod +x .githooks/pre-commit
chmod +x .githooks/pre-push

# Configure git to use custom hooks directory
git config core.hooksPath .githooks
echo "✅ Git hooks configured"

# Install backend dependencies
if [ -d "backend" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    echo "✅ Backend dependencies installed"
fi

# Install frontend dependencies
if [ -d "frontend" ]; then
    echo "🎨 Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    echo "✅ Frontend dependencies installed"
fi

# Install test dependencies
if [ -d "tests/backend" ]; then
    echo "🧪 Installing test dependencies..."
    cd tests/backend
    npm install
    cd ../..
    echo "✅ Test dependencies installed"
fi

# Setup database
if [ -d "backend" ]; then
    echo "🗄️  Setting up database..."
    cd backend
    npx prisma generate
    npx prisma db push
    cd ..
    echo "✅ Database setup complete"
fi

# Create environment files if they don't exist
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend environment file..."
    cp backend/.env.example backend/.env 2>/dev/null || {
        cat > backend/.env << EOF
DATABASE_URL="file:./dev.db"
NODE_ENV="development"
PORT=5000
CLIENT_URL="http://localhost:3000"
EOF
    }
    echo "✅ Backend .env created"
fi

if [ ! -f "frontend/.env.local" ]; then
    echo "📝 Creating frontend environment file..."
    cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:5000
EOF
    echo "✅ Frontend .env.local created"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📚 Available commands:"
echo "  npm run dev          # Start backend server (in backend/)"
echo "  npm run dev          # Start frontend server (in frontend/)"
echo "  npm run test         # Run all tests (in tests/backend/)"
echo "  npm run test:watch   # Run tests in watch mode"
echo "  npm run test:coverage # Run tests with coverage"
echo "  npm run lint         # Run linting"
echo ""
echo "🔗 URLs:"
echo "  Backend API: http://localhost:5000"
echo "  Frontend:    http://localhost:3000"
echo "  API Health:  http://localhost:5000/api/health"
echo ""
echo "📖 Git hooks are now active:"
echo "  pre-commit:  Runs linting and unit tests"
echo "  pre-push:    Runs integration tests for main branch"