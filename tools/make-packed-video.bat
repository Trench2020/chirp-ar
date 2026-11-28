@echo off
rem ---------------------------------------------------------------------------
rem  Sergeant Chirp Dispatch - make an "alpha-packed" MP4 for the AR page.
rem
rem  HOW TO USE: drag one or more TRANSPARENT videos (.webm with alpha,
rem  ProRes 4444 .mov, etc.) onto this file's icon. For each one it creates
rem  "<name>-packed.mp4" in the same folder. Put that file in the site's
rem  media folder and point site.json at it.
rem
rem  Needs ffmpeg installed (it already is on this PC).
rem
rem  Settings (change below if needed):
rem    MAXW / MAXH  - largest size of Chirp's picture (720 tall is plenty on a phone)
rem    CRF          - quality: lower = better + bigger file (20-28; 24 is a good balance)
rem ---------------------------------------------------------------------------
setlocal
set MAXW=1024
set MAXH=720
set CRF=24

if "%~1"=="" (
  echo Drag a transparent video file onto this icon.
  pause
  exit /b
)

:loop
if "%~1"=="" goto done
set "IN=%~1"
set "OUT=%~dpn1-packed.mp4"
set "DEC="
if /I "%~x1"==".webm" set "DEC=-c:v libvpx-vp9"

echo.
echo Converting: %~nx1
ffmpeg -hide_banner -loglevel warning -stats -y %DEC% -i "%IN%" ^
  -filter_complex "[0:v]scale=%MAXW%:%MAXH%:force_original_aspect_ratio=decrease:flags=lanczos,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=rgba,split[a][b];[a]premultiply=inplace=1,format=rgb24[c];[b]alphaextract,format=rgb24[m];[c][m]hstack=inputs=2,format=yuv420p[v]" ^
  -map "[v]" -map 0:a? -map_metadata -1 -write_tmcd 0 ^
  -c:v libx264 -profile:v high -level 4.0 -preset slow -crf %CRF% -g 50 -movflags +faststart ^
  -c:a aac -b:a 96k -ac 1 -ar 44100 ^
  "%OUT%"
if errorlevel 1 (
  echo  ** Something went wrong with %~nx1. Is it really transparent? **
) else (
  echo  Done: %OUT%
)
shift
goto loop

:done
echo.
pause
