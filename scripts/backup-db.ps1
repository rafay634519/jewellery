# ==============================================================================
# Al Aisha Jewellers — PostgreSQL Backup Script (Windows PowerShell)
# Usage: $env:DIRECT_URL="postgresql://..."; .\scripts\backup-db.ps1
# ==============================================================================
$ErrorActionPreference = "Stop"

if (-not $env:DIRECT_URL) {
  Write-Error "DIRECT_URL environment variable is required."
  exit 1
}

$BackupDir = ".\backups"
if (-not (Test-Path $BackupDir)) {
  New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

$Timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$OutFile = "$BackupDir\al_aisha_backup_$Timestamp.sql"

Write-Host "Creating PostgreSQL backup at $OutFile ..."
pg_dump $env:DIRECT_URL --no-owner --no-acl -f $OutFile
Write-Host "Backup completed successfully: $OutFile"
