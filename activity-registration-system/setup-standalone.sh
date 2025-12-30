#!/bin/bash

echo "🚀 创建独立运行环境"
echo "=================="
echo ""

SOURCE_DIR="/Users/lichangxuan/Desktop/platform-program"
TARGET_DIR="/Users/lichangxuan/Desktop/activity-registration-system"

if [ ! -d "$SOURCE_DIR" ]; then
    echo "❌ 源目录不存在: $SOURCE_DIR"
    exit 1
fi

cd "$TARGET_DIR" || exit 1

echo "📋 步骤1: 创建项目配置文件..."
cat > package.json << 'EOF'
{
  "name": "activity-registration-system",
  "version": "1.0.0",
  "description": "活动报名系统 - 独立运行环境",
  "main": "server/index.js",
  "scripts": {
    "start": "node server/index.js",
    "dev": "concurrently \"cd server && npm run dev\" \"cd client && npm start\"",
    "install-all": "npm install && cd client && npm install && cd ../server && npm install",
    "setup": "npm run install-all"
  },
  "dependencies": {
    "concurrently": "^8.2.2"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
EOF
echo "✅ package.json 已创建"
echo ""

echo "📋 步骤2: 复制服务器必要文件..."
if [ ! -f "$SOURCE_DIR/server/package.json" ]; then
    echo "⚠️  源服务器package.json不存在，跳过"
else
    cp "$SOURCE_DIR/server/package.json" server/ 2>/dev/null && echo "✅ 已复制 server/package.json"
fi

# 复制index.js（如果不存在）
if [ ! -f "server/index.js" ]; then
    echo "⚠️  server/index.js 不存在，需要手动创建或从platform-program复制"
fi

# 创建.env模板
if [ ! -f "server/.env" ]; then
    echo "📝 创建 server/.env 模板..."
    cat > server/.env << 'EOF'
# MongoDB连接
MONGODB_URI=mongodb://localhost:27017/platform-program

# 服务器端口
PORT=5000

# 环境
NODE_ENV=development
EOF
    echo "✅ server/.env 模板已创建"
fi
echo ""

echo "📋 步骤3: 复制客户端必要文件..."
if [ ! -f "$SOURCE_DIR/client/package.json" ]; then
    echo "⚠️  源客户端package.json不存在，跳过"
else
    cp "$SOURCE_DIR/client/package.json" client/ 2>/dev/null && echo "✅ 已复制 client/package.json"
fi

# 检查必要的客户端文件
if [ ! -f "client/src/App.js" ]; then
    echo "⚠️  client/src/App.js 不存在，需要手动创建或从platform-program复制"
fi

if [ ! -f "client/src/api.js" ]; then
    echo "⚠️  client/src/api.js 不存在，需要手动创建或从platform-program复制"
fi

if [ ! -f "client/src/index.js" ]; then
    echo "⚠️  client/src/index.js 不存在，需要手动创建或从platform-program复制"
fi

# 复制public目录（如果不存在）
if [ ! -d "client/public" ] && [ -d "$SOURCE_DIR/client/public" ]; then
    echo "📁 复制 client/public 目录..."
    cp -r "$SOURCE_DIR/client/public" client/ 2>/dev/null && echo "✅ 已复制 client/public"
fi
echo ""

echo "📋 步骤4: 创建必要的目录..."
mkdir -p server/uploads
mkdir -p client/public
echo "✅ 目录已创建"
echo ""

echo "=================="
echo "✅ 基础结构已创建！"
echo ""
echo "⚠️  重要：还需要手动完成以下步骤："
echo ""
echo "1. 复制 server/index.js（从platform-program）"
echo "2. 复制 client/src/App.js（从platform-program，已集成新功能）"
echo "3. 复制 client/src/api.js（从platform-program，已添加新API）"
echo "4. 复制 client/src/index.js（从platform-program）"
echo "5. 复制 client/public/*（从platform-program）"
echo ""
echo "然后运行："
echo "  npm run install-all"
echo "  npm run dev"
echo ""
