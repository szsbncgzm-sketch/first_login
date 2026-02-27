"""Flask 后端 — 登录/注册 API"""

import os
import re
from flask import Flask, request, jsonify, session, send_from_directory, redirect
from models import db, User

app = Flask(__name__, static_folder=".", static_url_path="")
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-key-change-in-production")

# SQLite 数据库
basedir = os.path.abspath(os.path.dirname(__file__))
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(basedir, "app.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

PHONE_RE = re.compile(r"^1[3-9]\d{9}$")


# ============ 页面路由 ============


@app.route("/")
def index():
    """根路径 → 如果已登录跳转 dashboard，否则跳转登录页"""
    if "user_id" in session:
        return redirect("/dashboard.html")
    return redirect("/auth.html")


# ============ API 路由 ============


@app.route("/api/register", methods=["POST"])
def register():
    """注册接口"""
    data = request.get_json()
    if not data:
        return jsonify({"ok": False, "msg": "无效请求"}), 400

    phone = (data.get("phone") or "").strip()
    password = (data.get("password") or "").strip()

    # 校验
    if not PHONE_RE.match(phone):
        return jsonify({"ok": False, "msg": "手机号格式不正确"}), 400
    if len(password) < 6:
        return jsonify({"ok": False, "msg": "密码至少6位"}), 400

    # 检查手机号是否已注册
    if User.query.filter_by(phone=phone).first():
        return jsonify({"ok": False, "msg": "该手机号已注册"}), 409

    # 创建用户
    user = User(phone=phone)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    return jsonify({"ok": True, "msg": "注册成功"})


@app.route("/api/login", methods=["POST"])
def login():
    """登录接口"""
    data = request.get_json()
    if not data:
        return jsonify({"ok": False, "msg": "无效请求"}), 400

    phone = (data.get("phone") or "").strip()
    password = (data.get("password") or "").strip()

    if not phone or not password:
        return jsonify({"ok": False, "msg": "请填写手机号和密码"}), 400

    user = User.query.filter_by(phone=phone).first()
    if not user or not user.check_password(password):
        return jsonify({"ok": False, "msg": "手机号或密码错误"}), 401

    # 登录成功，写 session
    session["user_id"] = user.id
    session["phone"] = user.phone

    return jsonify({"ok": True, "msg": "登录成功", "user": user.to_dict()})


@app.route("/api/logout", methods=["POST"])
def logout():
    """登出接口"""
    session.clear()
    return jsonify({"ok": True, "msg": "已登出"})


@app.route("/api/me")
def me():
    """获取当前登录用户信息"""
    if "user_id" not in session:
        return jsonify({"ok": False, "msg": "未登录"}), 401

    user = User.query.get(session["user_id"])
    if not user:
        session.clear()
        return jsonify({"ok": False, "msg": "用户不存在"}), 401

    return jsonify({"ok": True, "user": user.to_dict()})


# ============ 启动 ============

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
