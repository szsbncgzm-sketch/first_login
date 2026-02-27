document.addEventListener('DOMContentLoaded', async function () {
    const userPhone = document.getElementById('userPhone');
    const welcomeText = document.getElementById('welcomeText');
    const logoutBtn = document.getElementById('logoutBtn');
    const infoPhone = document.getElementById('infoPhone');
    const infoId = document.getElementById('infoId');
    const infoCreated = document.getElementById('infoCreated');
    const joinDate = document.getElementById('joinDate');

    // 检查登录状态
    try {
        const res = await fetch('/api/me');
        const data = await res.json();

        if (!data.ok) {
            window.location.href = '/auth.html';
            return;
        }

        const user = data.user;
        const phone = user.phone;
        const maskedPhone = phone.slice(0, 3) + '****' + phone.slice(7);

        userPhone.textContent = maskedPhone;
        welcomeText.textContent = `你好，${maskedPhone}！`;
        infoPhone.textContent = phone;
        infoId.textContent = '#' + user.id;

        const created = new Date(user.created_at);
        const dateStr = created.toLocaleDateString('zh-CN');
        const timeStr = created.toLocaleString('zh-CN');
        infoCreated.textContent = timeStr;
        joinDate.textContent = dateStr;
    } catch (err) {
        console.error('获取用户信息失败:', err);
        window.location.href = '/auth.html';
        return;
    }

    // 登出
    logoutBtn.addEventListener('click', async function () {
        try {
            await fetch('/api/logout', { method: 'POST' });
        } catch (e) {
            // ignore
        }
        window.location.href = '/auth.html';
    });
});
