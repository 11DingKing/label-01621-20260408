#!/bin/bash

# ==========================================
# Markdown Desktop Editor - 启动脚本
# 支持 macOS / Linux
# 自动检测并安装 Node.js 环境
# ==========================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Node.js 最低版本要求
MIN_NODE_VERSION=18

# 项目根目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
DESKTOP_DIR="$PROJECT_ROOT/desktop"

# 打印带颜色的消息
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo ""
    echo -e "${CYAN}========================================${NC}"
    echo -e "${CYAN}  $1${NC}"
    echo -e "${CYAN}========================================${NC}"
    echo ""
}

# 检测操作系统
detect_os() {
    case "$(uname -s)" in
        Darwin*)
            OS="macos"
            ;;
        Linux*)
            OS="linux"
            # 检测 Linux 发行版
            if [ -f /etc/os-release ]; then
                . /etc/os-release
                DISTRO=$ID
            elif [ -f /etc/redhat-release ]; then
                DISTRO="rhel"
            elif [ -f /etc/debian_version ]; then
                DISTRO="debian"
            else
                DISTRO="unknown"
            fi
            ;;
        CYGWIN*|MINGW*|MSYS*)
            OS="windows"
            ;;
        *)
            OS="unknown"
            ;;
    esac
    print_info "检测到操作系统: $OS"
}

# 检测包管理器
detect_package_manager() {
    if [ "$OS" = "macos" ]; then
        if command -v brew &> /dev/null; then
            PKG_MANAGER="brew"
        else
            PKG_MANAGER="none"
        fi
    elif [ "$OS" = "linux" ]; then
        if command -v apt-get &> /dev/null; then
            PKG_MANAGER="apt"
        elif command -v yum &> /dev/null; then
            PKG_MANAGER="yum"
        elif command -v dnf &> /dev/null; then
            PKG_MANAGER="dnf"
        elif command -v pacman &> /dev/null; then
            PKG_MANAGER="pacman"
        elif command -v apk &> /dev/null; then
            PKG_MANAGER="apk"
        else
            PKG_MANAGER="none"
        fi
    else
        PKG_MANAGER="none"
    fi
}

# 安装 Homebrew (macOS)
install_homebrew() {
    print_info "正在安装 Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    
    # 配置 PATH
    if [ -f /opt/homebrew/bin/brew ]; then
        eval "$(/opt/homebrew/bin/brew shellenv)"
    elif [ -f /usr/local/bin/brew ]; then
        eval "$(/usr/local/bin/brew shellenv)"
    fi
    
    print_success "Homebrew 安装完成！"
}

# 通过 nvm 安装 Node.js
install_node_via_nvm() {
    print_info "正在通过 nvm 安装 Node.js..."
    
    # 安装 nvm
    if ! command -v nvm &> /dev/null; then
        print_info "正在安装 nvm..."
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
        
        # 加载 nvm
        export NVM_DIR="$HOME/.nvm"
        [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    fi
    
    # 安装 Node.js LTS
    nvm install --lts
    nvm use --lts
    
    print_success "Node.js 安装完成！"
}

# 通过包管理器安装 Node.js
install_node_via_package_manager() {
    case "$PKG_MANAGER" in
        brew)
            print_info "正在通过 Homebrew 安装 Node.js..."
            brew install node
            ;;
        apt)
            print_info "正在通过 apt 安装 Node.js..."
            # 添加 NodeSource 仓库获取最新版本
            curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
            sudo apt-get install -y nodejs
            ;;
        yum|dnf)
            print_info "正在通过 $PKG_MANAGER 安装 Node.js..."
            curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
            sudo $PKG_MANAGER install -y nodejs
            ;;
        pacman)
            print_info "正在通过 pacman 安装 Node.js..."
            sudo pacman -S --noconfirm nodejs npm
            ;;
        apk)
            print_info "正在通过 apk 安装 Node.js..."
            sudo apk add --no-cache nodejs npm
            ;;
        *)
            return 1
            ;;
    esac
    
    print_success "Node.js 安装完成！"
    return 0
}

