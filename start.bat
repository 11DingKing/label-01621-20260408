@echo off
:: 快捷启动脚本 - 跳转到 scripts 目录执行
cd /d "%~dp0"
call scripts\start.bat %*
