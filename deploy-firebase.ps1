# Firebase Deployment Script for Next.js SSR
# This script builds and deploys the Next.js app to Firebase

Write-Host "=== Firebase Next.js SSR Deployment ===" -ForegroundColor Cyan

# Step 1: Build Next.js app
Write-Host "`n[1/6] Building Next.js application..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed!" -ForegroundColor Red
    exit 1
}

# Step 2: Copy .next to functions directory
Write-Host "`n[2/6] Copying .next build to functions directory..." -ForegroundColor Yellow
if (Test-Path "functions\.next") {
    Remove-Item -Recurse -Force "functions\.next"
}
Copy-Item -Recurse ".next" "functions\.next"

# Step 3: Copy public folder to functions directory
Write-Host "`n[3/6] Copying public folder to functions directory..." -ForegroundColor Yellow
if (Test-Path "functions\public") {
    Remove-Item -Recurse -Force "functions\public"
}
Copy-Item -Recurse "public" "functions\public"

# Step 4: Prepare hosting directory with static assets
Write-Host "`n[4/6] Preparing hosting directory with static assets..." -ForegroundColor Yellow
if (Test-Path "hosting") {
    Remove-Item -Recurse -Force "hosting"
}
New-Item -ItemType Directory -Path "hosting" -Force | Out-Null
# Copy public folder contents to hosting
Copy-Item -Recurse "public\*" "hosting\" -Force
# Copy _next/static to hosting/_next/static for direct serving
New-Item -ItemType Directory -Path "hosting\_next" -Force | Out-Null
Copy-Item -Recurse ".next\static" "hosting\_next\static" -Force

# Step 5: Install functions dependencies
Write-Host "`n[5/6] Installing functions dependencies..." -ForegroundColor Yellow
Push-Location functions
npm install
Pop-Location

# Step 6: Deploy to Firebase
Write-Host "`n[6/6] Deploying to Firebase..." -ForegroundColor Yellow
firebase deploy --only "functions,hosting"

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n=== Deployment Complete! ===" -ForegroundColor Green
} else {
    Write-Host "`n=== Deployment Failed ===" -ForegroundColor Red
}
