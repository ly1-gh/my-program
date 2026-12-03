import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import List from '../views/List.vue'
import Detail from '../views/Detail.vue'
import Publish from '../views/Publish.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/list', component: List },
    { path: '/detail/:id', component: Detail },
    { path: '/publish', component: Publish },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
