# Gallery CLI Activation Script for PowerShell

# Get script directory
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$InternalDir = Split-Path -Parent $ScriptDir
$VenvDir = Join-Path $InternalDir "venv"

# Check if virtual environment exists
if (-not (Test-Path $VenvDir)) {
    Write-Host "Virtual environment not found. Creating..." -ForegroundColor Yellow
    python -m venv $VenvDir
    
    # Activate and install dependencies
    & "$VenvDir\Scripts\Activate.ps1"
    pip install -r "$InternalDir\requirements.txt"
    Write-Host "Virtual environment created successfully!" -ForegroundColor Green
} else {
    & "$VenvDir\Scripts\Activate.ps1"
}

# Create gallery command function
function gallery {
    python "$ScriptDir\cli.py" $args
}

# Create deactivate function
function deactivate_gallery {
    deactivate
    Remove-Item Function:\gallery
    Remove-Item Function:\deactivate_gallery
    Write-Host "Gallery CLI deactivated" -ForegroundColor Green
}

Write-Host "Gallery CLI activated!" -ForegroundColor Green
gallery help --commands
Write-Host ""
Write-Host "Run deactivate_gallery to exit or gallery help for examples."
