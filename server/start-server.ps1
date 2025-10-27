# PowerShell script to start Lotion AI Backend Server

Write-Host "🚀 Starting Lotion AI Backend Server" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  .env file not found. Please create one manually." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Example .env file:" -ForegroundColor Yellow
    Write-Host "PORT=3001" -ForegroundColor Gray
    Write-Host "MONGODB_URI=mongodb://localhost:27017/lotion-ai" -ForegroundColor Gray
    Write-Host "JWT_SECRET=your-super-secret-jwt-key" -ForegroundColor Gray
    Write-Host "CLIENT_URL=http://localhost:5173" -ForegroundColor Gray
    Write-Host ""
    exit 1
}

Write-Host "🔥 Starting server..." -ForegroundColor Green
Write-Host ""

npm start