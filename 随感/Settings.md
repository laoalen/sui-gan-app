# 随感项目本地配置与运行指南 (Settings)

欢迎使用“随感”项目！本文件用于指导你配置必须的 API 接入信息，并在本地成功部署和运行该项目。

## 一、 AI 接口与环境保护设置 (相当于 .env 配置文件)

本项目依赖大语言模型生成卡片和进行聊天互动。为了让项目正常工作，你需要提供 API Key 和（可选的） API URL。

👉 **配置方法**：
请在 `suigan-app` 目录中，创建一个名为 `.env.local` 或者 `.env` 的文件，然后将下面这段代码块复制进去，并把 `your_...` 替换掉。

```env
# ==========================================
# 随感 AI API 全局设置
# ==========================================

# 1. 【必填】大模型 API 密钥 (API Key)
# 请填入你的 OpenAI 格式 Key，必须以 sk- 开头。如果有多个 key，可以用英文逗号分隔以实现轮询。
OPENAI_API_KEY="sk-your_api_key_here"

# 2. 【可选】自定义大模型 API 接口地址 (API URL)
# 如果你使用反向代理、国内中转服务或类似 Fireworks、GLM 等第三方大模型兼容接口
# 可以在此处填写自定义环境的 URL（视你后端的具体兼容情况开启填写）
NEXT_PUBLIC_API_URL="http://localhost:3000"

# 3. 【可选】若需针对特定模型独立配置（如使用了国内的 GLM、Paratera 等专属服务，可在此按需扩展）
# GLM_API_KEY="your_glm_api_key"

# 4. 【可选】如果部署到服务器，指定外部 Python 爬虫脚本路径
# 默认情况下使用相对于项目的 ../scripts/douyin_phaser.py，线上部署可在此覆盖
# PYTHON_SPIDER_PATH="/absolute/path/to/douyin_phaser.py"
```

---

## 二、 本地搭建与运行全流程指南

在完成了上述的环境变量配置后，请按照以下简单的四个步骤在本地启动你的站点。
🚨 **前置要求**：请确保你的电脑上已安装包管理工具和运行环境 [Node.js (推荐 v18 及以上版本)](https://nodejs.org/)。

### 步骤 1：进入工作目录并安装依赖包
打开你的命令行（终端/PowerShell/CMD），切换到具体的前端工程目录中运行安装指：
```bash
# 根据你的实际存放路径进入项目，例如：
cd suigan-app

# 安装项目所需的全部依赖（你可以使用 npm、yarn、pnpm 等任意一种）
npm install
```

### 步骤 2：初始化本地数据库
本项目使用了 Prisma，你需要先初始化它的本地 SQLite 数据库并推入表结构（Schema）：
```bash
npx prisma generate
npx prisma db push
```

### 步骤 3：启动本地开发服务器
依赖和数据库都就绪后，键入以下命令即可将网站通过本地服务器跑起来：
```bash
npm run dev
```

### 步骤 4：在浏览器中打开预览
当终端中显示类似 `Ready in xxx ms` 的提示后，打开你常用的浏览器（Chrome/Edge 等），在地址栏输入即可访问：
👉 [http://localhost:3000](http://localhost:3000)

🎉 **完成！**现在你可以开始体验你的“随感”项目了。如果 AI 无法正常回复，请回头检查你的 `OPENAI_API_KEY` 设置或网络环境是否畅通。
