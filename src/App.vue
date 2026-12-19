<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { clearAuth, getUser, isLoggedIn } from './utils/auth'

const route = useRoute()
const router = useRouter()

// 只有开发环境才显示登录区（线上版只留左边品牌）
const isDev = import.meta.env.DEV

// 登录状态存到 ref，模板直接读；初始值从 localStorage 来，刷新后不丢
const loggedIn = ref(false)
const displayName = ref('')

// 统一从 auth.js 读一次状态，避免到处写 localStorage
function readAuth() {
  loggedIn.value = isLoggedIn()
  const user = getUser()
  // 优先昵称，没有就退回用户名
  displayName.value = user?.nickname || user?.username || ''
}

readAuth()

// 登录/退出都是路由跳转，不会刷新页面，
// 所以监听路由变化后重新读状态，导航栏立刻更新
watch(() => route.fullPath, readAuth)

// 底栏只在首页、列表、我的这三个主页面显示
const showTabbar = computed(() => ['/', '/list', '/mine'].includes(route.path))

function logout() {
  clearAuth()
  // 立刻刷新导航栏显示（如果当前在首页，不会触发路由变化）
  readAuth()

  // 当前页需要登录，或者正停在发布页 → 退出后回登录页
  if (route.meta.requiresAuth || route.path === '/publish') {
    router.push('/login')
  }
}
</script>

<template>
  <div class="app-shell">
    <header class="header">
      <router-link to="/" class="brand">校园跳蚤市场</router-link>

      <!-- 桌面导航：只在宽屏显示，手机上由底部 TabBar 承担 -->
      <nav class="top-nav">
        <router-link to="/" :class="{ active: route.path === '/' }">首页</router-link>
        <router-link to="/list" :class="{ active: route.path.startsWith('/list') }">商品</router-link>
        <router-link
          to="/publish"
          class="publish"
          :class="{ active: route.path.startsWith('/publish') }"
        >
          发布
        </router-link>
        <router-link to="/mine" :class="{ active: route.path.startsWith('/mine') }">我的</router-link>
      </nav>

      <!-- 开发环境才渲染登录区；生产构建里这块完全不存在 -->
      <div v-if="isDev" class="auth-area">
        <template v-if="loggedIn">
          <span class="hello">你好，{{ displayName }}</span>
          <button class="logout" type="button" @click="logout">退出</button>
        </template>
        <template v-else>
          <router-link to="/login" class="auth-link">登录</router-link>
          <router-link to="/register" class="auth-link">注册</router-link>
        </template>
      </div>
    </header>

    <main class="main">
      <router-view />
    </main>

    <!-- 底部标签栏：只在三个主页面出现 -->
    <nav v-if="showTabbar" class="tabbar">
      <router-link to="/" class="tab" :class="{ active: route.path === '/' }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
          stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V21h13V9.5" />
        </svg>
        <span>首页</span>
      </router-link>

      <router-link to="/list" class="tab" :class="{ active: route.path.startsWith('/list') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
          stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
        <span>商品</span>
      </router-link>

      <!-- 中间凸起的发布按钮 -->
      <router-link to="/publish" class="tab tab-publish" aria-label="发布商品">
        <span class="plus">＋</span>
      </router-link>

      <router-link to="/mine" class="tab" :class="{ active: route.path.startsWith('/mine') }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
          stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="3.6" />
          <path d="M4.5 20.5c.6-4 3.9-6.2 7.5-6.2s6.9 2.2 7.5 6.2" />
        </svg>
        <span>我的</span>
      </router-link>
    </nav>
  </div>
</template>

<style>
#app {
  min-height: 100vh;
}

/* 整个应用的手机外壳：内容限制 480px 居中，两侧露出更深的窗口底色 */
.app-shell {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--bg);
  position: relative;
  /* PC 上让外壳和深色窗口底色区分开 */
  box-shadow: 0 0 30px rgba(47, 58, 54, 0.12);
}

.main {
  /* 页面自己带 .page 内边距，这里不用再加 */
  min-height: calc(100vh - 54px);
}

/* 顶部栏：吸顶、浅色底、细分割线 */
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  height: 54px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.brand {
  font-size: 18px;
  font-weight: 700;
  color: var(--brand);
  letter-spacing: 0.5px;
}

/* 桌面导航默认隐藏，窄屏靠底部 TabBar 导航 */
.top-nav {
  display: none;
}

.auth-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hello {
  font-size: 13px;
  color: var(--text-muted);
  max-width: 130px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logout {
  border: none;
  background: none;
  padding: 0;
  font-size: 13px;
  color: var(--text-muted);
  cursor: pointer;
}

.logout:hover {
  color: var(--brand);
}

.auth-link {
  font-size: 13px;
  color: var(--text-muted);
}

.auth-link:hover {
  color: var(--brand);
}

/* 底部标签栏：固定在外壳底部，跟外壳同宽同位置 */
.tabbar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  height: calc(60px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--surface);
  border-top: 1px solid var(--border);
  display: flex;
  z-index: 100;
}

.tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 11px;
  color: var(--text-muted);
  transition: color 0.2s;
}

.tab svg {
  width: 22px;
  height: 22px;
}

/* 当前页高亮：由 :class 根据 route.path 判断，不用默认的 router-link-active */
.tab.active {
  color: var(--brand);
  font-weight: 600;
}

/* 发布按钮所在的那一格，作为圆形按钮的定位参照 */
.tab-publish {
  position: relative;
}

/* 圆形发布按钮：绝对定位 + top 负值，向上突出 14px */
.plus {
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translateX(-50%);
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--brand);
  color: #fff;
  font-size: 24px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 描边用底栏底色，让圆形和底栏分割线自然衔接 */
  border: 3px solid var(--surface);
  box-shadow: 0 4px 12px rgba(46, 158, 107, 0.35);
}

/* 宽屏（≥769px）：换成桌面布局——顶部导航、隐藏底栏、外壳加宽 */
@media (min-width: 769px) {
  .app-shell {
    max-width: 1000px;
    /* 桌面是满宽布局，不需要"手机浮在桌面上"的阴影 */
    box-shadow: none;
  }

  .header {
    height: 60px;
    padding: 0 24px;
  }

  .main {
    min-height: calc(100vh - 60px);
  }

  .top-nav {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .top-nav a {
    padding: 7px 12px;
    border-radius: 8px;
    font-size: 15px;
    color: var(--text-muted);
    transition: background 0.2s;
  }

  .top-nav a:hover {
    background: var(--brand-soft);
  }

  .top-nav a.active {
    color: var(--brand);
    font-weight: 600;
    background: var(--brand-soft);
  }

  /* 发布单独用绿色文字区分，和其他普通链接不一样 */
  .top-nav a.publish {
    color: var(--brand);
    font-weight: 600;
  }

  /* 宽屏不需要手机底栏 */
  .tabbar {
    display: none;
  }
}
</style>
