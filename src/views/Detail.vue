<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import db from '../../db.json'
import { getLocalGoods, getFavorites, toggleFavorite } from '../utils/storage'
import { platformContact } from '../config'

const route = useRoute()
const router = useRouter()

const item = ref(null)
const favorites = ref(getFavorites())
const loading = ref(true)
const loadError = ref('')

onMounted(async () => {
  if (import.meta.env.DEV) {
    try {
      const res = await fetch(`http://localhost:8080/goods/${route.params.id}`)
      // 404 也走 res.ok 为 false，此时 item 保持 null，页面显示"不存在"
      item.value = res.ok ? await res.json() : null
    } catch {
      loadError.value = '加载失败，请确认本地后端（8080）已启动'
    } finally {
      loading.value = false
    }
  } else {
    // 生产环境逻辑保持原样：本地发布 + db 里找
    const all = [...getLocalGoods(), ...db.goods]
    item.value = all.find(g => String(g.id) === route.params.id) || null
    loading.value = false
  }
})

const isFav = computed(() =>
  item.value ? favorites.value.includes(String(item.value.id)) : false
)

function fav() {
  if (item.value) favorites.value = toggleFavorite(item.value.id)
}

function formatPhone(value) {
  return value ? value.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3') : ''
}

// 返回：有历史记录就后退，直接打开详情页时退回列表
function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/list')
}
</script>

<template>
  <div class="page detail-page">
    <button class="back-btn" type="button" @click="goBack">← 返回</button>

    <!-- 加载中 -->
    <p v-if="loading" class="status">加载中…</p>

    <!-- 加载失败 -->
    <div v-else-if="loadError" class="status-block">
      <p class="error-text">{{ loadError }}</p>
      <router-link class="to-list" to="/list">返回列表</router-link>
    </div>

    <!-- 商品不存在（含 404） -->
    <div v-else-if="!item" class="status-block">
      <p class="status">商品不存在或已被删除。</p>
      <router-link class="to-list" to="/list">返回列表</router-link>
    </div>

    <!-- 详情主体 -->
    <div v-else class="detail-main">
      <!-- 左：大图 -->
      <div class="media">
        <img :src="item.img" :alt="item.title" />
      </div>

      <!-- 右：信息 -->
      <div class="info">
        <span class="tag">{{ item.category || '其他' }}</span>
        <h1>{{ item.title }}</h1>
        <p class="price">￥{{ item.price }}</p>

        <div class="desc-card">{{ item.desc }}</div>

        <div class="info-card">
          <div class="info-row">
            <span class="info-label">📍 交易地点</span>
            <span class="info-value">{{ item.location || '校内自提' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">📞 发布人电话</span>
            <a
              v-if="item.phone"
              class="info-value link"
              :href="'tel:' + item.phone"
            >{{ formatPhone(item.phone) }}</a>
            <span v-else class="info-value muted">站内联系</span>
          </div>
          <div class="info-row">
            <span class="info-label">☎️ 平台电话</span>
            <a class="info-value link" :href="'tel:' + platformContact.phone">
              {{ platformContact.phoneDisplay }}
            </a>
          </div>
          <div class="info-row">
            <span class="info-label">🏠 平台地址</span>
            <span class="info-value">{{ platformContact.location }}</span>
          </div>
        </div>

        <div class="action-bar">
          <button type="button" class="fav-btn" :class="{ on: isFav }" @click="fav">
            {{ isFav ? '♥ 已想要' : '♡ 想要' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 返回按钮：胶囊小按钮 */
.back-btn {
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-muted);
  font-family: inherit;
  font-size: 13px;
  padding: 7px 14px;
  border-radius: 999px;
  cursor: pointer;
  width: auto;
  margin-bottom: 14px;
}
.back-btn:hover {
  color: var(--brand);
  border-color: var(--brand);
}

/* 状态提示 */
.status {
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
  padding: 60px 0;
}
.status-block {
  text-align: center;
  padding: 50px 0;
}
/* 在状态块里的 .status 不用再撑那么大间距 */
.status-block .status {
  padding: 0 0 16px;
}
.error-text {
  color: var(--price);
  font-size: 14px;
  margin-bottom: 16px;
}
.to-list {
  display: inline-block;
  background: var(--brand);
  color: #fff;
  font-size: 13px;
  padding: 9px 18px;
  border-radius: 999px;
}
.to-list:hover {
  background: var(--brand-dark);
}

/* 主体：桌面左右两栏 */
.detail-main {
  display: flex;
  gap: 28px;
  align-items: flex-start;
}
.media {
  flex: 0 0 420px;
  max-width: 100%;
}
.media img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: var(--radius);
  background: var(--surface-muted);
}

.info {
  flex: 1;
  min-width: 0;
}
.tag {
  display: inline-block;
  background: var(--brand-soft);
  color: var(--brand-dark);
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 6px;
  margin-bottom: 12px;
}
.info h1 {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 10px;
}
.price {
  color: var(--price);
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 14px;
}

/* 描述卡片 */
.desc-card {
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 14px 16px;
  margin-bottom: 14px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-muted);
}

/* 信息卡片：4 行，行间细分隔线，最后一行没有下边线 */
.info-card {
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 4px 16px;
  margin-bottom: 16px;
}
.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  font-size: 13px;
}
.info-row + .info-row {
  border-top: 1px solid var(--border);
}
.info-label {
  color: var(--text-muted);
  flex-shrink: 0;
}
.info-value {
  color: var(--text);
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.info-value.link {
  color: var(--brand-dark);
  font-weight: 600;
}
.info-value.muted {
  color: var(--text-muted);
}

/* 操作栏：默认（桌面）就是普通一排按钮 */
.action-bar {
  display: flex;
  gap: 10px;
}
.fav-btn {
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 24px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  background: var(--surface);
  border: 1px solid var(--brand);
  color: var(--brand);
}
.fav-btn.on {
  background: #fdece7;
  border-color: #f2b8a5;
  color: var(--price);
}

/* 手机：单列 + 底部固定操作栏 */
@media (max-width: 768px) {
  .detail-page {
    /* 给固定操作栏让位 */
    padding-bottom: 90px;
  }
  .detail-main {
    flex-direction: column;
    gap: 14px;
    /* 竖排时让子元素撑满宽度（否则 align-items: flex-start 会把卡片缩成内容宽度） */
    align-items: stretch;
  }
  .media {
    flex: none;
    width: 100%;
  }
  .action-bar {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 480px;
    display: flex;
    gap: 10px;
    padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
    background: var(--surface);
    border-top: 1px solid var(--border);
    z-index: 50;
  }
  .action-bar .fav-btn {
    flex: 1;
    width: auto;
    height: 44px;
    padding: 0;
  }
}

/* 桌面：标题和价格稍微放大 */
@media (min-width: 769px) {
  .info h1 {
    font-size: 24px;
  }
  .price {
    font-size: 28px;
  }
}
</style>
