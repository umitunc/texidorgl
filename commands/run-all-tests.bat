@echo off
setlocal enabledelayedexpansion

pushd "%~dp0.."

set "NO_PAUSE=0"
for %%a in (%*) do (
    if /i "%%~a"=="--no-pause" set "NO_PAUSE=1"
)

echo ============================================================================
echo   texidorgl - Test ve Derleme Kapisi
echo ============================================================================

echo [1/3] Birim ve entegrasyon testleri calistiriliyor: npm test ...
call npm test
if errorlevel 1 (
    echo [HATA] Vitest testleri basarisiz oldu!
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)

echo [2/3] Demo ve kutuphane derlemesi dogrulaniyor: npm run build ...
call npm run build
if errorlevel 1 (
    echo [HATA] Production derlemesi basarisiz oldu!
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)

echo [3/3] NPM paket icerigi dogrulaniyor: npm run pack:check ...
call npm run pack:check >nul
if errorlevel 1 (
    echo [HATA] npm pack --dry-run basarisiz oldu!
    popd
    if "%NO_PAUSE%"=="0" pause
    exit /b 1
)

echo [OK] Tum test ve derleme kapilari basariyla gecti!
popd
if "%NO_PAUSE%"=="0" pause
exit /b 0
