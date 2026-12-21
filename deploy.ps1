# Creates the PowerBIShowcase database and (re)loads every visual's sample tables with fresh random data.
# Usage:  .\deploy.ps1                       (defaults to NUC-PC\NUCPCSQL1, Windows authentication)
#         .\deploy.ps1 -Server "MYPC\SQLEXPRESS"
param(
    [string]$Server = 'NUC-PC\NUCPCSQL1',
    [string]$Database = 'PowerBIShowcase'
)
$ErrorActionPreference = 'Stop'
$sqlDir = Join-Path $PSScriptRoot 'sql'

Write-Host "Creating database $Database on $Server"
sqlcmd -S $Server -E -C -b -f 65001 -d master -i (Join-Path $sqlDir '00_CreateDatabase.sql')
if ($LASTEXITCODE -ne 0) { throw '00_CreateDatabase.sql failed' }

Get-ChildItem $sqlDir -Filter '*.sql' | Where-Object Name -ne '00_CreateDatabase.sql' | Sort-Object Name | ForEach-Object {
    Write-Host "  $($_.Name)"
    sqlcmd -S $Server -E -C -b -f 65001 -d $Database -i $_.FullName
    if ($LASTEXITCODE -ne 0) { throw "$($_.Name) failed" }
}
Write-Host 'Done. Refresh the Power BI report to pick up the new data.'
