# Helper script to add Firebase Admin SDK credentials to .env.local
# Run this script: .\add-admin-credentials.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Firebase Admin SDK Credentials Setup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Read the service account JSON file
$jsonPath = "C:\Users\ghost\Downloads\nusawebsite-54dd0-firebase-adminsdk-fbsvc-ef7e8559b1.json"

if (Test-Path $jsonPath) {
    Write-Host "✓ Found service account JSON" -ForegroundColor Green
    
    # Parse JSON
    $json = Get-Content $jsonPath | ConvertFrom-Json
    
    # Extract values
    $projectId = $json.project_id
    $clientEmail = $json.client_email
    $privateKey = $json.private_key
    
    # Prepare the content to append
    $envContent = @"

# ============================================
# Firebase Admin SDK (Server-side only)
# ============================================
FIREBASE_ADMIN_PROJECT_ID=$projectId
FIREBASE_ADMIN_CLIENT_EMAIL=$clientEmail
FIREBASE_ADMIN_PRIVATE_KEY="$privateKey"
"@
    
    # Append to .env.local
    Add-Content -Path ".env.local" -Value $envContent
    
    Write-Host "✓ Added credentials to .env.local" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Now restart your dev server!" -ForegroundColor Yellow
    Write-Host "   Press Ctrl+C and run: npm run dev" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "⚠️  SECURITY: Delete the JSON file after this!" -ForegroundColor Red
    Write-Host "   Run: Remove-Item '$jsonPath'" -ForegroundColor Red
    
} else {
    Write-Host "✗ JSON file not found at: $jsonPath" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please update the path in this script or add manually to .env.local" -ForegroundColor Yellow
}
