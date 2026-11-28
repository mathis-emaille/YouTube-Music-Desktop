@echo off
rem Copie les données de l'ancienne app "Clear Music" vers "YouTube Music" (session, cookies, réglages).
rem Fermez l'app (y compris dans la zone de notification) avant de lancer ce script.
tasklist | find /i "youtube-music.exe" >nul && (echo Fermez d'abord l'application. & exit /b 1)
tasklist | find /i "clear-music.exe" >nul && (echo Fermez d'abord l'application. & exit /b 1)
robocopy "%APPDATA%\com.matema.clearmusic" "%APPDATA%\com.matema.youtubemusic" /E /NFL /NDL /NJH /NJS
robocopy "%LOCALAPPDATA%\com.matema.clearmusic" "%LOCALAPPDATA%\com.matema.youtubemusic" /E /NFL /NDL /NJH /NJS
echo Migration terminee.
