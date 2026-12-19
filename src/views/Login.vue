<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { setAuth } from '../utils/auth'

// useRoute 读当前地址里的参数（比如 ?redirect=/publish）
// useRouter 用来做跳转
const route = useRoute()
const router = useRouter()

// v-model 绑定的表单数据
const username = ref('')
const password = ref('')
// 错误提示文字
const error = ref('')
// 是否正在提交，用来禁用按钮，防止连点
const submitting = ref(false)

async function submit() {
  error.value = ''

  // 前端先做一次最简单的非空校验，省得白跑一趟接口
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
    const res = await fetch('http://localhost:8080/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value.trim(),
        password: password.value,
      }),
    })

    // 后端失败时也会返回 { message }，这里先解析出来
    // 如果响应体不是 JSON（比如服务器挂了），用 .catch 兜底成空对象
    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      // 401 / 400 都走这里，直接把后端的中文提示显示出来
      error.value = data.message || '登录失败，请检查用户名和密码'
      return
    }

    // 登录成功：把 token 和用户信息写进 localStorage
    setAuth(data.token, {
      id: data.id,
      username: data.username,
      nickname: data.nickname,
    })

    // 如果是从 /publish 被守卫踢过来的，地址里会带 ?redirect=/publish
    // 登录成功后原路返回，否则回首页
    const redirect = route.query.redirect
    router.push(typeof redirect === 'string' && redirect ? redirect : '/')
  } catch {
    // 网络错误、后端没启动都会走到这里
    error.value = '登录失败，请确认本地后端（8080 端口）已经启动'
  } finally {
    // 不管成功失败，按钮都要恢复可点
    submitting.value = false
  }
}
</script>

<template>
  <div class="page auth-page">
    <div class="auth-head">
      <h1>欢迎回来</h1>
      <p class="tip">登录后才能发布商品，账号在本地后端里。</p>
    </div>

    <form class="form" @submit.prevent="submit">
      <label class="field">
        <span>用户名</span>
        <input v-model="username" placeholder="请输入用户名" autocomplete="username" />
      </label>

      <label class="field">
        <span>密码</span>
        <input
          v-model="password"
          type="password"
          placeholder="请输入密码"
          autocomplete="current-password"
        />
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <button class="submit" type="submit" :disabled="submitting">
        {{ submitting ? '登录中…' : '登录' }}
      </button>

      <p class="switch">
        没有账号？
        <router-link to="/register">去注册</router-link>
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
    /* 登录页不显示底栏，底部不用给 TabBar 留那么大空 */
    padding-bottom: 32px;
  }
  .form {
    padding: 16px;
  }
}
</style>
