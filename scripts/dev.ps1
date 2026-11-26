# Starts backend (:8080) and frontend (:5173) in two new PowerShell windows.
$root = Split-Path -Parent $PSScriptRoot
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\backend'; .\mvnw.cmd spring-boot:run"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\frontend'; if (-not (Test-Path node_modules)) { npm install }; npm run dev"
Write-Host "Backend  -> http://localhost:8080/api/v1/landing"
Write-Host "Frontend -> http://localhost:5173  (?lang=en | ?lang=vi)"
