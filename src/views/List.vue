<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import db from '../../db.json'
import { getLocalGoods, getFavorites, toggleFavorite } from '../utils/storage'

const route = useRoute()
const goods = ref([])
const keyword = ref('')
const category = ref(route.query.category ? String(route.query.category) : '全部')
const sort = ref('default')
const currentPage = ref(1)
const pageSize = 4
const favorites = ref(getFavorites())
const loadError = ref('')

onMounted(async () => {
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('http://localhost:8080/goods')
      if (!res.ok) throw new Error('接口返回异常')
      goods.value = await res.json()
    } catch {
      loadError.value = '接口连接失败，请确认本地 8080 端口已经启动'
    }
  } else {
    goods.value = [...getLocalGoods(), ...db.goods]
  }
})

const categories = computed(() => [
  '全部',
  ...new Set(goods.value.map(item => item.category || '其他')),
])

const filtered = computed(() => {
  const key = keyword.value.trim().toLowerCase()
  let list = goods.value.filter(item =>
    String(item.title || '').toLowerCase().includes(key)
  )
  if (category.value !== '全部') {
    list = list.filter(item => (item.category || '其他') === category.value)
  }
  if (sort.value === 'asc') list = [...list].sort((a, b) => a.price - b.price)
  if (sort.value === 'desc') list = [...list].sort((a, b) => b.price - a.price)
  return list
})

const paged = computed(() =>
  filtered.value.slice(
    (currentPage.value - 1) * pageSize,
    currentPage.value * pageSize
  )
)

// 总页数：至少 1 页，避免出现"第 1 / 0 页"这种怪数字
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / pageSize))
)

function prevPage() {
  if (currentPage.value > 1) currentPage.value--
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++
}

watch([keyword, category, sort], () => {
  currentPage.value = 1
})

watch(
  () => route.query.category,
  value => {
    category.value = value ? String(value) : '全部'
    currentPage.value = 1
  }
)

function isFav(id) {
  return favorites.value.includes(String(id))
}

function fav(id) {
  favorites.value = toggleFavorite(id)
}
</script>

<template>
  <div class="page">
    <!-- 头部：标题 + 统计 + 发布按钮（手机上隐藏，底栏已有发布入口） -->
    <div class="page-head">
      <div>
        <h1>全部商品</h1>
        <p class="sub">共 {{ filtered.length }} 件 · 想要 {{ favorites.length }} 件</p>
      </div>
      <router-link class="publish-btn" to="/publish">+ 发布商品</router-link>
    </div>

    <!-- 筛选区 -->
    <div class="filters">
      <!-- 第一行：胶囊搜索框 -->
      <label class="search">
        <span class="search-icon">🔍</span>
        <input v-model="keyword" placeholder="搜索商品名称" />
      </label>

      <!-- 第二行：左分类横滑 + 右排序 -->
      <div class="filter-row">
        <div class="cat-scroll">
          <button
            v-for="c in categories"
            :key="c"
            type="button"
            class="cat-pill"
            :class="{ active: category === c }"
            @click="category = c"
          >
            {{ c }}
          </button>
        </div>
        <select v-model="sort" class="sort-select">
          <option value="default">默认排序</option>
          <option value="asc">价格从低到高</option>
          <option value="desc">价格从高到低</option>
        </select>
      </div>
    </div>

    <p v-if="loadError" class="error">{{ loadError }}</p>

    <p v-else-if="filtered.length === 0" class="empty">
      没有找到相关商品，换个关键词或分类试试。
    </p>

    <template v-else>
      <!-- 商品网格 -->
      <div class="list">
        <router-link class="card" v-for="item in paged" :key="item.id" :to="'/detail/' + item.id">
          <div class="cover-wrap">
            <img class="cover" :src="item.img" :alt="item.title" />
            <span class="tag">{{ item.category || '其他' }}</span>
            <!-- .prevent 阻止跳详情，.stop 阻止冒泡 -->
            <button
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
          </div>
        </router-link>
      </div>

      <!-- 自定义分页条：始终显示，只有一页时两个按钮都是禁用状态 -->
      <div class="pager">
        <button class="page-btn" type="button" :disabled="currentPage <= 1" @click="prevPage">
          上一页
        </button>
        <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页</span>
        <button
          class="page-btn"
          type="button"
          :disabled="currentPage >= totalPages"
          @click="nextPage"
        >
          下一页
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* 头部：标题居中，发布按钮在桌面端靠右悬浮 */
.page-head {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 18px;
}
.page-head h1 {
  font-size: 20px;
  letter-spacing: 0.5px;
}
.sub {
  margin: 6px 0 0;
  color: var(--text-muted);
  font-size: 12px;
}
.publish-btn {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: var(--brand);
  color: #fff;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}
.publish-btn:hover {
  background: var(--brand-dark);
}

/* 筛选区 */
.filters {
  margin-bottom: 16px;
}
.search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
}
.search-icon {
  font-size: 14px;
}
.search input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: inherit;
  font-size: 14px;
  color: var(--text);
}
.search input::placeholder {
  color: var(--text-muted);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 10px;
}

/* 分类胶囊：横向可滚动，隐藏滚动条 */
.cat-scroll {
  flex: 1;
  min-width: 0;
  display: flex;
  gap: 8px;
  overflow-x: auto;
  white-space: nowrap;
  scrollbar-width: none;
}
.cat-scroll::-webkit-scrollbar {
  display: none;
}
.cat-pill {
  flex: 0 0 auto;
  border: none;
  background: var(--surface);
  color: var(--text-muted);
  font-family: inherit;
  font-size: 13px;
  padding: 7px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.cat-pill.active {
  background: var(--brand);
  color: #fff;
  font-weight: 600;
}

/* 排序下拉：和胶囊同一行，窄屏允许整行换行 */
.sort-select {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text-muted);
  font-family: inherit;
  font-size: 13px;
  outline: none;
  cursor: pointer;
}
.sort-select:focus {
  border-color: var(--brand);
}

/* 状态提示 */
.error {
  padding: 24px 0;
  color: var(--price);
  font-size: 14px;
  text-align: center;
}
.empty {
  padding: 60px 0;
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
}

/* 商品网格：和首页一致 */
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

/* 收藏：圆形半透明白底，已收藏变红 */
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

/* 自定义分页条 */
.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 22px;
}
.page-btn {
  border: none;
  background: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 13px;
  padding: 9px 18px;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: var(--shadow);
  transition: color 0.2s, opacity 0.2s;
}
.page-btn:hover:not(:disabled) {
  color: var(--brand);
}
.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.page-info {
  font-size: 13px;
  color: var(--text-muted);
}

/* 手机：2 列网格，隐藏发布按钮 */
@media (max-width: 768px) {
  .list {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .publish-btn {
    display: none;
  }
}

/* 桌面：标题和卡片文字稍微放大 */
@media (min-width: 769px) {
  .page-head h1 {
    font-size: 24px;
  }
  .card-body h3 {
    font-size: 15px;
  }
  .price {
    font-size: 17px;
  }
}
</style>
