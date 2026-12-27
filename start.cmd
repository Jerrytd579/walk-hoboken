@echo off
rem Start from PowerShell or Command Prompt using the same dependencies as Ubuntu.
where wsl.exe >nul 2>&1
if errorlevel 1 (
  echo This launcher needs Ubuntu in WSL. See README.md for native Windows setup. 1>&2
  exit /b 1
)
wsl.exe --distribution Ubuntu --cd "%~dp0." --exec bash ./start.sh %*
exit /b %errorlevel%
