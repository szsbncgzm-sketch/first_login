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
