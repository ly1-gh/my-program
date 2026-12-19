<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import db from '../../db.json'

const router = useRouter()

// 分类（跳转筛选 + 首页分类入口用）
const categories = ['数码', '书籍', '生活', '运动', '兴趣']

const allGoods = ref([])
const loading = ref(true)
const error = ref('')

// 首页只展示前 4 件（每日好物），总数和分类数量用全部数据算
const goods = computed(() => allGoods.value.slice(0, 4))
const total = computed(() => allGoods.value.length)

const catCounts = computed(() => {
  const map = {}
  categories.forEach(c => (map[c] = 0))
  for (const g of allGoods.value) {
    if (map[g.category] !== undefined) map[g.category]++
  }
  return map
})

onMounted(async () => {
  if (import.meta.env.DEV) {
    // 开发环境：从本地后端拿全部商品
    try {
      const res = await fetch('http://localhost:8080/goods')
      if (!res.ok) throw new Error('接口返回异常')
      allGoods.value = await res.json()
    } catch {
      error.value = '摊位还没搭好：请确认本地后端（8080）已启动'
    } finally {
      loading.value = false
    }
  } else {
    // 生产环境：直接用打包进来的 db.json
    allGoods.value = db.goods
    loading.value = false
  }
})

// 搜索框：点一下去列表页搜
function goList() {
  router.push('/list')
}

// 分类贴纸的"随手贴歪"角度，按顺序固定，避免每次渲染乱跳
const tilts = [-3, 2, -1.5, 3, -2]
function stickerStyle(i) {
  return { transform: `rotate(${tilts[i % tilts.length]}deg)` }
}

// 今日捡漏：从全部商品里随机抽一件，弹窗展示
const lucky = ref(null)
const showLucky = ref(false)
function pickLucky() {
  const list = allGoods.value
  if (!list.length) return
  let next = list[Math.floor(Math.random() * list.length)]
  // 连着抽到同一件没意思，换下一件
  if (list.length > 1 && lucky.value && next.id === lucky.value.id) {
    next = list[(list.indexOf(next) + 1) % list.length]
  }
  lucky.value = next
  showLucky.value = true
}
</script>

<template>
  <div class="page home-page">
    <!-- 搜索框：安静的圆角条，点了去列表页 -->
    <div class="search-box" role="button" tabindex="0" @click="goList" @keyup.enter="goList">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <span>搜索商品，如：自行车、台灯</span>
    </div>

    <!-- 招牌海报：平正、紧凑，只留一个红色印章当手作感 -->
    <section class="poster">
      <span class="poster-stamp" aria-hidden="true">同校<br />面交</span>

      <h1>旧物换新主<span class="dot">。</span></h1>
      <p class="poster-sub">毕业清仓 · 宿舍吃灰的 · 换个主人接着用</p>
      <p class="poster-meta">摊位上现在有 <b>{{ total }}</b> 件好物</p>

      <div class="poster-actions">
        <router-link class="btn-main" to="/list">去逛逛 <span>→</span></router-link>
        <button
          class="btn-lucky"
          type="button"
          :disabled="loading || !allGoods.length"
          @click="pickLucky"
        >
          今日捡漏
        </button>
      </div>
    </section>

    <!-- 分类入口：微微贴歪的虚线贴纸，分散排满一行 -->
    <div class="cats">
      <router-link
        v-for="(c, i) in categories"
        :key="c"
        class="cat-chip"
        :class="'tone-' + i"
        :style="stickerStyle(i)"
        :to="{ path: '/list', query: { category: c } }"
      >
        <span class="cat-name">{{ c }}</span>
        <span class="cat-count">{{ catCounts[c] }} 件</span>
      </router-link>
    </div>

    <!-- 货架标题 -->
    <div class="shelf-head">
      <h2>每日好物</h2>
      <router-link to="/list" class="more">查看全部 →</router-link>
    </div>

    <p v-if="loading" class="status">正在支摊…</p>
    <p v-else-if="error" class="status">{{ error }}</p>
    <p v-else-if="!goods.length" class="status">摊位还是空的，来摆第一件吧。</p>

    <!-- 商品卡片：干净卡片 + 一个黄色价签当唯一彩色点缀 -->
    <div v-else class="stall-grid">
      <router-link
        v-for="item in goods"
        :key="item.id"
        class="item-card"
        :to="'/detail/' + item.id"
      >
        <div class="photo">
          <img :src="item.img" :alt="item.title" />
          <span class="cat-badge">{{ item.category || '其他' }}</span>
        </div>
        <div class="item-info">
          <h3>{{ item.title }}</h3>
          <p class="desc">{{ item.desc }}</p>
          <div class="item-foot">
            <span class="pickup">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
                <circle cx="12" cy="10" r="2.4" />
              </svg>
              <span>{{ item.location || '校内自提' }}</span>
            </span>
            <span class="price-tag">￥{{ item.price }}</span>
          </div>
        </div>
      </router-link>
    </div>

    <!-- 今日捡漏弹窗 -->
    <div v-if="showLucky && lucky" class="lucky-mask" @click.self="showLucky = false">
      <div class="lucky-card">
        <p class="lucky-kicker">今日捡漏 · 手气不错</p>
        <img class="lucky-img" :src="lucky.img" :alt="lucky.title" />
        <h3>{{ lucky.title }}</h3>
        <p class="lucky-price">￥{{ lucky.price }}</p>
        <p class="lucky-desc">{{ lucky.desc }} · 自提 {{ lucky.location || '校内自提' }}</p>
        <div class="lucky-actions">
          <button type="button" class="lucky-again" @click="pickLucky">再抽一件</button>
          <router-link
            class="lucky-go"
            :to="'/detail/' + lucky.id"
            @click="showLucky = false"
          >
            就要它 →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  --serif: 'Songti SC', 'STSong', 'SimSun', 'Noto Serif SC', serif;
}

