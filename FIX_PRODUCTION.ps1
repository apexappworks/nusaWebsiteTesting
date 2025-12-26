# ============================================
# FIX PRODUCTION DEPLOYMENT - AUTO SCRIPT
# ============================================
# This script fixes the production build and deploys correctly

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "FIXING PRODUCTION DEPLOYMENT" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Backup current .env.local
Write-Host "[1/6] Backing up .env.local..." -ForegroundColor Yellow
Copy-Item .env.local .env.local.backup -Force
Write-Host "✓ Backup created" -ForegroundColor Green
Write-Host ""

# Step 2: Update .env.local with production values
Write-Host "[2/6] Updating .env.local with production values..." -ForegroundColor Yellow
$envContent = Get-Content .env.local -Raw

# Replace PayPal mode
$envContent = $envContent -replace 'NEXT_PUBLIC_PAYPAL_MODE=sandbox', 'NEXT_PUBLIC_PAYPAL_MODE=live'

# Replace PayPal credentials (sandbox to live)
$envContent = $envContent -replace 'PAYPAL_CLIENT_ID=AZBRXD0si2K1BA85j3Ma4UOkMDHgtOkXgSKhpFU9jYmS85tFHaS4S56bmZ4QfnK9_v-f7uwPgSRmenGH', 'PAYPAL_CLIENT_ID=Afs03R-aP9tPCaCkNKdgVV4Es6gzv0J9bMxoG3i29eGOmS0HTOAXTuv9XWWgZqlMPskVpEzRyQ_G2wJu'
$envContent = $envContent -replace 'PAYPAL_CLIENT_SECRET=EGwW_SXnpigI-pqeWlUhlbbhxUXYrBgEolWnWPESWiYh0YhpFUKBQXk2KaOAZDja4hwllqLd_791jhlM', 'PAYPAL_CLIENT_SECRET=EDcS2ezY5tbk8AERmq5N7okjDLs1Ku6JPVBJVNvoApfgvSLpPKhl-3Mb8GLiMha3RDBaqkWuFzClvk1w'

# Update base URL if not already set
if ($envContent -notmatch 'NEXT_PUBLIC_BASE_URL=https://nusawebsite-54dd0') {
    if ($envContent -match 'NEXT_PUBLIC_BASE_URL=') {
        $envContent = $envContent -replace 'NEXT_PUBLIC_BASE_URL=.*', 'NEXT_PUBLIC_BASE_URL=https://nusawebsite-54dd0.firebaseapp.com'
    } else {
        $envContent += "`nNEXT_PUBLIC_BASE_URL=https://nusawebsite-54dd0.firebaseapp.com`n"
    }
}

Set-Content -Path .env.local -Value $envContent
Write-Host "✓ Production values applied" -ForegroundColor Green
Write-Host ""

# Step 3: Clean previous build
Write-Host "[3/6] Cleaning previous build..." -ForegroundColor Yellow
if (Test-Path .next) {
    Remove-Item -Recurse -Force .next
    Write-Host "✓ Old build removed" -ForegroundColor Green
} else {
    Write-Host "✓ No old build to remove" -ForegroundColor Green
}
Write-Host ""

# Step 4: Build with production configuration
Write-Host "[4/6] Building production version..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray
cmd /c "npm run build"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Build successful" -ForegroundColor Green
} else {
    Write-Host "✗ Build failed!" -ForegroundColor Red
    Write-Host "Please check the error above and fix it" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 5: Copy build to functions
Write-Host "[5/6] Copying build to functions folder..." -ForegroundColor Yellow
xcopy /E /I /Y .next functions\.next | Out-Null
xcopy /E /I /Y public functions\public | Out-Null
Write-Host "✓ Build copied to functions" -ForegroundColor Green
Write-Host ""

# Step 6: Deploy to Firebase
Write-Host "[6/6] Deploying to Firebase..." -ForegroundColor Yellow
Write-Host "This will take several minutes..." -ForegroundColor Gray
cmd /c "firebase deploy"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "✓ DEPLOYMENT SUCCESSFUL!" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your site is live at:" -ForegroundColor Cyan
    Write-Host "https://nusawebsite-54dd0.web.app" -ForegroundColor White
    Write-Host "https://nusawebsite-54dd0.firebaseapp.com" -ForegroundColor White
    Write-Host ""
    Write-Host "✓ PayPal Mode: LIVE (Production)" -ForegroundColor Green
    Write-Host "✓ All pages should now work" -ForegroundColor Green
    Write-Host ""
    Write-Host "Test your site now!" -ForegroundColor Cyan
} else {
    Write-Host "✗ Deployment failed!" -ForegroundColor Red
    Write-Host "Please check the error above" -ForegroundColor Red
    exit 1
}
