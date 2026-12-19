<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import db from '../../db.json'

const router = useRouter()

// 分类入口：名称用于跳转筛选，emoji 当图标
const categories = [
  { name: '数码', icon: '📱' },
  { name: '书籍', icon: '📚' },
  { name: '生活', icon: '🧺' },
  { name: '运动', icon: '🏀' },
  { name: '兴趣', icon: '🎸' },
]

// goods 只存前 8 条用来展示，total 是商品总数
const goods = ref([])
const total = ref(0)
const loading = ref(true)
const error = ref('')

// 搜索框只是个"假输入框"，点一下就跳列表页
function goList() {
  router.push('/list')
}

onMounted(async () => {
  if (import.meta.env.DEV) {
    // 开发环境：从本地后端拿全部商品，再截前 8 条展示
    try {
      const res = await fetch('http://localhost:8080/goods')
      if (!res.ok) throw new Error('接口返回异常')
      const data = await res.json()
      goods.value = data.slice(0, 8)
      total.value = data.length
    } catch {
      error.value = '加载失败，请确认本地后端（8080）已启动'
    } finally {
      loading.value = false
    }
  } else {
    // 生产环境：直接用打包进来的 db.json，前端不依赖后端
    goods.value = db.goods.slice(0, 8)
    total.value = db.goods.length
    loading.value = false
  }
})
</script>

<template>
  <div class="page">
    <!-- 假搜索框：整块可点，点了去列表页 -->
    <div class="search" @click="goList">
      <span class="search-icon">🔍</span>
      <span>搜索好物，如：自行车</span>
    </div>

    <!-- 渐变横幅 -->
    <section class="hero">
      <h1>校园二手，便宜又近</h1>
      <p>同校交易，当面自提 · 共 {{ total }} 件好物</p>
      <router-link class="cta" to="/list">去逛逛 →</router-link>
    </section>

    <!-- 分类入口：5 列等宽 -->
    <div class="cats">
      <router-link
        v-for="c in categories"
        :key="c.name"
        class="cat"
        :to="{ path: '/list', query: { category: c.name } }"
      >
        <span class="cat-icon">{{ c.icon }}</span>
        <span class="cat-name">{{ c.name }}</span>
      </router-link>
    </div>

    <!-- 热门好物标题行 -->
    <div class="section-head">
      <h2>热门好物</h2>
      <router-link to="/list" class="more">查看全部 →</router-link>
    </div>

    <!-- 三种占位：加载中 / 失败 / 没数据 -->
    <p v-if="loading" class="status">加载中…</p>
    <p v-else-if="error" class="status">{{ error }}</p>
    <p v-else-if="!goods.length" class="status">还没有商品，去发布第一件吧</p>

    <!-- 商品网格 -->
    <div v-else class="goods-grid">
      <router-link
        v-for="item in goods"
        :key="item.id"
        class="card"
        :to="'/detail/' + item.id"
      >
        <div class="cover-wrap">
          <img class="cover" :src="item.img" :alt="item.title" />
          <span class="tag">{{ item.category }}</span>
        </div>
        <div class="card-body">
          <h3>{{ item.title }}</h3>
          <p class="desc">{{ item.desc }}</p>
          <div class="card-foot">
            <span class="price">￥{{ item.price }}</span>
            <span class="loc">📍{{ item.location }}</span>
          </div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
/* 搜索框：浅色胶囊，纯展示，点击跳列表 */
.search {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 10px 14px;
  margin-bottom: 14px;
  color: var(--text-muted);
  font-size: 14px;
  cursor: pointer;
}
.search-icon {
  font-size: 14px;
}

/* 渐变横幅 */
.hero {
  background: linear-gradient(135deg, #2e9e6b, #3fbfa8);
  color: #fff;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 18px;
}
.hero h1 {
  font-size: 22px;
  letter-spacing: 0.5px;
}
.hero p {
  margin: 6px 0 16px;
  font-size: 13px;
  opacity: 0.9;
}
.cta {
  display: inline-block;
  background: #fff;
  color: var(--brand-dark);
  font-weight: 600;
  font-size: 14px;
  padding: 8px 18px;
  border-radius: 999px;
}

/* 分类：5 列等宽，圆形浅底 + emoji + 文字 */
.cats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-bottom: 22px;
}
.cat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.cat-icon {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--brand-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: transform 0.2s;
}
.cat:hover .cat-icon {
  transform: translateY(-2px);
}
.cat-name {
  font-size: 12px;
  color: var(--text-muted);
}

/* 标题行 */
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}
.section-head h2 {
  font-size: 17px;
  font-weight: 700;
}
.more {
  font-size: 13px;
  color: var(--brand);
}

/* 商品网格：桌面按 220px 自适应列数，手机在下面媒体查询里固定 2 列 */
.goods-grid {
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

/* 图片区：固定 4:3，角标压在左上角 */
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

/* 卡片文字区：标题/描述都只显示一行，超出省略 */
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

/* 加载中 / 失败 / 空数据的居中灰字 */
.status {
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
  padding: 40px 0;
}

/* 手机：固定 2 列，间距收紧 */
@media (max-width: 768px) {
  .goods-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}

/* 桌面：标题、价格稍微放大一点 */
@media (min-width: 769px) {
  .hero h1 {
    font-size: 26px;
  }
  .card-body h3 {
    font-size: 15px;
  }
  .price {
    font-size: 17px;
  }
}
</style>
