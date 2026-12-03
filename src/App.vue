<script setup>
import { platformContact } from './config'
</script>

<template>
  <header class="header">
    <div class="header-inner">
      <router-link to="/" class="brand">校园二手</router-link>
      <nav class="nav">
        <router-link to="/">首页</router-link>
        <router-link to="/list">列表</router-link>
        <router-link to="/publish" class="publish">发布</router-link>
      </nav>
    </div>
  </header>
  <main class="main">
    <router-view />
  </main>

  <footer class="footer">
    <div class="footer-inner">
      <span>校园二手 · 课程演示项目</span>
      <span>联系电话：{{ platformContact.phoneDisplay }} ｜ 地址：{{ platformContact.location }}</span>
    </div>
  </footer>
</template>

<style>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.main {
  flex: 1;
}
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #e3f0e8;
}
.header-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 24px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand {
  font-size: 18px;
  font-weight: 700;
  color: var(--brand);
  letter-spacing: 0.5px;
}
.nav {
  display: flex;
  align-items: center;
  gap: 6px;
}
.nav a {
  padding: 8px 12px;
  border-radius: 8px;
  color: #4b5563;
  font-size: 15px;
  transition: background 0.2s;
}
.nav a:hover {
  background: var(--brand-soft);
}
.nav a.router-link-active {
  color: var(--brand);
  font-weight: 600;
}
.nav a.publish {
  background: var(--brand);
  color: #fff;
}
.nav a.publish:hover {
  background: var(--brand-dark);
}
.nav a.publish.router-link-active {
  color: #fff;
}
.footer {
  margin-top: 40px;
  border-top: 1px solid #e3f0e8;
  background: #fff;
}
.footer-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 18px 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  color: #8a94a0;
  font-size: 13px;
}
@media (max-width: 640px) {
  .header-inner {
    padding: 0 14px;
    height: 54px;
  }
  .brand {
    font-size: 16px;
  }
  .nav {
    gap: 2px;
  }
  .nav a {
    padding: 7px 8px;
    font-size: 14px;
  }
  .nav a.publish {
    padding: 7px 10px;
  }
  .footer-inner {
    padding: 16px;
    flex-direction: column;
  }
}
</style>
