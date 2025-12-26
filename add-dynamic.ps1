$files = @(
    "app\(dash)\dashboard\provider\bookings\page.tsx",
    "app\(dash)\dashboard\user\page.tsx",
    "app\(dash)\dashboard\user\bookings\page.tsx",
    "app\(site)\contact\page.tsx",
    "app\(site)\faq\page.tsx",
    "app\auth\verify-email\page.tsx"
)

foreach ($file in $files) {
    $path = Join-Path $PSScriptRoot $file
    if (Test-Path $path) {
        $content = Get-Content $path -Raw
        if ($content -notmatch "export const dynamic") {
            $lines = Get-Content $path
            $newContent = @()
            $added = $false
            
            foreach ($line in $lines) {
                $newContent += $line
                if ($line -eq "'use client';" -and -not $added) {
                    $newContent += ""
                    $newContent += "export const dynamic = 'force-dynamic';"
                    $added = $true
                }
            }
            
            $newContent | Set-Content $path
            Write-Host "Added dynamic to: $file"
        }
    }
}
