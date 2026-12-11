$ErrorActionPreference = 'Stop'
$binDir = "$env:USERPROFILE\.agents\bin"
$binPath = "$binDir\easterite.exe"
$url = "https://github.com/easterite/easterite/releases/latest/download/easterite-windows-x64.exe"

New-Item -ItemType Directory -Force -Path $binDir | Out-Null
Write-Host "Downloading Easterite..."
Invoke-WebRequest -Uri $url -OutFile $binPath -UseBasicParsing
& $binPath init --yes
Write-Host "Easterite installed."
