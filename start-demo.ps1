# 一键启动职场肉鸽 demo（PowerShell 版，Windows 原生）
# 用法：powershell -ExecutionPolicy Bypass -File .\start-demo.ps1
# 可选：设置环境变量 NO_BROWSER=1 可跳过自动打开浏览器

$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

$npmCmd = (Get-Command npm.cmd -ErrorAction SilentlyContinue).Source
if (-not $npmCmd -or -not (Test-Path $npmCmd)) {
  Write-Host "未找到 npm.cmd，请先安装 Node.js 18+" -ForegroundColor Red
  exit 1
}

if (-not (Test-Path (Join-Path $PSScriptRoot 'node_modules'))) {
  Write-Host "首次运行，正在安装依赖..." -ForegroundColor Cyan
  & $npmCmd install
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "[1/2] 启动后端 http://localhost:8787/health ..." -ForegroundColor Cyan
$server = Start-Process -FilePath $npmCmd -ArgumentList 'run','dev:server' -PassThru

Write-Host "[2/2] 启动前端 http://localhost:5173 ..." -ForegroundColor Cyan
$web = Start-Process -FilePath $npmCmd -ArgumentList 'run','dev:web' -PassThru

try {
  Start-Sleep -Seconds 4
  if (-not $env:NO_BROWSER) {
    Start-Process 'http://localhost:5173'
  }
  Write-Host "Demo 已启动：http://localhost:5173" -ForegroundColor Green
  Write-Host "按 Ctrl+C 停止所有服务。" -ForegroundColor Gray
  Wait-Process -Id $server.Id, $web.Id
}
finally {
  Write-Host "正在停止所有服务..." -ForegroundColor Yellow
  taskkill /PID $server.Id /T /F 2>$null
  taskkill /PID $web.Id /T /F 2>$null
}