/* ---------- 搜索框 ---------- */
.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 14px;
  margin-bottom: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.2s;
}
.search-box:hover,
.search-box:focus-visible {
  border-color: var(--brand);
  outline: none;
}
.search-box svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  color: var(--text-muted);
}

/* ---------- 招牌海报 ---------- */
.poster {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 20px 18px 18px;
  margin-bottom: 16px;
  box-shadow: 0 6px 18px rgba(90, 66, 31, 0.1);
}
.poster-stamp {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 46px;
  height: 46px;
  border: 1.5px solid var(--price);
  border-radius: 50%;
  color: var(--price);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.25;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  transform: rotate(8deg);
  box-shadow: inset 0 0 0 2px var(--surface), inset 0 0 0 3px var(--price);
  opacity: 0.85;
}
.poster h1 {
  font-family: var(--serif);
  font-size: 28px;
  font-weight: 900;
  letter-spacing: 1.5px;
  line-height: 1.2;
  padding-right: 56px;
}
.poster h1 .dot {
  color: var(--price);
}
.poster-sub {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-muted);
}
.poster-meta {
  margin: 10px 0 14px;
  font-size: 12px;
  color: var(--text-muted);
}
.poster-meta b {
  font-size: 18px;
  font-weight: 800;
  color: var(--price);
  margin: 0 2px;
}
.poster-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.btn-main,
.btn-lucky {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 38px;
  padding: 0 18px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, transform 0.15s;
}
.btn-main {
  background: var(--brand);
  color: #fffaf0;
}
.btn-main:hover {
  background: var(--brand-dark);
}
.btn-lucky {
  background: var(--tag);
  color: var(--text);
}
.btn-lucky:hover:not(:disabled) {
  filter: brightness(0.96);
}
.btn-main:active,
.btn-lucky:not(:disabled):active {
  transform: translateY(1px);
}
.btn-lucky:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* ---------- 分类入口：微微贴歪的虚线贴纸，一行 5 个分散排满 ---------- */
.cats {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 24px;
  padding: 4px 2px 2px;
}
.cat-chip {
  flex: 1 1 0;
  min-width: 0;
  max-width: 170px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding: 8px 4px 7px;
  border: 1.5px dashed rgba(44, 36, 28, 0.5);
  border-radius: 4px;
  box-shadow: 2px 2px 0 rgba(44, 36, 28, 0.6);
  transition: transform 0.18s, box-shadow 0.18s;
}
.cat-chip:hover {
  transform: rotate(0deg) translateY(-2px) !important;
  box-shadow: 3px 4px 0 rgba(44, 36, 28, 0.65);
}
.cat-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.3;
}
.cat-count {
  font-size: 10px;
  color: rgba(44, 36, 28, 0.62);
}
/* 贴纸底色：五个柔和的纸色，不是高饱和荧光色 */
.tone-0 {
  background: #f4d476;
}
.tone-1 {
  background: #f0c4a6;
}
.tone-2 {
  background: #cfe0c3;
}
.tone-3 {
  background: #f0c9bd;
}
.tone-4 {
  background: #e9dcb4;
}

