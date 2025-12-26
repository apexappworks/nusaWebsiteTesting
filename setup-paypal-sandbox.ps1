# ============================================
# PayPal Sandbox Setup Script
# ============================================
# This script helps you configure PayPal sandbox credentials
# for local development and testing.

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "PayPal Sandbox Configuration Setup" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.local exists
if (-not (Test-Path ".env.local")) {
    Write-Host "Creating .env.local from .env.local.example..." -ForegroundColor Yellow
    Copy-Item ".env.local.example" ".env.local"
    Write-Host "✓ .env.local created" -ForegroundColor Green
} else {
    Write-Host "✓ .env.local already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Step 1: Get PayPal Sandbox Credentials" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To get your PayPal sandbox credentials:" -ForegroundColor White
Write-Host "1. Go to: https://developer.paypal.com/dashboard/" -ForegroundColor White
Write-Host "2. Log in with your PayPal account" -ForegroundColor White
Write-Host "3. Click 'Apps & Credentials'" -ForegroundColor White
Write-Host "4. Make sure you're on the 'Sandbox' tab" -ForegroundColor White
Write-Host "5. Under 'REST API apps', click 'Create App' or use 'Default Application'" -ForegroundColor White
Write-Host "6. Copy your Client ID and Secret" -ForegroundColor White
Write-Host ""

# Prompt for credentials
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Step 2: Enter Your Credentials" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$clientId = Read-Host "Enter your PayPal Sandbox Client ID"
$clientSecret = Read-Host "Enter your PayPal Sandbox Client Secret"

if ([string]::IsNullOrWhiteSpace($clientId) -or [string]::IsNullOrWhiteSpace($clientSecret)) {
    Write-Host ""
    Write-Host "❌ Error: Both Client ID and Secret are required" -ForegroundColor Red
    Write-Host "Please run this script again and provide valid credentials." -ForegroundColor Yellow
    exit 1
}

# Update .env.local
Write-Host ""
Write-Host "Updating .env.local with PayPal credentials..." -ForegroundColor Yellow

$envContent = Get-Content ".env.local" -Raw

# Check if PayPal credentials already exist
if ($envContent -match "PAYPAL_CLIENT_ID=") {
    # Update existing credentials
    $envContent = $envContent -replace "PAYPAL_CLIENT_ID=.*", "PAYPAL_CLIENT_ID=$clientId"
    $envContent = $envContent -replace "PAYPAL_CLIENT_SECRET=.*", "PAYPAL_CLIENT_SECRET=$clientSecret"
} else {
    # Add credentials if not present
    $paypalConfig = @"

# PayPal Sandbox Credentials (Added by setup-paypal-sandbox.ps1)
PAYPAL_CLIENT_ID=$clientId
PAYPAL_CLIENT_SECRET=$clientSecret
"@
    $envContent = $envContent + $paypalConfig
}

# Ensure sandbox mode is set
if ($envContent -match "NEXT_PUBLIC_PAYPAL_MODE=") {
    $envContent = $envContent -replace "NEXT_PUBLIC_PAYPAL_MODE=.*", "NEXT_PUBLIC_PAYPAL_MODE=sandbox"
} else {
    $envContent = $envContent + "`nNEXT_PUBLIC_PAYPAL_MODE=sandbox"
}

Set-Content ".env.local" $envContent

Write-Host "✓ PayPal credentials added to .env.local" -ForegroundColor Green

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Step 3: Restart Your Development Server" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To apply the changes, restart your Next.js development server:" -ForegroundColor White
Write-Host ""
Write-Host "  1. Stop the current server (Ctrl+C)" -ForegroundColor Yellow
Write-Host "  2. Run: npm run dev" -ForegroundColor Yellow
Write-Host ""

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Step 4: Test PayPal Integration" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Sandbox Test Accounts:" -ForegroundColor White
Write-Host "  • Go to: https://developer.paypal.com/dashboard/accounts" -ForegroundColor White
Write-Host "  • Use the auto-generated buyer/seller accounts" -ForegroundColor White
Write-Host "  • Default test buyer credentials are usually:" -ForegroundColor White
Write-Host "    Email: sb-buyer-xxxxx@personal.example.com" -ForegroundColor Yellow
Write-Host "    Password: Available in the dashboard" -ForegroundColor Yellow
Write-Host ""
Write-Host "When testing checkout:" -ForegroundColor White
Write-Host "  1. Click 'Book Now' on any bike" -ForegroundColor White
Write-Host "  2. PayPal checkout popup should open" -ForegroundColor White
Write-Host "  3. Log in with a sandbox buyer account" -ForegroundColor White
Write-Host "  4. Complete the payment" -ForegroundColor White
Write-Host ""

Write-Host "============================================" -ForegroundColor Green
Write-Host "✓ PayPal Sandbox Setup Complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Important Notes:" -ForegroundColor Yellow
Write-Host "  • These are SANDBOX credentials - no real money is charged" -ForegroundColor Yellow
Write-Host "  • Never commit .env.local to version control" -ForegroundColor Yellow
Write-Host "  • For production, use Google Cloud Secret Manager" -ForegroundColor Yellow
Write-Host ""
