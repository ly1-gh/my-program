<script setup>
import { ref, onMounted, computed } from 'vue'
import db from '../../db.json'
import { getLocalGoods, getFavorites, toggleFavorite, getMyGoodIds } from '../utils/storage'
import { getToken, isLoggedIn, clearAuth, getUser } from '../utils/auth'

const isDev = import.meta.env.DEV

const goods = ref([])
const favorites = ref(getFavorites())
const myIds = ref(getMyGoodIds())
const tab = ref('favorites')
const loadError = ref('')

// "我发布的"：开发环境用后端 /my/goods 的结果
const myGoods = ref([])
const loggedIn = ref(false)
const user = ref(null)

onMounted(async () => {
  // 先从 localStorage 读登录状态（刷新后不丢）
  loggedIn.value = isLoggedIn()
  user.value = getUser()

  if (isDev) {
    try {
      const res = await fetch('http://localhost:8080/goods')
      if (!res.ok) throw new Error('接口返回异常')
      goods.value = await res.json()
    } catch {
      loadError.value = '接口连接失败，请确认本地 8080 端口已经启动'
    }

    // 只有已登录才去要"我发布的"
    if (loggedIn.value) {
      await fetchMyGoods()
    }
  } else {
    goods.value = [...getLocalGoods(), ...db.goods]
  }

  favorites.value = getFavorites()
  myIds.value = getMyGoodIds()
})

// 拉取当前用户发布的商品，token 放在 Authorization 头里
async function fetchMyGoods() {
  try {
    const res = await fetch('http://localhost:8080/my/goods', {
      headers: { Authorization: `Bearer ${getToken()}` },
    })

    // 401：token 失效，清掉登录态，页面自动回到"未登录"
    if (res.status === 401) {
      clearAuth()
      loggedIn.value = false
      user.value = null
      myGoods.value = []
      return
    }

    if (!res.ok) throw new Error('接口返回异常')
    myGoods.value = await res.json()
  } catch {
    loadError.value = '加载我发布的商品失败，请确认本地 8080 端口已经启动'
  }
}

const favList = computed(() =>
  favorites.value
    .map(id => goods.value.find(g => String(g.id) === id))
    .filter(Boolean)
)

const myList = computed(() => {
  if (isDev) {
    // 开发环境：直接用后端返回的"我发布的"
    return myGoods.value
  }
  // 线上版只有当前浏览器发布过商品，本地商品都算自己发布的
  const local = getLocalGoods()
  const fromDb = myIds.value
    .map(id => db.goods.find(g => String(g.id) === id))
    .filter(Boolean)
  return [...local, ...fromDb]
})

const currentList = computed(() => (tab.value === 'favorites' ? favList.value : myList.value))

// 登录后显示昵称优先，没昵称用用户名
const displayName = computed(() => {
  const name = user.value?.nickname || user.value?.username || ''
  return name || '校园二手用户'
})

// 头像：已登录显示名字首字，否则用 👤
const avatarText = computed(() => {
  if (isDev && loggedIn.value) {
    return displayName.value.slice(0, 1) || '👤'
  }
  return '👤'
})

function isFav(id) {
  return favorites.value.includes(String(id))
}

function fav(id) {
  favorites.value = toggleFavorite(id)
}

// 退出登录：清掉本地登录态，用户卡片和"我发布的"立刻变回未登录
function logout() {
  clearAuth()
  loggedIn.value = false
  user.value = null
  myGoods.value = []
}

