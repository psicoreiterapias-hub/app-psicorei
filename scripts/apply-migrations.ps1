#Requires -Version 5.1
<#
.SYNOPSIS
  Concatena y muestra instrucciones para aplicar migraciones Psicorei en Supabase.

.PARAMETER OutputFile
  Si se especifica, genera un único archivo SQL concatenado.

.EXAMPLE
  .\scripts\apply-migrations.ps1 -OutputFile .\supabase\full_schema.sql
#>

param(
  [string]$OutputFile = ""
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$MigrationsDir = Join-Path $Root "supabase\migrations"

$Files = Get-ChildItem -Path $MigrationsDir -Filter "*.sql" |
  Where-Object { $_.Name -match '^\d{5}_' -and $_.Name -ne "00000_apply_all.sql" } |
  Sort-Object Name

if ($Files.Count -eq 0) {
  Write-Error "No se encontraron migraciones en $MigrationsDir"
}

Write-Host "Migraciones encontradas ($($Files.Count)):" -ForegroundColor Cyan
$Files | ForEach-Object { Write-Host "  - $($_.Name)" }

if ($OutputFile) {
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine("-- Psicorei full schema - generated $(Get-Date -Format 'yyyy-MM-dd HH:mm')")
  [void]$sb.AppendLine("")

  foreach ($file in $Files) {
    [void]$sb.AppendLine("-- =============================================================================")
    [void]$sb.AppendLine("-- FILE: $($file.Name)")
    [void]$sb.AppendLine("-- =============================================================================")
    [void]$sb.AppendLine("")
    [void]$sb.AppendLine((Get-Content -Path $file.FullName -Raw -Encoding UTF8))
    [void]$sb.AppendLine("")
  }

  $outPath = if ([System.IO.Path]::IsPathRooted($OutputFile)) { $OutputFile } else { Join-Path $Root $OutputFile }
  [System.IO.File]::WriteAllText($outPath, $sb.ToString(), [System.Text.UTF8Encoding]::new($false))
  Write-Host "`nArchivo generado: $outPath" -ForegroundColor Green
  Write-Host "Pega su contenido en Supabase SQL Editor y ejecuta." -ForegroundColor Yellow
} else {
  Write-Host "`nPara generar un solo archivo SQL:" -ForegroundColor Yellow
  Write-Host "  .\scripts\apply-migrations.ps1 -OutputFile supabase\full_schema.sql"
  Write-Host "`nO ejecuta cada archivo en orden en Supabase Dashboard > SQL Editor." -ForegroundColor Yellow
}
