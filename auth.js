document.addEventListener('DOMContentLoaded', function () {
    // 选项卡元素
    const tabItems = document.querySelectorAll('.tab-item');
    const tabContents = document.querySelectorAll('.tab-content');

    // 登录相关元素
    const loginBtn = document.getElementById('loginBtn');
    const loginForm = document.getElementById('loginForm');
    const loginPhoneInput = document.getElementById('loginPhone');
    const loginPasswordInput = document.getElementById('loginPassword');

    // 注册相关元素
    const registerBtn = document.getElementById('registerBtn');
    const registerForm = document.getElementById('registerForm');
    const registerPhoneInput = document.getElementById('registerPhone');
    const registerPasswordInput = document.getElementById('registerPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    // 拖动验证元素
    const verifyModal = document.getElementById('verifyModal');
    const closeBtn = document.querySelector('.close-btn');
    const sliderBtn = document.querySelector('.slider-btn');
    const sliderContainer = document.querySelector('.slider-container');
    const sliderTrack = document.querySelector('.slider-track');
    const sliderText = document.querySelector('.slider-text');

    // Toast 容器
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }

    let isDragging = false;
    let startX = 0;
    let currentX = 0;
    let currentForm = null;
    let isSubmitting = false;

    // ============ 选项卡切换 ============
    tabItems.forEach((item) => {
        item.addEventListener('click', function () {
            if (isSubmitting) return;
            const targetTab = this.getAttribute('data-tab');

            tabItems.forEach((tab) => tab.classList.remove('active'));
            tabContents.forEach((content) => content.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(targetTab + 'Tab').classList.add('active');
        });
    });

    // ============ 密码可见切换 ============
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', function () {
      const input = this.parentElement.querySelector('input');
      const eyeIcon = this.querySelector('.eye-icon');
      const eyeOffIcon = this.querySelector('.eye-off-icon');

      if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.style.display = 'none';
        eyeOffIcon.style.display = 'block';
      } else {
        input.type = 'password';
        eyeIcon.style.display = 'block';
        eyeOffIcon.style.display = 'none';
      }
    });
  });

    // ============ 登录按钮 ============
    loginBtn.addEventListener('click', function () {
        if (isSubmitting) return;
        currentForm = 'login';
        if (!validateLoginForm()) return;
        verifyModal.style.display = 'block';
        resetSlider();
    });

    // ============ 注册按钮 ============
    registerBtn.addEventListener('click', function () {
        if (isSubmitting) return;
        currentForm = 'register';
        if (!validateRegisterForm()) return;
        verifyModal.style.display = 'block';
        resetSlider();
    });

    // ============ 关闭弹窗 ============
    closeBtn.addEventListener('click', function () {
        if (!isSubmitting) verifyModal.style.display = 'none';
    });

    window.addEventListener('click', function (event) {
        if (event.target === verifyModal && !isSubmitting) {
            verifyModal.style.display = 'none';
        }
    });

    // ============ 滑块拖动 ============
    sliderBtn.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', endDrag);

    sliderBtn.addEventListener('touchstart', function (e) {
        e.preventDefault();
        startDrag({ clientX: e.touches[0].clientX });
    });

    document.addEventListener(
        'touchmove',
        function (e) {
            if (isDragging) {
                e.preventDefault();
                drag({ clientX: e.touches[0].clientX });
            }
        },
        { passive: false }
    );

    document.addEventListener('touchend', endDrag);

    function startDrag(e) {
        if (isSubmitting) return;
        isDragging = true;
        startX = e.clientX - sliderBtn.offsetLeft;
        sliderBtn.style.cursor = 'grabbing';
    }

    function drag(e) {
        if (!isDragging) return;
        e.preventDefault && e.preventDefault();
        currentX = e.clientX - startX;

        const maxX = sliderContainer.offsetWidth - sliderBtn.offsetWidth - 4;
        currentX = Math.max(0, Math.min(currentX, maxX));

        sliderBtn.style.left = currentX + 2 + 'px';
        const progress = currentX / maxX;
        sliderTrack.style.width = progress * 100 + '%';
    }

    function endDrag() {
        if (!isDragging) return;
        isDragging = false;
        sliderBtn.style.cursor = 'grab';

        const maxX = sliderContainer.offsetWidth - sliderBtn.offsetWidth - 4;

        if (currentX >= maxX * 0.9) {
      sliderContainer.classList.add('slider-success');
      sliderText.textContent = '✓ 验证成功';
      sliderBtn.innerHTML = '✓';
      sliderBtn.style.left = maxX + 2 + 'px';
      sliderTrack.style.width = '100%';

      setTimeout(function () {
        verifyModal.style.display = 'none';
        submitForm();
      }, 1000); // 增加成功后的停留时间
    } else {
      // 失败，物理回弹
      sliderBtn.style.transition = 'left 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      sliderBtn.style.left = '2px';
      sliderTrack.style.transition = 'width 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      sliderTrack.style.width = '0';

      setTimeout(() => {
        sliderBtn.style.transition = '';
        sliderTrack.style.transition = '';
      }, 400);
    }
    }

    function resetSlider() {
    sliderBtn.style.transition = 'none';
    sliderTrack.style.transition = 'none';
    sliderBtn.style.left = '2px';
    sliderBtn.innerHTML = '→';
    sliderContainer.classList.remove('slider-success');
    sliderText.textContent = '请向右拖动滑块';
    sliderTrack.style.width = '0';
  }

  function triggerShake(element) {
    element.classList.remove('input-error');
    // 强制重绘以重新触发动画
    void element.offsetWidth;
    element.classList.add('input-error');
    // 动画结束后移除类名
    setTimeout(() => {
        element.classList.remove('input-error');
    }, 400);
  }

    // ============ 表单验证 ============
    function validateLoginForm() {
        const phone = loginPhoneInput.value.trim();
        const password = loginPasswordInput.value.trim();

        if (!phone) { triggerShake(loginPhoneInput); showToast('请输入手机号', 'error'); loginPhoneInput.focus(); return false; }
    if (!/^1[3-9]\d{9}$/.test(phone)) { triggerShake(loginPhoneInput); showToast('请输入正确的手机号格式', 'error'); loginPhoneInput.focus(); return false; }
    if (!password) { triggerShake(loginPasswordInput); showToast('请输入密码', 'error'); loginPasswordInput.focus(); return false; }
    if (password.length < 6) { triggerShake(loginPasswordInput); showToast('密码长度不能少于6位', 'error'); loginPasswordInput.focus(); return false; }

        return true;
    }

    function validateRegisterForm() {
        const phone = registerPhoneInput.value.trim();
        const password = registerPasswordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        if (!phone) { triggerShake(registerPhoneInput); showToast('请输入手机号', 'error'); registerPhoneInput.focus(); return false; }
    if (!/^1[3-9]\d{9}$/.test(phone)) { triggerShake(registerPhoneInput); showToast('请输入正确的手机号格式', 'error'); registerPhoneInput.focus(); return false; }
    if (!password) { triggerShake(registerPasswordInput); showToast('请输入密码', 'error'); registerPasswordInput.focus(); return false; }
    if (password.length < 6) { triggerShake(registerPasswordInput); showToast('密码长度不能少于6位', 'error'); registerPasswordInput.focus(); return false; }
    if (!confirmPassword) { triggerShake(confirmPasswordInput); showToast('请输入确认密码', 'error'); confirmPasswordInput.focus(); return false; }
    if (password !== confirmPassword) { triggerShake(confirmPasswordInput); showToast('两次输入的密码不一致', 'error'); confirmPasswordInput.focus(); return false; }

        return true;
    }

    // ============ 提交表单（对接真实 API） ============
    async function submitForm() {
        if (isSubmitting) return;
        isSubmitting = true;

        const btn = currentForm === 'login' ? loginBtn : registerBtn;
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.classList.add('btn-loading');
        btn.textContent = currentForm === 'login' ? '登录中' : '注册中';

        try {
            if (currentForm === 'login') {
                const phone = loginPhoneInput.value.trim();
                const password = loginPasswordInput.value.trim();

                const res = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone, password }),
                });
                const data = await res.json();

                if (data.ok) {
                    showToast('登录成功！正在跳转...', 'success');
                    setTimeout(() => {
                        window.location.href = '/dashboard.html';
                    }, 1000);
                    return; // 不恢复按钮，因为要跳转
                } else {
                    showToast(data.msg || '登录失败', 'error');
                }
            } else {
                const phone = registerPhoneInput.value.trim();
                const password = registerPasswordInput.value.trim();

                const res = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ phone, password }),
                });
                const data = await res.json();

                if (data.ok) {
                    showToast('注册成功！请登录', 'success');
                    registerForm.reset();

                    // 切换到登录选项卡
                    tabItems.forEach((tab) => tab.classList.remove('active'));
                    tabContents.forEach((content) => content.classList.remove('active'));
                    document.querySelector('[data-tab="login"]').classList.add('active');
                    document.getElementById('loginTab').classList.add('active');
                } else {
                    showToast(data.msg || '注册失败', 'error');
                }
            }
        } catch (err) {
            showToast('网络错误，请稍后重试', 'error');
            console.error(err);
        } finally {
            btn.disabled = false;
            btn.classList.remove('btn-loading');
            btn.textContent = originalText;
            isSubmitting = false;
        }
    }

    // ============ Toast 消息 ============
    function showToast(message, type = 'info') {
        while (toastContainer.children.length >= 3) {
            toastContainer.removeChild(toastContainer.firstChild);
        }

        const toastDuration = 2500;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.setProperty('--toast-duration', `${toastDuration}ms`);
    toastContainer.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-out');
      toast.addEventListener('animationend', () => toast.remove());
    }, toastDuration);
    }
});
