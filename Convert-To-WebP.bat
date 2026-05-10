@echo off
setlocal
cd /d "%~dp0"

echo ========================================================
echo   Raymond Gray Image Converter
echo   Drag and drop images onto this script to convert
echo   them to high-performance .webp format instantly!
echo ========================================================
echo.

if "%~1"=="" (
    echo [ERROR] No image file provided!
    echo Please select one or more images in File Explorer,
    echo and drag-and-drop them directly onto this .bat file.
    echo.
    pause
    exit /b
)

:loop
if "%~1"=="" goto end
echo Converting: "%~nx1"
call npx -y sharp-cli@latest -i "%~1" -o "%~dpn1.webp"

if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Saved as: "%~n1.webp"
) else (
    echo [FAILED] Could not convert "%~nx1"
)
echo.

shift
goto loop

:end
echo ========================================================
echo   All conversions complete!
echo ========================================================
pause
