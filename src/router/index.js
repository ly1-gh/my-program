import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import List from '../views/List.vue'
import Detail from '../views/Detail.vue'
import Publish from '../views/Publish.vue'
import Mine from '../views/Mine.vue'
import { isLoggedIn } from '../utils/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/list', component: List },
    { path: '/detail/:id', component: Detail },
    // meta.requiresAuth 是一个自定义标记，路由守卫看到它就会检查登录状态
    { path: '/publish', component: Publish, meta: { requiresAuth: true } },
    { path: '/mine', component: Mine },
    // 登录页/注册页用懒加载：只有真正访问时才去下载对应的代码
    { path: '/login', component: () => import('../views/Login.vue') },
    { path: '/register', component: () => import('../views/Register.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// 全局前置守卫：每次跳转前都会先执行这个函数
// 返回 true 表示放行；返回一个地址对象表示改去那个地址
router.beforeEach((to) => {
  // 只有本地开发环境才做登录拦截，生产构建维持原来的免登录演示
  if (!import.meta.env.DEV) return true

  // 要去需要登录的页面，但又没有 token → 踢到登录页
  // query 里带上 redirect，登录成功后可以原路返回
  if (to.meta.requiresAuth && !isLoggedIn()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  return true
})

export default router