# 直接下载安装 Node.js
install_node_direct() {
    print_info "正在直接下载安装 Node.js..."
    
    local NODE_VERSION="v20.11.0"
    local ARCH=$(uname -m)
    
    # 映射架构名称
    case "$ARCH" in
        x86_64)
            ARCH="x64"
            ;;
        aarch64|arm64)
            ARCH="arm64"
            ;;
        armv7l)
            ARCH="armv7l"
            ;;
    esac
    
    local PLATFORM
    if [ "$OS" = "macos" ]; then
        PLATFORM="darwin"
    else
        PLATFORM="linux"
    fi
    
    local FILENAME="node-${NODE_VERSION}-${PLATFORM}-${ARCH}.tar.xz"
    local URL="https://nodejs.org/dist/${NODE_VERSION}/${FILENAME}"
    local INSTALL_DIR="/usr/local"
    
    print_info "下载地址: $URL"
    
    # 下载
    curl -fsSL "$URL" -o "/tmp/$FILENAME"
    
    # 解压安装
    print_info "正在安装到 $INSTALL_DIR..."
    sudo tar -xJf "/tmp/$FILENAME" -C "$INSTALL_DIR" --strip-components=1
    
    # 清理
    rm -f "/tmp/$FILENAME"
    
    print_success "Node.js 安装完成！"
}

# 获取 Node.js 主版本号
get_node_major_version() {
    local version=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
    echo "${version:-0}"
}

# 检查并安装 Node.js
check_and_install_node() {
    print_header "检查 Node.js 环境"
    
    detect_os
    detect_package_manager
    
    # 检查 Node.js 是否已安装
    if command -v node &> /dev/null; then
        local NODE_VERSION=$(node -v)
        local MAJOR_VERSION=$(get_node_major_version)
        
        print_info "检测到 Node.js: $NODE_VERSION"
        
        # 检查版本是否满足要求
        if [ "$MAJOR_VERSION" -ge "$MIN_NODE_VERSION" ]; then
            print_success "Node.js 版本满足要求 (>= v$MIN_NODE_VERSION)"
            return 0
        else
            print_warning "Node.js 版本过低，需要 v$MIN_NODE_VERSION 或更高版本"
        fi
    else
        print_warning "未检测到 Node.js"
    fi
    
    # 询问用户是否自动安装
    echo ""
    echo -e "${YELLOW}是否自动安装/更新 Node.js? [Y/n]${NC}"
    read -r response
    
    if [[ "$response" =~ ^[Nn]$ ]]; then
        print_info "跳过自动安装"
        print_info "请手动安装 Node.js v$MIN_NODE_VERSION 或更高版本"
        print_info "下载地址: https://nodejs.org/"
        exit 1
    fi
    
    # 选择安装方式
    echo ""
    echo -e "${CYAN}请选择安装方式:${NC}"
    echo "  1) 使用包管理器安装 (推荐)"
    echo "  2) 使用 nvm 安装 (推荐多版本管理)"
    echo "  3) 直接下载安装"
    echo ""
    echo -n "请输入选项 [1-3] (默认: 1): "
    read -r choice
    
    case "${choice:-1}" in
        1)
            if [ "$PKG_MANAGER" = "none" ]; then
                if [ "$OS" = "macos" ]; then
                    echo ""
                    echo -e "${YELLOW}未检测到 Homebrew，是否先安装 Homebrew? [Y/n]${NC}"
                    read -r brew_response
                    if [[ ! "$brew_response" =~ ^[Nn]$ ]]; then
                        install_homebrew
                        PKG_MANAGER="brew"
                        install_node_via_package_manager
                    else
                        install_node_direct
                    fi
                else
                    print_warning "未检测到包管理器，使用直接下载安装"
                    install_node_direct
                fi
            else
                install_node_via_package_manager
            fi
            ;;
        2)
            install_node_via_nvm
            ;;
        3)
            install_node_direct
            ;;
        *)
            print_error "无效选项"
            exit 1
            ;;
    esac
    
    # 验证安装
    if command -v node &> /dev/null; then
        print_success "Node.js $(node -v) 安装成功！"
    else
        print_error "Node.js 安装失败，请手动安装"
        print_info "下载地址: https://nodejs.org/"
        exit 1
    fi
}

