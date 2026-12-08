@echo off
setlocal
chcp 65001 >nul
title Атестатус — остановка
set "PORT=5199"
set "FOUND="

rem --- Ищем процесс, слушающий порт, и завершаем его вместе с дочерними ---
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:"TCP.*:%PORT% .*LISTENING"') do (
  set "FOUND=1"
  echo Останавливаю процесс PID %%P...
  taskkill /PID %%P /F /T >nul 2>&1
)

rem --- Запасной вариант: закрыть окно сервера, если оно осталось ---
taskkill /FI "WINDOWTITLE eq Атестатус — сервер*" /T /F >nul 2>&1

if not defined FOUND (
  echo.
  echo Сервер на порту %PORT% не запущен — останавливать нечего.
) else (
  echo.
  echo Сервер остановлен, порт %PORT% свободен.
)
echo.
ping -n 3 127.0.0.1 >nul
exit /b 0
