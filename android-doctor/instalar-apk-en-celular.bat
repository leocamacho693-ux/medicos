@echo off
title Instalar Medico al Dia - Doctor APK en Telefono Android
color 0b
echo =========================================================
echo    Instalador de APK para Medicos - Medico al Dia
echo =========================================================
echo.
echo Conecta tu telefono Android por cable USB y asegurate de tener
echo la "Depuracion por USB" activada en Opciones de Desarrollador.
echo.
pause

set ADB="C:\Users\leoca\AppData\Local\Android\Sdk\platform-tools\adb.exe"

if not exist %ADB% (
    echo Error: No se encontro adb.exe en Android SDK.
    pause
    exit /b 1
)

echo.
echo Buscando dispositivos conectados...
%ADB% devices
echo.

if exist "app\build\outputs\apk\debug\app-debug.apk" (
    echo Instalando app-debug.apk en el telefono...
    %ADB% install -r app\build\outputs\apk\debug\app-debug.apk
    echo.
    echo =========================================================
    echo    APK instalada exitosamente en tu telefono!
    echo =========================================================
) else if exist "..\MedicoAlDia_Doctor.apk" (
    echo Instalando MedicoAlDia_Doctor.apk en el telefono...
    %ADB% install -r ..\MedicoAlDia_Doctor.apk
    echo.
    echo =========================================================
    echo    APK instalada exitosamente en tu telefono!
    echo =========================================================
) else (
    echo No se encontro el archivo APK compilado.
)

echo.
pause
