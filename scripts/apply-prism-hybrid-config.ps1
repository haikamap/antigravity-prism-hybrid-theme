param(
    [string]$ConfigPath = (Join-Path $HOME '.gemini\config\plugins\obsidian-prism\config.json'),
    [string]$PresetPath
)

$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir

if (-not $PresetPath) {
    $PresetPath = Join-Path $RepoRoot 'presets\obsidian-prism.hybrid.json'
}

if (-not (Test-Path $PresetPath)) {
    Write-Error "Preset file not found: $PresetPath"
    exit 1
}

$ConfigDir = Split-Path -Parent $ConfigPath
if (-not (Test-Path $ConfigDir)) {
    Write-Error "Obsidian Prism plugin directory not found: $ConfigDir. Please install Obsidian Prism first."
    exit 1
}

$PresetObj = Get-Content -Path $PresetPath -Raw -Encoding UTF8 | ConvertFrom-Json

if (Test-Path $ConfigPath) {
    $BackupPath = "$ConfigPath.pre-hybrid.bak"
    if (-not (Test-Path $BackupPath)) {
        Copy-Item -Path $ConfigPath -Destination $BackupPath -Force
        Write-Host "[hybrid-config] Backed up existing config to $BackupPath"
    }

    $RawExisting = Get-Content -Path $ConfigPath -Raw -Encoding UTF8
    if ([string]::IsNullOrWhiteSpace($RawExisting)) {
        $TargetObj = New-Object PSObject
    } else {
        $TargetObj = $RawExisting | ConvertFrom-Json
    }

    foreach ($Prop in $PresetObj.PSObject.Properties) {
        $Name = $Prop.Name
        $Val = $Prop.Value

        if ($Name -eq 'features' -and $null -ne $Val) {
            if (-not ($TargetObj.PSObject.Properties.Name -contains 'features') -or $null -eq $TargetObj.features) {
                $TargetObj | Add-Member -MemberType NoteProperty -Name 'features' -Value (New-Object PSObject) -Force
            }
            foreach ($FeatProp in $Val.PSObject.Properties) {
                $TargetObj.features | Add-Member -MemberType NoteProperty -Name $FeatProp.Name -Value $FeatProp.Value -Force
            }
        } else {
            $TargetObj | Add-Member -MemberType NoteProperty -Name $Name -Value $Val -Force
        }
    }
} else {
    $TargetObj = $PresetObj
}

$JsonOut = $TargetObj | ConvertTo-Json -Depth 6
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($ConfigPath, $JsonOut + [Environment]::NewLine, $Utf8NoBom)

Write-Host "[hybrid-config] Applied hybrid compatibility preset to $ConfigPath"
