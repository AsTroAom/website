#!/bin/bash

echo "🚀 活动报名系统 - 本地测试准备"
echo "================================"
echo ""

# 检查Node.js
echo "📋 检查Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js未安装，请先安装Node.js (>=18.0.0)"
    echo "   下载地址: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js版本: $NODE_VERSION"
echo ""

# 检查npm
echo "📋 检查npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ npm未安装"
    exit 1
fi
echo "✅ npm版本: $(npm -v)"
echo ""

# 检查MongoDB
echo "📋 检查MongoDB..."
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB已安装"
    # 检查MongoDB是否运行
    if pgrep -x "mongod" > /dev/null; then
        echo "✅ MongoDB服务正在运行"
    else
        echo "⚠️  MongoDB服务未运行，请启动: brew services start mongodb-community"
    fi
elif command -v brew &> /dev/null && brew list mongodb-community &> /dev/null; then
    echo "✅ MongoDB已通过Homebrew安装"
    if brew services list | grep -q "mongodb-community.*started"; then
        echo "✅ MongoDB服务正在运行"
    else
        echo "⚠️  MongoDB服务未运行，请启动: brew services start mongodb-community"
    fi
else
    echo "⚠️  未检测到本地MongoDB，可以使用MongoDB Atlas（云端）"
fi
echo ""

# 检查项目目录
echo "📋 检查项目结构..."
echo "⚠️  注意：此脚本需要在platform-program项目目录中运行"
echo "   当前目录: $(pwd)"
echo ""
echo "📋 请确保以下目录存在："
echo "   - /Users/lichangxuan/Desktop/platform-program/server"
echo "   - /Users/lichangxuan/Desktop/platform-program/client"
echo ""

# 检查依赖
echo "📋 检查依赖..."
if [ ! -d "node_modules" ]; then
    echo "📦 安装根目录依赖..."
    npm install
fi

if [ ! -d "server/node_modules" ]; then
    echo "📦 安装服务器依赖..."
    cd server && npm install && cd ..
fi

if [ ! -d "client/node_modules" ]; then
    echo "📦 安装客户端依赖..."
    cd client && npm install && cd ..
fi
echo "✅ 依赖检查完成"
echo ""

# 检查.env文件
echo "📋 检查环境配置..."
if [ ! -f "server/.env" ]; then
    echo "📝 创建server/.env文件..."
    cat > server/.env << EOF
# MongoDB连接
MONGODB_URI=mongodb://localhost:27017/platform-program

# 服务器端口
PORT=5000

# 环境
NODE_ENV=development
EOF
    echo "✅ 已创建server/.env文件"
else
    echo "✅ server/.env文件已存在"
fi
echo ""

# 检查uploads目录
echo "📋 检查上传目录..."
if [ ! -d "server/uploads" ]; then
    echo "📁 创建server/uploads目录..."
    mkdir -p server/uploads
    chmod 755 server/uploads
    echo "✅ 已创建上传目录"
else
    echo "✅ 上传目录已存在"
fi
echo ""

echo "================================"
echo "✅ 环境检查完成！"
echo ""
echo "📋 下一步操作："
echo ""
echo "1️⃣  确保MongoDB已启动："
echo "   brew services start mongodb-community"
echo ""
echo "2️⃣  启动开发服务器："
echo "   npm run dev"
echo ""
echo "3️⃣  访问网站："
echo "   http://localhost:3000"
echo ""
echo "4️⃣  测试API："
echo "   http://localhost:5000/api/time"
echo ""
echo "💡 提示："
echo "   - 后端运行在: http://localhost:5000"
echo "   - 前端运行在: http://localhost:3000"
echo "   - 按 Ctrl+C 停止服务器"
echo ""
