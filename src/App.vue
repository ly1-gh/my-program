<template>
  <nav class="nav">
    <router-link to="/">首页</router-link>
    <router-link to="/list">列表</router-link>
  </nav>
  <router-view />
</template>

<style>
.nav {
  display: flex;
  gap: 20px;
  padding: 14px 24px;
  background: #fff;
  border-bottom: 1px solid #eee;
}
.nav a { color: #666; }
.nav a.router-link-active { color: #22b1cd; font-weight: 600; }
</style>