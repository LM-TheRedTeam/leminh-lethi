@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
  py -3 -c "import PIL" >nul 2>&1
  if not errorlevel 1 (
    py -3 OptimizeAlbum.py
    if errorlevel 1 echo ERROR: Optimization failed.
    pause
    exit /b
  )
)
where python >nul 2>&1
if not errorlevel 1 (
  python -c "import PIL" >nul 2>&1
  if not errorlevel 1 (
    python OptimizeAlbum.py
    if errorlevel 1 echo ERROR: Optimization failed.
    pause
    exit /b
  )
)
echo Python Pillow unavailable; updating list only. For previews install Python then run: py -3 -m pip install Pillow
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0CapNhatAlbum.ps1"
if errorlevel 1 echo ERROR: Album list was not updated.
pause
