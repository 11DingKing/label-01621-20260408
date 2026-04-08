@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: ==========================================
:: Markdown Desktop Editor - 启动脚本
:: 支持 Windows
:: 自动检测并安装 Node.js 环境
:: ==========================================

:: 颜色代码 (Windows 10+)
set "RED=[91m"
set "GREEN=[92m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "CYAN=[96m"
set "NC=[0m"

:: Node.js 最低版本要求
set MIN_NODE_VERSION=18

:: 获取脚本所在目录
set "SCRIPT_DIR=%~dp0"
set "PROJECT_ROOT=%SCRIPT_DIR%.."
set "DESKTOP_DIR=%PROJECT_ROOT%\desktop"

:: 主入口
if "%1"=="" goto :full_start
if "%1"=="dev" goto :full_start
if "%1"=="start" goto :full_start
if "%1"=="install" goto :install_only
if "%1"=="build" goto :full_build
if "%1"=="build:web" goto :build_web
if "%1"=="test" goto :run_tests
if "%1"=="clean" goto :clean_project
if "%1"=="setup" goto :setup_only
if "%1"=="help" goto :show_help
if "%1"=="--help" goto :show_help
if "%1"=="-h" goto :show_help

echo %RED%[ERROR]%NC% 未知命令: %1
goto :show_help

:: ==========================================
:: 功能函数
:: ==========================================

:print_header
echo.
echo %CYAN%========================================%NC%
echo %CYAN%  %~1%NC%
echo %CYAN%========================================%NC%
echo.
goto :eof

:check_and_install_node
call :print_header "检查 Node.js 环境"

:: 检查 Node.js 是否已安装
where node >nul 2>nul
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
    echo %BLUE%[INFO]%NC% 检测到 Node.js: !NODE_VERSION!
    
    :: 提取主版本号
    for /f "tokens=1 delims=." %%a in ("!NODE_VERSION:~1!") do set MAJOR_VERSION=%%a
    
    if !MAJOR_VERSION! geq %MIN_NODE_VERSION% (
        echo %GREEN%[SUCCESS]%NC% Node.js 版本满足要求 ^(^>= v%MIN_NODE_VERSION%^)
        goto :eof
    ) else (
        echo %YELLOW%[WARNING]%NC% Node.js 版本过低，需要 v%MIN_NODE_VERSION% 或更高版本
    )
) else (
    echo %YELLOW%[WARNING]%NC% 未检测到 Node.js
)

:: 询问用户是否自动安装
echo.
set /p "response=%YELLOW%是否自动安装/更新 Node.js? [Y/n]: %NC%"
if /i "!response!"=="n" (
    echo %BLUE%[INFO]%NC% 跳过自动安装
    echo %BLUE%[INFO]%NC% 请手动安装 Node.js v%MIN_NODE_VERSION% 或更高版本
    echo %BLUE%[INFO]%NC% 下载地址: https://nodejs.org/
    exit /b 1
)

:: 选择安装方式
echo.
echo %CYAN%请选择安装方式:%NC%
echo   1^) 使用 winget 安装 (Windows 10/11 推荐)
echo   2^) 使用 Chocolatey 安装
echo   3^) 使用 Scoop 安装
echo   4^) 打开下载页面手动安装
echo.
set /p "choice=请输入选项 [1-4] (默认: 1): "
if "!choice!"=="" set choice=1

if "!choice!"=="1" (
    call :install_node_winget
) else if "!choice!"=="2" (
    call :install_node_choco
) else if "!choice!"=="3" (
    call :install_node_scoop
) else if "!choice!"=="4" (
    call :install_node_manual
) else (
    echo %RED%[ERROR]%NC% 无效选项
    exit /b 1
)

:: 验证安装 - 刷新环境变量
call :refresh_env

where node >nul 2>nul
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
    echo %GREEN%[SUCCESS]%NC% Node.js !NODE_VERSION! 安装成功！
) else (
    echo %YELLOW%[WARNING]%NC% 请重新打开命令行窗口以使环境变量生效
    echo %BLUE%[INFO]%NC% 然后重新运行此脚本
    pause
    exit /b 1
)
goto :eof

