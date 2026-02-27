# Gittesta

前后端一体的登录/注册系统 + 终端仪表盘 demo。

## 项目结构

```
├── app.py              # Flask 后端入口
├── models.py           # 用户数据模型 (SQLAlchemy + SQLite)
├── auth.html           # 登录/注册页面
├── style.css           # 登录页样式
├── auth.js             # 登录页逻辑（对接 API）
├── dashboard.html      # 登录后主页
├── dashboard.css       # 主页样式
├── dashboard.js        # 主页逻辑
├── test.py             # Rich 终端仪表盘（独立 demo）
├── requirements.txt    # Python 依赖
└── .gitignore
```

## 快速开始

```bash
# 安装依赖
pip install -r requirements.txt

# 启动 Flask 服务器
python app.py
```

然后浏览器打开 http://localhost:5000

## 功能

- 手机号 + 密码注册/登录
- 密码 werkzeug 哈希存储（SQLite）
- Session 会话管理
- 滑块拖动验证
- 登录后 Dashboard 展示用户信息
- 登出

## 终端仪表盘（独立）

```bash
python test.py [--fps 8] [--no-rain]
```

## 离线与部署说明

### 如何发布到 GitHub
1. 创建远程仓库：`first_login`。
2. 配置当前仓库指向 GitHub 远程端：
   ```bash
   git remote add origin https://github.com/USERNAME/first_login.git
   git branch -M main
   git push -u origin main
   ```

### 自动化部署配置 (Render PaaS)
本项目已预置基于 GitHub Actions 的构建验证流程。要想进一步部署到免费环境：
1. 注册/登录 [Render.com](https://render.com)。
2. 选择 **New Web Service**，绑定本 GitHub 仓库 `first_login`。
3. 运行环境选择 `Python`。
4. **Build Command**: `pip install -r requirements.txt` (或者考虑使用 `gunicorn`，需要将其加入依赖中)。
5. **Start Command**: `gunicorn app:app`
6. 在 Render 获取应用专属的 URL 即可公网访问！
7. 为了进一步自动化发布，可以在 Render 侧获取此 Web Service 的 `Deploy Hook`（一串带有 token 的 URL），进入 GitHub 仓库依次点击 `Settings` -> `Secrets and variables` -> `Actions`，添加一个名为 `RENDER_DEPLOY_HOOK` 的 Repository Secret，值为刚才获取的 URL 链接。提交代码时，就会自动触发部署。
