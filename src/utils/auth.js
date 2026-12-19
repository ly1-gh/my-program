// 登录状态工具：统一管理 localStorage 里的 token 和用户信息
// 之所以单独放一个文件，是为了让 Login / Register / 路由守卫都用同一套读写逻辑，
// 避免每个地方各写一遍 localStorage 的 key 字符串，写错了还不好查。

const TOKEN_KEY = 'secondhand_token'
const USER_KEY = 'secondhand_user'

// 取 token：没登录过会返回空字符串 ''，方便直接做 if 判断
export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

// 保存登录状态：登录/注册成功后调用
// token：后端返回的字符串；user：{ id, username, nickname } 这类对象
export function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  // 用户信息是对象，localStorage 只能存字符串，所以要 JSON.stringify
  localStorage.setItem(USER_KEY, JSON.stringify(user || null))
}

// 清除登录状态：退出登录时调用
export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

// 读用户信息：JSON.parse 可能因为数据被手改而报错，用 try/catch 兜底返回 null
export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null
  } catch {
    return null
  }
}

// 是否已登录：判断标准就是"有没有 token"
export function isLoggedIn() {
  return Boolean(getToken())
}