:install_node_winget
echo %BLUE%[INFO]%NC% 正在通过 winget 安装 Node.js...
where winget >nul 2>nul
if %errorlevel% neq 0 (
    echo %YELLOW%[WARNING]%NC% 未检测到 winget，尝试其他方式
    call :install_node_manual
    goto :eof
)
winget install OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
if %errorlevel% neq 0 (
    echo %YELLOW%[WARNING]%NC% winget 安装失败，尝试手动安装
    call :install_node_manual
)
goto :eof

:install_node_choco
echo %BLUE%[INFO]%NC% 正在通过 Chocolatey 安装 Node.js...
where choco >nul 2>nul
if %errorlevel% neq 0 (
    echo %BLUE%[INFO]%NC% 正在安装 Chocolatey...
    @"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -InputFormat None -ExecutionPolicy Bypass -Command "[System.Net.ServicePointManager]::SecurityProtocol = 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))" && SET "PATH=%PATH%;%ALLUSERSPROFILE%\chocolatey\bin"
)
choco install nodejs-lts -y
goto :eof

:install_node_scoop
echo %BLUE%[INFO]%NC% 正在通过 Scoop 安装 Node.js...
where scoop >nul 2>nul
if %errorlevel% neq 0 (
    echo %BLUE%[INFO]%NC% 正在安装 Scoop...
    powershell -Command "Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force; irm get.scoop.sh | iex"
    set "PATH=%PATH%;%USERPROFILE%\scoop\shims"
)
scoop install nodejs-lts
goto :eof

:install_node_manual
echo %BLUE%[INFO]%NC% 正在打开 Node.js 下载页面...
start https://nodejs.org/
echo.
echo %YELLOW%请下载并安装 Node.js LTS 版本%NC%
echo %YELLOW%安装完成后，请重新打开命令行窗口并运行此脚本%NC%
pause
exit /b 1

:refresh_env
:: 尝试刷新环境变量
echo %BLUE%[INFO]%NC% 正在刷新环境变量...
for /f "tokens=2*" %%a in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v Path 2^>nul') do set "SYSPATH=%%b"
for /f "tokens=2*" %%a in ('reg query "HKCU\Environment" /v Path 2^>nul') do set "USERPATH=%%b"
set "PATH=%SYSPATH%;%USERPATH%"
goto :eof

:check_npm
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo %RED%[ERROR]%NC% npm 未安装，请重新安装 Node.js
    exit /b 1
)
for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo %BLUE%[INFO]%NC% npm 版本: %NPM_VERSION%
goto :eof

:install_deps
call :print_header "安装项目依赖"
cd /d "%DESKTOP_DIR%"

if exist "node_modules" (
    echo %BLUE%[INFO]%NC% 检测到 node_modules，检查是否需要更新...
)

echo %BLUE%[INFO]%NC% 正在安装依赖...
call npm install
if %errorlevel% neq 0 (
    echo %RED%[ERROR]%NC% 依赖安装失败
    exit /b 1
)

echo %GREEN%[SUCCESS]%NC% 依赖安装完成！
goto :eof

:start_dev
call :print_header "启动开发模式"
cd /d "%DESKTOP_DIR%"

echo %BLUE%[INFO]%NC% 正在启动 Electron 开发服务器...
echo %BLUE%[INFO]%NC% 请等待应用窗口自动打开...
echo.

call npm run electron:dev
goto :eof

:build_project
call :print_header "构建项目"
cd /d "%DESKTOP_DIR%"

echo %BLUE%[INFO]%NC% 正在构建项目...
call npm run build
if %errorlevel% neq 0 (
    echo %RED%[ERROR]%NC% 构建失败
    exit /b 1
)

echo %GREEN%[SUCCESS]%NC% 构建完成！
echo %BLUE%[INFO]%NC% 输出目录: %DESKTOP_DIR%\release
goto :eof

:build_web_only
call :print_header "构建 Web 版本"
cd /d "%DESKTOP_DIR%"

echo %BLUE%[INFO]%NC% 正在构建 Web 版本...
call npm run build:web
if %errorlevel% neq 0 (
    echo %RED%[ERROR]%NC% 构建失败
    exit /b 1
)

