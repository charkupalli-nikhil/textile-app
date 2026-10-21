@echo off
title Textile Manager Pro
cd /d "%~dp0"
echo ==========================================
echo Starting Textile Manager Pro Desktop App...
echo ==========================================
if exist "dist\win-unpacked\Textile Manager Pro.exe" (
    start "" "dist\win-unpacked\Textile Manager Pro.exe"
) else (
    npm run electron:dev
)