// 删除自己发布的商品
async function deleteGoods(id) {
  // 生产环境没有删除按钮，这里再兜一层
  if (!isDev) return

  if (!window.confirm('确定删除这件商品吗？')) return

  try {
    const res = await fetch(`http://localhost:8080/goods/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    })

    // 204：删除成功，直接从页面上过滤掉（不用重新请求）
    if (res.status === 204) {
      myGoods.value = myGoods.value.filter(item => String(item.id) !== String(id))
      goods.value = goods.value.filter(item => String(item.id) !== String(id))
      return
    }

    // 401：登录失效，回到未登录状态
    if (res.status === 401) {
      clearAuth()
      loggedIn.value = false
      user.value = null
      myGoods.value = []
      return
    }

    // 403：不是自己的商品，把后端提示显示出来
    if (res.status === 403) {
      const data = await res.json().catch(() => ({}))
      loadError.value = data.message || '这不是你发布的商品，不能删除'
      return
    }

    loadError.value = '删除失败，请稍后再试'
  } catch {
    loadError.value = '删除失败，请确认本地 8080 端口已经启动'
  }
}
</script>

<template>
  <div class="page">
    <!-- 用户卡片 -->
    <section class="user-card">
      <div class="avatar">{{ avatarText }}</div>

      <div class="user-info">
        <!-- 开发环境已登录 -->
        <template v-if="isDev && loggedIn">
          <p class="name">{{ displayName }}</p>
          <p class="meta">
            已登录 · 收藏 {{ favList.length }} · 发布 {{ myGoods.length }}
          </p>
        </template>
        <!-- 开发环境未登录 -->
        <template v-else-if="isDev">
          <p class="name">未登录</p>
          <p class="meta">登录后可发布和管理你的商品</p>
        </template>
        <!-- 生产环境 -->
        <template v-else>
          <p class="name">校园二手用户</p>
          <p class="meta">收藏 {{ favList.length }} · 发布 {{ myList.length }}</p>
        </template>
      </div>

      <template v-if="isDev">
        <button v-if="loggedIn" class="card-btn" type="button" @click="logout">退出登录</button>
        <router-link v-else class="card-btn" to="/login?redirect=/mine">去登录</router-link>
      </template>
    </section>

    <!-- 分段切换 -->
    <div class="tabs">
      <button type="button" :class="{ active: tab === 'favorites' }" @click="tab = 'favorites'">
        我的收藏 <span>{{ favList.length }}</span>
      </button>
      <button type="button" :class="{ active: tab === 'published' }" @click="tab = 'published'">
        我发布的 <span>{{ myList.length }}</span>
      </button>
    </div>

    <p v-if="loadError" class="error">{{ loadError }}</p>

    <!-- 空状态 -->
    <p v-else-if="currentList.length === 0" class="empty">
      <template v-if="tab === 'favorites'">
        还没有收藏，去列表里逛逛，点 ♡ 加想要吧。
      </template>
      <template v-else-if="isDev && !loggedIn">
        登录后查看你发布的商品
        <router-link class="login-btn" to="/login?redirect=/mine">去登录</router-link>
      </template>
      <template v-else>
        <span class="only-mobile">还没有发布商品，点底部 ＋ 发布第一件好物吧。</span>
        <span class="only-desktop">还没有发布商品，点顶部导航的"发布"发第一件好物吧。</span>
      </template>
    </p>

    <!-- 商品网格 -->
    <div v-else class="list">
      <router-link
        class="card"
        v-for="item in currentList"
        :key="item.id"
        :to="'/detail/' + item.id"
      >
        <div class="cover-wrap">
          <img class="cover" :src="item.img" :alt="item.title" />
          <span class="tag">{{ item.category || '其他' }}</span>
          <button
            v-if="tab === 'favorites'"
            type="button"
            class="fav"
            :class="{ on: isFav(item.id) }"
            @click.prevent.stop="fav(item.id)"
          >
            {{ isFav(item.id) ? '♥' : '♡' }}
          </button>
        </div>
        <div class="card-body">
          <h3>{{ item.title }}</h3>
          <p class="desc">{{ item.desc }}</p>
          <div class="card-foot">
            <span class="price">￥{{ item.price }}</span>
            <span class="loc">📍{{ item.location || '校内自提' }}</span>
          </div>
          <!-- 删除按钮只出现在"我发布的"（且仅开发环境已登录） -->
          <button
            v-if="tab === 'published' && isDev && loggedIn"
            type="button"
            class="delete-btn"
            @click.prevent.stop="deleteGoods(item.id)"
          >
            删除
          </button>
        </div>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
/* 用户卡片 */
.user-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: linear-gradient(135deg, #2e9e6b, #3fbfa8);
  color: #fff;
  border-radius: 16px;
  padding: 18px;
  margin-bottom: 16px;
}
.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 600;
  flex-shrink: 0;
}
.user-info {
  flex: 1;
  min-width: 0;
}
.name {
  font-size: 16px;
  font-weight: 700;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.meta {
  margin: 4px 0 0;
  font-size: 12px;
  opacity: 0.9;
}
.card-btn {
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.7);
  background: transparent;
  color: #fff;
  font-family: inherit;
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
}
.card-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

/* 分段切换 */
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.tabs button {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  font-family: inherit;
  font-size: 13px;
  padding: 8px 16px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.tabs button span {
  font-size: 12px;
  margin-left: 2px;
  opacity: 0.75;
}
.tabs button.active {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
  font-weight: 600;
}

/* 状态文字 */
.error {
  padding: 16px 0;
  color: var(--price);
  font-size: 14px;
  text-align: center;
}
.empty {
  padding: 60px 0;
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.8;
}
.login-btn {
  display: inline-block;
  margin-top: 8px;
  background: var(--brand);
  color: #fff;
  font-size: 13px;
  padding: 8px 16px;
  border-radius: 999px;
}

/* "点底部＋" / "点顶部导航" 两种文案按宽度切换 */
.only-desktop {
  display: none;
}
@media (min-width: 769px) {
  .only-mobile {
    display: none;
  }
  .only-desktop {
    display: inline;
  }
}

/* 商品网格 */
.list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 18px;
}

.card {
  background: var(--surface);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
  transition: transform 0.2s, box-shadow 0.2s;
}
.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(46, 158, 107, 0.14);
}

.cover-wrap {
  position: relative;
}
.cover {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
.tag {
  position: absolute;
  left: 10px;
  top: 10px;
  background: rgba(46, 158, 107, 0.82);
  color: #fff;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 6px;
}
.fav {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  color: var(--text-muted);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s, color 0.15s;
}
.fav:hover {
  transform: scale(1.08);
}
.fav.on {
  color: var(--price);
}

.card-body {
  padding: 10px 12px 12px;
}
.card-body h3 {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.desc {
  margin: 4px 0 8px;
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.price {
  color: var(--price);
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
}
.loc {
  font-size: 11px;
  color: var(--text-muted);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* 删除按钮 */
.delete-btn {
  margin-top: 8px;
  border: none;
  background: #fdece7;
  color: var(--price);
  font-family: inherit;
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}
.delete-btn:hover {
  background: #fbdcd3;
}

/* 手机：2 列网格 */
@media (max-width: 768px) {
  .list {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .user-card {
    padding: 16px;
  }
  .avatar {
    width: 48px;
    height: 48px;
    font-size: 20px;
  }
}

/* 桌面：卡片文字稍微放大 */
@media (min-width: 769px) {
  .card-body h3 {
    font-size: 15px;
  }
  .price {
    font-size: 17px;
  }
}
</style>
