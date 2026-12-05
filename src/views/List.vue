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
      const res = await fetch('http://localhost:3000/goods')
      if (!res.ok) throw new Error('接口返回异常')
      goods.value = await res.json()
    } catch {
      loadError.value = '接口连接失败，请确认本地 3000 端口已经启动'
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
    <div class="page-head">
      <div>
        <h1>全部商品</h1>
        <p class="sub">共 {{ filtered.length }} 件 · 你想要 {{ favorites.length }} 件</p>
      </div>
      <router-link class="publish-btn" to="/publish">+ 发布商品</router-link>
    </div>

    <div class="toolbar">
      <input v-model="keyword" class="search" placeholder="搜索商品名称" />
      <select v-model="category" class="select">
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
      <select v-model="sort" class="select">
        <option value="default">默认排序</option>
        <option value="asc">价格从低到高</option>
        <option value="desc">价格从高到低</option>
      </select>
    </div>

    <p v-if="loadError" class="error">{{ loadError }}</p>

    <p v-else-if="filtered.length === 0" class="empty">没有找到相关商品，换个关键词或分类试试。</p>

    <div v-else class="list">
      <router-link class="card" v-for="item in paged" :key="item.id" :to="'/detail/' + item.id">
        <div class="cover-wrap">
          <img class="cover" :src="item.img" :alt="item.title" />
          <span class="tag">{{ item.category || '其他' }}</span>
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
          <p class="price">￥{{ item.price }}</p>
          <p class="desc">{{ item.desc }}</p>
          <p class="loc">📍 {{ item.location || '校内自提' }}</p>
        </div>
      </router-link>
    </div>

    <el-pagination
      v-if="!loadError && filtered.length > pageSize"
      v-model:current-page="currentPage"
      :page-size="pageSize"
      :total="filtered.length"
      layout="prev, pager, next"
      class="pager"
    />
  </div>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}
.page-head h1 {
  font-size: 26px;
  margin-bottom: 6px;
}
.sub {
  color: #8a94a0;
  font-size: 14px;
}
.publish-btn {
  background: var(--brand);
  color: #fff;
  padding: 10px 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}
.publish-btn:hover {
  background: var(--brand-dark);
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}
.search,
.select {
  height: 40px;
  border: 1px solid #dfe4ea;
  border-radius: 10px;
  padding: 0 12px;
  font-size: 14px;
  background: #fff;
  color: #1f2937;
  outline: none;
}
.search {
  flex: 1;
  min-width: 200px;
}
.search:focus,
.select:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(82, 183, 136, 0.16);
}
.empty {
  padding: 60px 0;
  text-align: center;
  color: #8a94a0;
}
.error {
  padding: 24px 0;
  color: #c0392b;
  font-size: 14px;
}
.list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}
.card {
  background: #fff;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06);
  transition: transform 0.2s, box-shadow 0.2s;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 24px rgba(63, 154, 111, 0.16);
}
.cover-wrap {
  position: relative;
}
.cover {
  display: block;
  width: 100%;
  height: 160px;
  object-fit: cover;
}
.tag {
  position: absolute;
  left: 10px;
  top: 10px;
  background: rgba(63, 154, 111, 0.92);
  color: #fff;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 999px;
}
.fav {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #8a94a0;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s, color 0.15s;
}
.fav:hover {
  transform: scale(1.1);
}
.fav.on {
  color: var(--price);
}
.card-body {
  padding: 14px 16px 18px;
}
.card-body h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 6px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.price {
  color: var(--price);
  font-weight: 700;
  font-size: 17px;
  margin-bottom: 6px;
}
.desc {
  color: #8a94a0;
  font-size: 13px;
  margin-bottom: 4px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.loc {
  color: #9aa5af;
  font-size: 12px;
}
.pager {
  margin-top: 24px;
  justify-content: center;
}
@media (max-width: 640px) {
  .page-head {
    flex-wrap: wrap;
    align-items: center;
  }
  .page-head h1 {
    font-size: 22px;
  }
  .publish-btn {
    padding: 8px 14px;
  }
  .toolbar {
    gap: 8px;
  }
  .search {
    flex: 1 1 100%;
    min-width: 0;
  }
  .select {
    flex: 1;
    min-width: 0;
  }
  .list {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .cover {
    height: 112px;
  }
  .card-body {
    padding: 10px 12px 14px;
  }
  .card-body h3 {
    font-size: 14px;
  }
  .price {
    font-size: 15px;
  }
  .desc {
    font-size: 12px;
  }
  .loc {
    font-size: 11px;
  }
  .fav {
    width: 26px;
    height: 26px;
    font-size: 14px;
  }
}
</style>
