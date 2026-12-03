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
  <router-view />
</template>

<style>
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #e5e7eb;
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
  background: #f1f5f9;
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
  background: #1a97b0;
}
.nav a.publish.router-link-active {
  color: #fff;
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
}
</style>