# 检查 npm 是否安装
check_npm() {
    if ! command -v npm &> /dev/null; then
        print_error "npm 未安装，请重新安装 Node.js"
        exit 1
    fi
    
    NPM_VERSION=$(npm -v)
    print_info "npm 版本: $NPM_VERSION"
}

# 安装依赖
install_deps() {
    print_header "安装项目依赖"
    
    cd "$DESKTOP_DIR"
    
    if [ -d "node_modules" ]; then
        print_info "检测到 node_modules，检查是否需要更新..."
    fi
    
    print_info "正在安装依赖..."
    npm install
    
    print_success "依赖安装完成！"
}

# 开发模式启动
start_dev() {
    print_header "启动开发模式"
    
    cd "$DESKTOP_DIR"
    
    print_info "正在启动 Electron 开发服务器..."
    print_info "请等待应用窗口自动打开..."
    echo ""
    
    npm run electron:dev
}

# 构建项目
build_project() {
    print_header "构建项目"
    
    cd "$DESKTOP_DIR"
    
    print_info "正在构建项目..."
    npm run build
    
    print_success "构建完成！"
    print_info "输出目录: $DESKTOP_DIR/release"
}

# 仅构建 Web 版本
build_web() {
    print_header "构建 Web 版本"
    
    cd "$DESKTOP_DIR"
    
    print_info "正在构建 Web 版本..."
    npm run build:web
    
    print_success "Web 版本构建完成！"
    print_info "输出目录: $DESKTOP_DIR/dist"
}

# 运行测试
run_tests() {
    print_header "运行测试"
    
    cd "$DESKTOP_DIR"
    
    print_info "正在运行测试..."
    npm run test
    
    print_success "测试完成！"
}

# 清理项目
clean_project() {
    print_header "清理项目"
    
    cd "$DESKTOP_DIR"
    
    print_info "正在清理构建产物..."
    
    rm -rf dist dist-electron release node_modules/.cache
    
    print_success "清理完成！"
}

# 完整流程：安装 + 启动
full_start() {
    check_and_install_node
    check_npm
    install_deps
    start_dev
}

# 完整构建流程：安装 + 构建
full_build() {
    check_and_install_node
    check_npm
    install_deps
    build_project
}

# 显示帮助信息
show_help() {
    echo ""
    echo -e "${CYAN}Markdown Desktop Editor - 启动脚本${NC}"
    echo ""
    echo "用法: ./start.sh [命令]"
    echo ""
    echo "命令:"
    echo "  dev, start    安装依赖并启动开发模式 (默认)"
    echo "  install       仅安装依赖"
    echo "  build         安装依赖并构建桌面应用"
    echo "  build:web     安装依赖并构建 Web 版本"
    echo "  test          运行测试"
    echo "  clean         清理构建产物"
    echo "  setup         仅安装/检查 Node.js 环境"
    echo "  help          显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  ./start.sh              # 一键启动开发模式"
    echo "  ./start.sh dev          # 启动开发模式"
    echo "  ./start.sh build        # 构建桌面应用"
    echo "  ./start.sh setup        # 仅安装 Node.js"
    echo ""
    echo "环境要求:"
    echo "  - Node.js >= v$MIN_NODE_VERSION (脚本会自动检测并提供安装)"
    echo "  - npm (随 Node.js 一起安装)"
    echo ""
}

# 主函数
main() {
    print_header "Markdown Desktop Editor"
    
    case "${1:-dev}" in
        dev|start|"")
            full_start
            ;;
        install)
            check_and_install_node
            check_npm
            install_deps
            ;;
        build)
            full_build
            ;;
        build:web)
            check_and_install_node
            check_npm
            install_deps
            build_web
            ;;
        test)
            check_and_install_node
            check_npm
            install_deps
            run_tests
            ;;
        clean)
            clean_project
            ;;
        setup)
            check_and_install_node
            check_npm
            print_success "环境检查/安装完成！"
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            print_error "未知命令: $1"
            show_help
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"