echo %GREEN%[SUCCESS]%NC% Web 版本构建完成！
echo %BLUE%[INFO]%NC% 输出目录: %DESKTOP_DIR%\dist
goto :eof

:run_tests_only
call :print_header "运行测试"
cd /d "%DESKTOP_DIR%"

echo %BLUE%[INFO]%NC% 正在运行测试...
call npm run test
if %errorlevel% neq 0 (
    echo %YELLOW%[WARNING]%NC% 部分测试可能失败
)

echo %GREEN%[SUCCESS]%NC% 测试完成！
goto :eof

:clean_project
call :print_header "清理项目"
cd /d "%DESKTOP_DIR%"

echo %BLUE%[INFO]%NC% 正在清理构建产物...

if exist "dist" rd /s /q "dist"
if exist "dist-electron" rd /s /q "dist-electron"
if exist "release" rd /s /q "release"
if exist "node_modules\.cache" rd /s /q "node_modules\.cache"

echo %GREEN%[SUCCESS]%NC% 清理完成！
goto :eof

:: ==========================================
:: 流程入口
:: ==========================================

:full_start
call :print_header "Markdown Desktop Editor"
call :check_and_install_node
if %errorlevel% neq 0 exit /b 1
call :check_npm
if %errorlevel% neq 0 exit /b 1
call :install_deps
if %errorlevel% neq 0 exit /b 1
call :start_dev
goto :end

:install_only
call :print_header "Markdown Desktop Editor"
call :check_and_install_node
if %errorlevel% neq 0 exit /b 1
call :check_npm
if %errorlevel% neq 0 exit /b 1
call :install_deps
goto :end

:full_build
call :print_header "Markdown Desktop Editor"
call :check_and_install_node
if %errorlevel% neq 0 exit /b 1
call :check_npm
if %errorlevel% neq 0 exit /b 1
call :install_deps
if %errorlevel% neq 0 exit /b 1
call :build_project
goto :end

:build_web
call :print_header "Markdown Desktop Editor"
call :check_and_install_node
if %errorlevel% neq 0 exit /b 1
call :check_npm
if %errorlevel% neq 0 exit /b 1
call :install_deps
if %errorlevel% neq 0 exit /b 1
call :build_web_only
goto :end

:run_tests
call :print_header "Markdown Desktop Editor"
call :check_and_install_node
if %errorlevel% neq 0 exit /b 1
call :check_npm
if %errorlevel% neq 0 exit /b 1
call :install_deps
if %errorlevel% neq 0 exit /b 1
call :run_tests_only
goto :end

:setup_only
call :print_header "Markdown Desktop Editor"
call :check_and_install_node
if %errorlevel% neq 0 exit /b 1
call :check_npm
if %errorlevel% neq 0 exit /b 1
echo %GREEN%[SUCCESS]%NC% 环境检查/安装完成！
goto :end

:show_help
echo.
echo %CYAN%Markdown Desktop Editor - 启动脚本%NC%
echo.
echo 用法: start.bat [命令]
echo.
echo 命令:
echo   dev, start    安装依赖并启动开发模式 (默认)
echo   install       仅安装依赖
echo   build         安装依赖并构建桌面应用
echo   build:web     安装依赖并构建 Web 版本
echo   test          运行测试
echo   clean         清理构建产物
echo   setup         仅安装/检查 Node.js 环境
echo   help          显示此帮助信息
echo.
echo 示例:
echo   start.bat              # 一键启动开发模式
echo   start.bat dev          # 启动开发模式
echo   start.bat build        # 构建桌面应用
echo   start.bat setup        # 仅安装 Node.js
echo.
echo 环境要求:
echo   - Node.js ^>= v%MIN_NODE_VERSION% (脚本会自动检测并提供安装)
echo   - npm (随 Node.js 一起安装)
echo.
echo Node.js 安装方式 (Windows):
echo   - winget (Windows 10/11 内置)
echo   - Chocolatey (https://chocolatey.org/)
echo   - Scoop (https://scoop.sh/)
echo   - 手动下载 (https://nodejs.org/)
echo.
goto :end

:end
endlocal
