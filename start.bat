@echo off
setlocal
chcp 65001 >nul
title Атестатус — запуск
set "PORT=5199"
set "APP_DIR=%~dp0"
cd /d "%APP_DIR%"

rem --- Сервер уже запущен? ---
set "RUNNING="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:"TCP.*:%PORT% .*LISTENING"') do set "RUNNING=%%P"

if defined RUNNING (
  echo.
  echo Сервер уже запущен: http://localhost:%PORT%/  ^(PID %RUNNING%^)
  echo Открываю браузер...
  start "" "http://localhost:%PORT%/"
  ping -n 3 127.0.0.1 >nul
  exit /b 0
)

rem --- Проверка Node.js ---
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo [ОШИБКА] Node.js не найден. Установите его с https://nodejs.org/ и повторите запуск.
  echo.
  pause
  exit /b 1
)

rem --- Установка зависимостей при первом запуске ---
if not exist "node_modules" (
  echo.
  echo Первый запуск: устанавливаю зависимости...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo [ОШИБКА] Не удалось установить зависимости.
    echo.
    pause
    exit /b 1
  )
)

rem --- Запуск dev-сервера в отдельном окне ---
echo.
echo Запускаю сервер Атестатус на http://localhost:%PORT%/ ...
start "Атестатус — сервер" /D "%APP_DIR%" cmd /k "npm run dev -- --port %PORT% --strictPort"

rem --- Ожидание готовности сервера (до 60 секунд) ---
set /a tries=0
:wait
netstat -ano | findstr /R /C:"TCP.*:%PORT% .*LISTENING" >nul
if not errorlevel 1 goto ready
set /a tries+=1
if %tries% geq 60 (
  echo.
  echo [ОШИБКА] Сервер не запустился за 60 секунд.
  echo Посмотрите окно "Атестатус — сервер" — там должна быть причина.
  echo.
  pause
  exit /b 1
)
ping -n 2 127.0.0.1 >nul
goto wait

:ready
echo.
echo Сервер готов. Открываю браузер...
start "" "http://localhost:%PORT%/"
echo.
echo Для остановки работы сайта запустите stop.bat
ping -n 3 127.0.0.1 >nul
exit /b 0
