# ============================================
# Nusa Ride - Production Setup Script
# ============================================
# This script helps configure environment variables for production deployment
# Run this on your LOCAL machine before deploying to production

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  NUSA RIDE - Production Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "⚠️  WARNING: You are setting up PRODUCTION mode!" -ForegroundColor Yellow
Write-Host "   - Real money will be processed" -ForegroundColor Yellow
Write-Host "   - Real PayPal accounts will be charged" -ForegroundColor Yellow
Write-Host "   - All transactions are LIVE" -ForegroundColor Yellow
Write-Host ""

$continue = Read-Host "Do you want to continue? (yes/no)"
if ($continue -ne "yes") {
    Write-Host "Setup cancelled." -ForegroundColor Red
    exit
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Step 1: PayPal Production Credentials" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Get your credentials from:" -ForegroundColor Green
Write-Host "https://developer.paypal.com/dashboard/applications/live" -ForegroundColor Blue
Write-Host ""
Write-Host "1. Log into PayPal Developer Dashboard" -ForegroundColor Gray
Write-Host "2. Switch to 'Live' tab (top right)" -ForegroundColor Gray
Write-Host "3. Go to 'Apps & Credentials'" -ForegroundColor Gray
Write-Host "4. Select your app" -ForegroundColor Gray
Write-Host "5. Copy Client ID and Secret" -ForegroundColor Gray
Write-Host ""

$clientId = Read-Host "Enter PayPal LIVE Client ID"
$clientSecret = Read-Host "Enter PayPal LIVE Secret"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Step 2: Production Domain" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$domain = Read-Host "Enter your production domain (e.g., https://nusaride.com)"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Step 3: Firebase Configuration" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Are you using a separate Firebase project for production?" -ForegroundColor Yellow
$useProductionFirebase = Read-Host "(yes/no)"

$firebaseApiKey = ""
$firebaseProjectId = ""
$firebaseAuthDomain = ""
$firebaseStorageBucket = ""
$firebaseMessagingSenderId = ""
$firebaseAppId = ""

if ($useProductionFirebase -eq "yes") {
    Write-Host ""
    Write-Host "Enter your PRODUCTION Firebase configuration:" -ForegroundColor Green
    $firebaseApiKey = Read-Host "Firebase API Key"
    $firebaseProjectId = Read-Host "Firebase Project ID"
    $firebaseAuthDomain = Read-Host "Firebase Auth Domain"
    $firebaseStorageBucket = Read-Host "Firebase Storage Bucket"
    $firebaseMessagingSenderId = Read-Host "Firebase Messaging Sender ID"
    $firebaseAppId = Read-Host "Firebase App ID"
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Updating .env.local..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Check if .env.local exists
if (Test-Path ".env.local") {
    # Backup existing .env.local
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    Copy-Item ".env.local" ".env.local.backup.$timestamp"
    Write-Host "✓ Backed up existing .env.local to .env.local.backup.$timestamp" -ForegroundColor Green
    
    # Read current .env.local
    $envContent = Get-Content ".env.local" -Raw
    
    # Update PayPal settings
    $envContent = $envContent -replace 'NEXT_PUBLIC_PAYPAL_MODE=sandbox', 'NEXT_PUBLIC_PAYPAL_MODE=live'
    $envContent = $envContent -replace 'PAYPAL_CLIENT_ID=.*', "PAYPAL_CLIENT_ID=$clientId"
    $envContent = $envContent -replace 'PAYPAL_CLIENT_SECRET=.*', "PAYPAL_CLIENT_SECRET=$clientSecret"
    
    # Update base URL if exists
    if ($envContent -match 'NEXT_PUBLIC_BASE_URL=') {
        $envContent = $envContent -replace 'NEXT_PUBLIC_BASE_URL=.*', "NEXT_PUBLIC_BASE_URL=$domain"
    } else {
        $envContent += "`nNEXT_PUBLIC_BASE_URL=$domain"
    }
    
    # Update Firebase if production project specified
    if ($useProductionFirebase -eq "yes") {
        $envContent = $envContent -replace 'NEXT_PUBLIC_FIREBASE_API_KEY=.*', "NEXT_PUBLIC_FIREBASE_API_KEY=$firebaseApiKey"
        $envContent = $envContent -replace 'NEXT_PUBLIC_FIREBASE_PROJECT_ID=.*', "NEXT_PUBLIC_FIREBASE_PROJECT_ID=$firebaseProjectId"
        $envContent = $envContent -replace 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=.*', "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$firebaseAuthDomain"
        $envContent = $envContent -replace 'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=.*', "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=$firebaseStorageBucket"
        $envContent = $envContent -replace 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=.*', "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=$firebaseMessagingSenderId"
        $envContent = $envContent -replace 'NEXT_PUBLIC_FIREBASE_APP_ID=.*', "NEXT_PUBLIC_FIREBASE_APP_ID=$firebaseAppId"
    }
    
    # Set NODE_ENV to production
    if ($envContent -match 'NODE_ENV=') {
        $envContent = $envContent -replace 'NODE_ENV=.*', 'NODE_ENV=production'
    } else {
        $envContent += "`nNODE_ENV=production"
    }
    
    # Save updated .env.local
    Set-Content ".env.local" $envContent
    
    Write-Host "✓ Updated .env.local with production settings" -ForegroundColor Green
} else {
    Write-Host "✗ .env.local not found!" -ForegroundColor Red
    exit
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Creating .env.production..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$envProduction = @"
# ============================================
# PRODUCTION ENVIRONMENT VARIABLES
# ============================================
# DO NOT COMMIT THIS FILE TO VERSION CONTROL

# PayPal - LIVE MODE
NEXT_PUBLIC_PAYPAL_MODE=live
NEXT_PUBLIC_BASE_URL=$domain

# Node Environment
NODE_ENV=production
"@

Set-Content ".env.production" $envProduction
Write-Host "✓ Created .env.production" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "✓ Production mode enabled" -ForegroundColor Green
Write-Host "✓ PayPal Live credentials configured" -ForegroundColor Green
Write-Host "✓ Production domain set: $domain" -ForegroundColor Green
Write-Host ""

Write-Host "========================================" -ForegroundColor Yellow
Write-Host "⚠️  IMPORTANT NEXT STEPS:" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. VERIFY PayPal Business Account Setup:" -ForegroundColor White
Write-Host "   - Multi-currency enabled (EUR + USD)" -ForegroundColor Gray
Write-Host "   - Payouts feature activated" -ForegroundColor Gray
Write-Host "   - EUR balance funded or auto-conversion enabled" -ForegroundColor Gray
Write-Host ""
Write-Host "2. TEST locally first:" -ForegroundColor White
Write-Host "   npm run build" -ForegroundColor Cyan
Write-Host "   npm run start" -ForegroundColor Cyan
Write-Host "   - Make a SMALL real transaction (€10-20)" -ForegroundColor Gray
Write-Host "   - Verify payment processes correctly" -ForegroundColor Gray
Write-Host ""
Write-Host "3. REVIEW code changes:" -ForegroundColor White
Write-Host "   - Remove sandbox UI elements" -ForegroundColor Gray
Write-Host "   - Update terms & privacy policy" -ForegroundColor Gray
Write-Host "   - Add production monitoring" -ForegroundColor Gray
Write-Host ""
Write-Host "4. DEPLOY to hosting platform:" -ForegroundColor White
Write-Host "   - Set environment variables in hosting dashboard" -ForegroundColor Gray
Write-Host "   - Deploy production build" -ForegroundColor Gray
Write-Host "   - Verify HTTPS working" -ForegroundColor Gray
Write-Host ""
Write-Host "5. POST-DEPLOYMENT verification:" -ForegroundColor White
Write-Host "   - Test payment flow with small amount" -ForegroundColor Gray
Write-Host "   - Test provider payout" -ForegroundColor Gray
Write-Host "   - Monitor for 24-48 hours" -ForegroundColor Gray
Write-Host ""

Write-Host "========================================" -ForegroundColor Red
Write-Host "🔒 SECURITY REMINDERS:" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Red
Write-Host ""
Write-Host "✗ DO NOT commit .env.local to Git" -ForegroundColor Red
Write-Host "✗ DO NOT share credentials publicly" -ForegroundColor Red
Write-Host "✓ DO set environment variables in hosting dashboard" -ForegroundColor Green
Write-Host "✓ DO enable HTTPS/SSL certificate" -ForegroundColor Green
Write-Host "✓ DO monitor transactions daily" -ForegroundColor Green
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Review these files:" -ForegroundColor White
Write-Host "  - PRODUCTION_DEPLOYMENT_GUIDE.md" -ForegroundColor Cyan
Write-Host "  - PRODUCTION_REQUIREMENTS.md" -ForegroundColor Cyan
Write-Host "  - PAYPAL_CURRENCY_FIX.md" -ForegroundColor Cyan
Write-Host ""

Write-Host "Need help? Check the documentation or contact support." -ForegroundColor Gray
Write-Host ""
Write-Host "Good luck with your launch! 🚀" -ForegroundColor Green
Write-Host ""
