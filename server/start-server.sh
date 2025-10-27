#!/bin/bash

echo "🚀 Starting Lotion AI Backend Server"
echo "===================================="

# Check if MongoDB is running
if ! systemctl is-active --quiet mongod; then
    echo "⚠️  MongoDB is not running. Starting MongoDB..."
    sudo systemctl start mongod
    sleep 2
fi

# Check MongoDB status
if systemctl is-active --quiet mongod; then
    echo "✅ MongoDB is running"
else
    echo "❌ Failed to start MongoDB"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cat > .env << EOF
PORT=3001
MONGODB_URI=mongodb://localhost:27017/lotion-ai
JWT_SECRET=$(openssl rand -base64 32)
CLIENT_URL=http://localhost:5173
EOF
    echo "✅ .env file created"
fi

echo ""
echo "🔥 Starting server..."
echo ""

npm start