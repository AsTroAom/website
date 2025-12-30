# 活动报名系统

## 📁 文件结构

```
activity-registration-system/
├── server/
│   ├── models/              # 数据模型（新功能）
│   │   ├── Club.js
│   │   ├── ClubApplication.js
│   │   ├── ClubMember.js
│   │   ├── ActivityApplication.js
│   │   ├── ActivityRegistration.js
│   │   └── ActivityStage.js
│   └── routes/              # API路由（新功能）
│       ├── clubRoutes.js
│       ├── activityRoutes.js
│       └── adminRoutes.js
├── client/
│   └── src/                 # 前端组件（新功能）
│       ├── ClubManagement.js
│       ├── ActivityManagement.js
│       ├── ActivityDetail.js
│       └── ReviewStatus.js
├── demo.html                # HTML演示文件（可直接打开预览）
├── BUG_FIXES.md            # Bug修复清单
├── 活动报名系统说明.md      # 详细说明文档
└── README.md               # 本文件
```

## 🎯 这个文件夹的用途

### ✅ 包含什么
- **新功能的代码文件**：模型、路由、组件
- **文档和说明**：完整的功能文档
- **HTML演示**：可以直接打开查看效果
- **Bug修复记录**：所有修复的bug

### ❌ 不包含什么
- 完整的项目运行环境
- 原项目的依赖（node_modules）
- 已更新的主文件（App.js、index.js等）

## 🚀 如何使用

### 方式1：查看代码和文档（推荐）
直接在这个文件夹中：
- 📖 阅读文档了解功能
- 👀 打开 `demo.html` 查看演示
- 📝 查看代码文件

### 方式2：集成到项目
将代码文件复制到 `platform-program` 项目中使用。

### 方式3：创建独立运行环境
运行 `setup-standalone.sh` 创建独立运行环境（需要从platform-program复制一些文件）。

## 📍 为什么测试在platform-program？

**简单来说**：
- `activity-registration-system` = **代码包**（新功能的代码）
- `platform-program` = **运行环境**（完整的项目）

新功能已经集成到 `platform-program` 中，所以测试在那里运行。

**类比**：
- 就像你买了一本书（代码），但需要书架（运行环境）来放它
- `activity-registration-system` = 书的内容
- `platform-program` = 书架

## 🧪 测试步骤

测试需要在 `platform-program` 目录进行：

```bash
# 1. 进入项目目录
cd /Users/lichangxuan/Desktop/platform-program

# 2. 运行测试准备脚本
bash /Users/lichangxuan/Desktop/activity-registration-system/test-local.sh

# 3. 启动服务器
npm run dev
```

## 📚 文档导航

- `快速开始.md` - 快速导航
- `本地测试步骤.md` - 如何测试
- `为什么需要在platform-program运行.md` - 详细解释
- `创建独立运行环境.md` - 如果想独立运行

## 💡 推荐工作流程

1. **查看代码**：在这个文件夹（activity-registration-system）
2. **运行测试**：在platform-program文件夹
3. **开发调试**：在platform-program文件夹

这样既保持了代码的独立性，又能利用现有的运行环境。
