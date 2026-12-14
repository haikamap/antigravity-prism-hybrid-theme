param(
    [switch]$ForceRebuild
)

$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir
$CliExe = Join-Path $RepoRoot 'target\release\agy-theme.exe'
$DaemonExe = Join-Path $RepoRoot 'target\release\agy-theme-daemon.exe'

Write-Host "============================================================"
Write-Host "  Antigravity Prism Hybrid Theme - Updater"
Write-Host "============================================================"

$GitCmd = Get-Command git -ErrorAction SilentlyContinue
if (-not $GitCmd) {
    Write-Error "git was not found in PATH."
    exit 1
}

$Dirty = (& $GitCmd.Source -C $RepoRoot status --porcelain --untracked-files=no)
if ($Dirty) {
    Write-Warning "Local tracked modifications detected:"
    $Dirty | ForEach-Object { Write-Host "  $_" }
    Write-Error "Please commit or stash local changes before running update-win.ps1."
    exit 1
}

$OldFull = (& $GitCmd.Source -C $RepoRoot rev-parse HEAD).Trim()
$OldShort = (& $GitCmd.Source -C $RepoRoot rev-parse --short HEAD).Trim()
$OldVer = (& $GitCmd.Source -C $RepoRoot describe --tags --exact-match --match "v*" HEAD 2>$null | Out-String).Trim()
if (-not $OldVer) { $OldVer = $OldShort }

Write-Host "[1/4] Fetching origin/main..."
& $GitCmd.Source -C $RepoRoot fetch origin main --tags
if ($LASTEXITCODE -ne 0) {
    Write-Error "git fetch origin main --tags failed."
    exit $LASTEXITCODE
}

Write-Host "[2/4] Pulling latest changes..."
& $GitCmd.Source -C $RepoRoot pull --ff-only origin main
if ($LASTEXITCODE -ne 0) {
    Write-Error "git pull --ff-only origin main failed."
    exit $LASTEXITCODE
}

$NewFull = (& $GitCmd.Source -C $RepoRoot rev-parse HEAD).Trim()
$NewShort = (& $GitCmd.Source -C $RepoRoot rev-parse --short HEAD).Trim()
$NewVer = (& $GitCmd.Source -C $RepoRoot describe --tags --exact-match --match "v*" HEAD 2>$null | Out-String).Trim()
if (-not $NewVer) { $NewVer = $NewShort }

$RebuildReason = ''
$NeedsRustBuild = $ForceRebuild.IsPresent -or (-not (Test-Path $CliExe)) -or (-not (Test-Path $DaemonExe))
if ($ForceRebuild.IsPresent) {
    $RebuildReason = 'forced rebuild'
} elseif ((-not (Test-Path $CliExe)) -or (-not (Test-Path $DaemonExe))) {
    $RebuildReason = 'release binaries missing'
}
if (-not $NeedsRustBuild -and $OldFull -ne $NewFull) {
    $ChangedFiles = (& $GitCmd.Source -C $RepoRoot diff --name-only $OldFull $NewFull)
    foreach ($Line in $ChangedFiles) {
        $F = ([string]$Line).Trim()
        if ($F.StartsWith('src/') -or $F -eq 'Cargo.toml' -or $F -eq 'Cargo.lock') {
            $NeedsRustBuild = $true
            $RebuildReason = "Rust source updated ($OldVer -> $NewVer)"
            break
        }
    }
}
if (-not $NeedsRustBuild) {
    $CargoTomlPath = Join-Path $RepoRoot 'Cargo.toml'
    $CargoVer = ''
    if (Test-Path $CargoTomlPath) {
        foreach ($Line in (Get-Content -Path $CargoTomlPath)) {
            if ($Line -match '^\s*version\s*=\s*"([^"]+)"') {
                $CargoVer = $Matches[1].Trim()
                break
            }
        }
    }
    $CliVerOut = (& $CliExe --version 2>$null | Out-String).Trim()
    $CliVer = ($CliVerOut -replace '^agy-theme\s+', '').Trim()
    if ($CargoVer -and $CliVer -ne $CargoVer) {
        $NeedsRustBuild = $true
        $RebuildReason = "binary version ($CliVer) != Cargo.toml ($CargoVer)"
    }
}
if (-not $NeedsRustBuild) {
    $CliMtime = (Get-Item -Path $CliExe).LastWriteTimeUtc
    $DaemonMtime = (Get-Item -Path $DaemonExe).LastWriteTimeUtc
    $BinMtime = $CliMtime
    if ($DaemonMtime -lt $BinMtime) { $BinMtime = $DaemonMtime }
    $SourceFiles = @()
    foreach ($MetaName in @('Cargo.toml', 'Cargo.lock')) {
        $MetaPath = Join-Path $RepoRoot $MetaName
        if (Test-Path $MetaPath) {
            $SourceFiles += Get-Item -Path $MetaPath
        }
    }
    $SrcDir = Join-Path $RepoRoot 'src'
    if (Test-Path $SrcDir) {
        $SourceFiles += @(Get-ChildItem -Path $SrcDir -Filter '*.rs' -Recurse -File)
    }
    foreach ($SrcFile in $SourceFiles) {
        if ($SrcFile.LastWriteTimeUtc -gt $BinMtime) {
            $NeedsRustBuild = $true
            $RebuildReason = 'Rust source files are newer than compiled binaries'
            break
        }
    }
}

if ($NeedsRustBuild) {
    $CargoCmd = Get-Command cargo -ErrorAction SilentlyContinue
    if (-not $CargoCmd) {
        Write-Error "Rust source changed or binaries missing, but 'cargo' was not found in PATH."
        exit 1
    }
    if ($RebuildReason) {
        Write-Host "[3/4] Rebuilding release binaries ($RebuildReason)..."
    } else {
        Write-Host "[3/4] Rust source updated ($OldVer -> $NewVer). Rebuilding release binaries..."
    }
    if (Test-Path $CliExe) {
        & $CliExe --root $RepoRoot stop | Out-Null
    }
    Stop-ScheduledTask -TaskName 'AntigravityCustomTheme' -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1

    Push-Location $RepoRoot
    try {
        & $CargoCmd.Source build --release
        if ($LASTEXITCODE -ne 0) {
            Write-Error "cargo build --release failed."
            exit $LASTEXITCODE
        }
    } finally {
        Pop-Location
    }

    $InstallWin = Join-Path $ScriptDir 'install-win.ps1'
    & $InstallWin
    if ($LASTEXITCODE -ne 0) {
        Write-Error "install-win.ps1 failed."
        exit $LASTEXITCODE
    }
} else {
    Write-Host "[3/4] Rebuilding Lazy HTTP payload ($OldVer -> $NewVer)..."
    & $CliExe --root $RepoRoot build
    if ($LASTEXITCODE -ne 0) {
        Write-Error "agy-theme build failed."
        exit $LASTEXITCODE
    }
}

Write-Host "[4/4] Verifying live CDP..."
& $CliExe --root $RepoRoot verify
if ($LASTEXITCODE -ne 0) {
    Write-Warning "Live CDP verify did not pass (Antigravity may not be running with --remote-debugging-port=0)."
}

Write-Host ""
if ($OldFull -eq $NewFull -and -not $NeedsRustBuild) {
    Write-Host "Already up to date ($NewVer)."
} elseif ($OldFull -eq $NewFull) {
    Write-Host "Rebuilt Rust daemon and verified ($NewVer)."
} else {
    Write-Host "Updated successfully: $OldVer -> $NewVer"
}
