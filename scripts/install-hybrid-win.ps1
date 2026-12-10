param(
    [switch]$SkipPrismInstall,
    [switch]$NoStartup,
    [switch]$WatchThemes
)

$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir
$PrismPluginDir = Join-Path $HOME '.gemini\config\plugins\obsidian-prism'

Write-Host "============================================================"
Write-Host "  Antigravity Prism Hybrid Theme - Windows Setup"
Write-Host "============================================================"

# Step A: Ensure upstream Obsidian Prism is installed
if (-not (Test-Path $PrismPluginDir)) {
    if ($SkipPrismInstall) {
        Write-Error "Obsidian Prism directory not found at $PrismPluginDir and -SkipPrismInstall was specified."
        exit 1
    }

    $GitCmd = Get-Command git -ErrorAction SilentlyContinue
    $NodeCmd = Get-Command node -ErrorAction SilentlyContinue
    $NpmCmd = Get-Command npm -ErrorAction SilentlyContinue

    if (-not $GitCmd -or -not $NodeCmd -or -not $NpmCmd) {
        Write-Host ""
        Write-Warning "Git or Node.js (>= 22) was not found in PATH."
        Write-Host "Please install Obsidian Prism first from: https://github.com/RMvdesi/obsidian-prism/releases"
        Write-Host "Then re-run this script with: .\scripts\install-hybrid-win.ps1 -SkipPrismInstall"
        exit 1
    }

    $NodeVerRaw = (& $NodeCmd.Source -v).Trim()
    $NodeMajor = 0
    if ($NodeVerRaw -match '^v(\d+)') {
        $NodeMajor = [int]$Matches[1]
    }
    if ($NodeMajor -lt 22) {
        Write-Host ""
        Write-Warning "Node.js $NodeVerRaw detected, but Obsidian Prism source installer requires Node.js >= 22."
        Write-Host "Install Obsidian Prism via its official .exe release, then re-run with -SkipPrismInstall."
        exit 1
    }

    $TempPrismDir = Join-Path $env:TEMP 'obsidian-prism-hybrid-setup'
    if (Test-Path $TempPrismDir) {
        Remove-Item -Path $TempPrismDir -Recurse -Force
    }

    Write-Host "[1/4] Cloning upstream Obsidian Prism (RMvdesi/obsidian-prism)..."
    & $GitCmd.Source clone --depth 1 https://github.com/RMvdesi/obsidian-prism.git $TempPrismDir
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to clone obsidian-prism."
        exit $LASTEXITCODE
    }

    Write-Host "[1/4] Installing Obsidian Prism plugin..."
    Push-Location $TempPrismDir
    try {
        & $NpmCmd.Source run install:plugin
        if ($LASTEXITCODE -ne 0) {
            Write-Error "npm run install:plugin failed with exit code $LASTEXITCODE."
            exit $LASTEXITCODE
        }
    } finally {
        Pop-Location
        if (Test-Path $TempPrismDir) {
            Remove-Item -Path $TempPrismDir -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
} else {
    Write-Host "[1/4] Obsidian Prism already installed at $PrismPluginDir"
}

# Step B: Apply Hybrid compatibility preset
Write-Host "[2/4] Applying Obsidian Prism hybrid compatibility preset..."
$ApplyConfigScript = Join-Path $ScriptDir 'apply-prism-hybrid-config.ps1'
& $ApplyConfigScript
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to apply hybrid preset."
    exit $LASTEXITCODE
}

# Step C: Install & start Rust Custom Theme daemon
Write-Host "[3/4] Installing Antigravity Custom Theme (Rust Edition)..."
$InstallWinScript = Join-Path $ScriptDir 'install-win.ps1'
$InstallParams = @{}
if ($NoStartup) { $InstallParams['NoStartup'] = $true }
if ($WatchThemes) { $InstallParams['WatchThemes'] = $true }
& $InstallWinScript @InstallParams
if ($LASTEXITCODE -ne 0) {
    Write-Error "install-win.ps1 failed with exit code $LASTEXITCODE."
    exit $LASTEXITCODE
}

# Step D: Verify live CDP (non-fatal if Antigravity is not currently running)
Write-Host "[4/4] Verifying live CDP status..."
$CliExe = Join-Path $RepoRoot 'target\release\agy-theme.exe'
if (Test-Path $CliExe) {
    & $CliExe --root $RepoRoot verify
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "Live CDP verify did not pass (Antigravity may not be running with --remote-debugging-port=0 yet). Open/restart Antigravity and run: .\target\release\agy-theme.exe verify"
    }
}

Write-Host ""
Write-Host "============================================================"
Write-Host "  Hybrid Theme Setup Complete!"
Write-Host "  - Alt + Shift + T : Open Custom Theme Studio (Wallpapers, Opacity, HUD, Audio)"
Write-Host "  - Alt + Shift + P : Open Obsidian Prism Dock (Pets, Context Vial, 3D Picker)"
Write-Host "============================================================"
