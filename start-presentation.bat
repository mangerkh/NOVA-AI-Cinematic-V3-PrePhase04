@echo off
title NOVA AI Cinematic Presentation Server
echo Starting local presentation server at http://127.0.0.1:8090 ...
start "" "http://127.0.0.1:8090/index.html"
python -m http.server 8090 --bind 127.0.0.1
pause
