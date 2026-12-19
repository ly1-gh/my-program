<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const password = ref('')
// 昵称、手机号是可选的，允许留空
const nickname = ref('')
const phone = ref('')

const error = ref('')
const success = ref('')
const submitting = ref(false)

async function submit() {
  error.value = ''
  success.value = ''

  // 只有用户名和密码是必填
  if (!username.value.trim()) {
    error.value = '请输入用户名'
    return
  }
  if (!password.value) {
    error.value = '请输入密码'
    return
  }

  submitting.value = true
  try {
    const res = await fetch('http://localhost:8080/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value.trim(),
        password: password.value,
        nickname: nickname.value.trim(),
        phone: phone.value.trim(),
      }),
    })

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      // 400 一般是"用户名已存在"之类，直接把后端 message 显示出来
      error.value = data.message || '注册失败，请稍后再试'
      return
    }

    // 注册成功：接口不返回 token，所以这里只提示，不写登录态
    // 停留 0.8 秒让用户看到提示，再跳到登录页
    success.value = '注册成功，正在跳转到登录页…'
    setTimeout(() => {
      router.push('/login')
    }, 800)
  } catch {
    error.value = '注册失败，请确认本地后端（8080 端口）已经启动'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page auth-page">
    <div class="auth-head">
      <h1>创建账号</h1>
      <p class="tip">注册成功后需要再登录一次，昵称和手机号可以以后再说。</p>
    </div>

    <form class="form" @submit.prevent="submit">
      <label class="field">
        <span>用户名</span>
        <input v-model="username" placeholder="必填，3-10 位，登录时使用" autocomplete="username" />
      </label>

      <label class="field">
        <span>密码</span>
        <input
          v-model="password"
          type="password"
          placeholder="必填，至少 6 位"
          autocomplete="new-password"
        />
      </label>

      <label class="field">
        <span>昵称（选填）</span>
        <input v-model="nickname" placeholder="例如：小雷同学" />
      </label>

      <label class="field">
        <span>手机号（选填）</span>
        <input v-model="phone" type="tel" placeholder="13800000000" />
      </label>

      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="success" class="success">{{ success }}</p>

      <button class="submit" type="submit" :disabled="submitting">
        {{ submitting ? '注册中…' : '注册' }}
      </button>

      <p class="switch">
        已有账号？
        <router-link to="/login">去登录</router-link>
      </p>
    </form>
  </div>
</template>

<style scoped>
/* 标题和表单同宽、左右 auto 居中，在电脑宽屏上也是一张居中的卡片 */
.auth-head {
  max-width: 420px;
  margin: 0 auto 16px;
}
h1 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 6px;
}
.tip {
  color: var(--text-muted);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}
.form {
  background: var(--surface);
  border-radius: 16px;
  padding: 20px;
  box-shadow: var(--shadow);
  max-width: 420px;
  margin: 0 auto;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 16px;
}
.field > span {
  font-size: 13px;
  color: var(--text-muted);
}
.field input {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 11px 12px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  background: var(--surface-muted);
  color: var(--text);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.field input:focus {
  border-color: var(--brand);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(46, 158, 107, 0.14);
}
.error {
  color: var(--price);
  background: #fdece7;
  font-size: 13px;
  padding: 8px 12px;
  border-radius: 8px;
  margin: 0 0 12px;
}
.success {
  color: var(--brand-dark);
  background: var(--brand-soft);
  font-size: 13px;
  padding: 8px 12px;
  border-radius: 8px;
  margin: 0 0 12px;
}
.submit {
  width: 100%;
  height: 46px;
  border: none;
  background: var(--brand);
  color: #fff;
  padding: 0 26px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.submit:hover {
  background: var(--brand-dark);
}
.submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.switch {
  margin: 14px 0 0;
  font-size: 13px;
  color: var(--text-muted);
  text-align: center;
}
.switch a {
  color: var(--brand);
  font-weight: 600;
}
@media (max-width: 768px) {
  .auth-page {
    /* 登录注册页不显示底栏，底部不用给 TabBar 留那么大空 */
    padding-bottom: 32px;
  }
  .form {
    padding: 16px;
  }
}
</style>
