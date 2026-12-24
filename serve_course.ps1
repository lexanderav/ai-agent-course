param(
    [int]$Port = 8765,
    [switch]$OpenBrowser
)

$courseDir = Join-Path $PSScriptRoot "course"
$url = "http://localhost:$Port/stage-0/01-python-modern.html"

Write-Host "Локальный сервер курса: http://localhost:$Port/" -ForegroundColor Cyan
Write-Host "Модуль 0.1:            $url" -ForegroundColor Green
Write-Host "Для остановки нажмите Ctrl+C`n" -ForegroundColor DarkGray

if ($OpenBrowser) {
    Start-Process $url
}

python -m http.server $Port --directory $courseDir
