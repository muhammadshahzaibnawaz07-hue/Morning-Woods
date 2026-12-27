@echo off
rem Start the Morning Woods Furniture website on this computer.
cd /d "%~dp0"
if not exist ".next\BUILD_ID" (
  echo Building the site for the first time...
  call npm run build
  if errorlevel 1 (
    echo Build failed.
    pause
    exit /b 1
  )
)
start "" http://127.0.0.1:3000
call npm run start -- -H 127.0.0.1 -p 3000