/* ---------- 货架标题 ---------- */
.shelf-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}
.shelf-head h2 {
  font-family: var(--serif);
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.5px;
}
.more {
  font-size: 13px;
  color: var(--brand);
  font-weight: 600;
  white-space: nowrap;
}

/* ---------- 商品卡片 ---------- */
.stall-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 18px;
}
.item-card {
  display: block;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--shadow);
  transition: transform 0.18s, box-shadow 0.18s;
}
.item-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(90, 66, 31, 0.15);
}
.photo {
  position: relative;
}
.photo img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
.cat-badge {
  position: absolute;
  left: 10px;
  top: 10px;
  font-size: 11px;
  font-weight: 600;
  color: var(--brand-dark);
  background: rgba(255, 250, 240, 0.92);
  border-radius: 6px;
  padding: 2px 8px;
}
.item-info {
  padding: 10px 12px 12px;
}
.item-info h3 {
  font-family: var(--serif);
  font-size: 15px;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.desc {
  margin: 4px 0 10px;
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.item-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.pickup {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  min-width: 0;
  font-size: 11px;
  color: var(--text-muted);
}
.pickup svg {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  color: var(--price);
}
.pickup span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* 价签：全页唯一的高饱和彩色块 */
.price-tag {
  flex-shrink: 0;
  background: var(--tag);
  color: var(--price);
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  padding: 4px 8px 3px;
  border-radius: 6px;
}

/* ---------- 状态文字 ---------- */
.status {
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  padding: 40px 0;
}

/* ---------- 今日捡漏弹窗 ---------- */
.lucky-mask {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(44, 36, 28, 0.45);
}
.lucky-card {
  width: 300px;
  max-width: 100%;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 18px 16px 16px;
  text-align: center;
  box-shadow: 0 16px 40px rgba(44, 36, 28, 0.25);
  animation: lucky-pop 0.2s ease-out;
}
@keyframes lucky-pop {
  from {
    opacity: 0;
    transform: scale(0.94);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.lucky-kicker {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--price);
}
.lucky-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 10px;
  background: var(--surface-muted);
}
.lucky-card h3 {
  font-family: var(--serif);
  font-size: 19px;
  font-weight: 900;
  margin: 12px 0 2px;
}
.lucky-price {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 800;
  color: var(--price);
}
.lucky-desc {
  margin: 0 0 14px;
  font-size: 12px;
  color: var(--text-muted);
}
.lucky-actions {
  display: flex;
  gap: 8px;
}
.lucky-again,
.lucky-go {
  flex: 1;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.15s, background 0.2s;
}
.lucky-again {
  background: var(--tag);
  color: var(--text);
}
.lucky-again:hover {
  filter: brightness(0.96);
}
.lucky-go {
  background: var(--brand);
  color: #fffaf0;
}
.lucky-go:hover {
  background: var(--brand-dark);
}

/* ---------- 手机：2 列 ---------- */
@media (max-width: 768px) {
  .poster h1 {
    font-size: 25px;
  }
  .stall-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .item-info {
    padding: 10px 10px 10px;
  }
  .item-info h3 {
    font-size: 14px;
  }
  .price-tag {
    font-size: 13px;
    padding: 3px 6px 2px;
  }
}

/* ---------- 桌面：稍微放大 ---------- */
@media (min-width: 769px) {
  .poster {
    padding: 26px 28px 22px;
  }
  .poster h1 {
    font-size: 36px;
  }
  .poster-stamp {
    width: 52px;
    height: 52px;
    font-size: 12px;
    top: 18px;
    right: 20px;
  }
  .poster-sub {
    font-size: 14px;
  }
  .poster-meta {
    font-size: 13px;
    margin: 10px 0 16px;
  }
  .poster-meta b {
    font-size: 20px;
  }
  .btn-main,
  .btn-lucky {
    height: 40px;
    padding: 0 22px;
  }
  .stall-grid {
    gap: 20px;
  }
  .item-info h3 {
    font-size: 16px;
  }
}
</style>
