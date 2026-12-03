<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import db from '../../db.json'
import { getLocalGoods, getFavorites, toggleFavorite } from '../utils/storage'
import { platformContact } from '../config'

const route = useRoute()
const item = ref(null)
const favorites = ref(getFavorites())

onMounted(async () => {
  if (import.meta.env.DEV) {
    const res = await fetch(`http://localhost:3000/goods/${route.params.id}`)
    item.value = await res.json()
  } else {
    const all = [...getLocalGoods(), ...db.goods]
    item.value = all.find(g => String(g.id) === route.params.id) || null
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
</script>

<template>
  <div class="page">
    <router-link to="/list" class="back">← 返回列表</router-link>

    <div v-if="item" class="detail">
      <div class="media">
        <img :src="item.img" :alt="item.title" />
      </div>
      <div class="info">
        <span class="tag">{{ item.category || '其他' }}</span>
        <h1>{{ item.title }}</h1>
        <p class="price">￥{{ item.price }}</p>
        <p class="desc">{{ item.desc }}</p>

        <div class="contact">
          <h3>联系方式</h3>
          <p>
            <span>发布人电话</span>
            <a v-if="item.phone" :href="'tel:' + item.phone">{{ formatPhone(item.phone) }}</a>
            <em v-else>站内联系</em>
          </p>
          <p>
            <span>交易地点</span>
            <b>{{ item.location || '校内自提' }}</b>
          </p>
          <p>
            <span>平台电话</span>
            <a :href="'tel:' + platformContact.phone">{{ platformContact.phoneDisplay }}</a>
          </p>
          <p>
            <span>平台地址</span>
            <b>{{ platformContact.location }}</b>
          </p>
        </div>

        <button type="button" class="fav-btn" :class="{ on: isFav }" @click="fav">
          {{ isFav ? '♥ 已想要' : '♡ 我想要' }}
        </button>
      </div>
    </div>

    <p v-else class="empty">商品不存在或已被删除。</p>
  </div>
</template>

<style scoped>
.back {
  display: inline-block;
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 20px;
}
.back:hover {
  color: var(--brand);
}
.detail {
  display: flex;
  gap: 32px;
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06);
}
.media {
  flex: 0 0 420px;
  max-width: 100%;
}
.media img {
  width: 100%;
  height: 320px;
  object-fit: cover;
  border-radius: 12px;
  background: #eef5f0;
}
.info {
  flex: 1;
  padding-top: 6px;
}
.tag {
  display: inline-block;
  background: var(--brand-soft);
  color: var(--brand-dark);
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 12px;
}
.info h1 {
  font-size: 26px;
  margin-bottom: 12px;
}
.price {
  color: var(--price);
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 16px;
}
.desc {
  color: #6b7280;
  font-size: 15px;
  line-height: 1.7;
  margin-bottom: 22px;
}
.contact {
  background: var(--brand-soft);
  border-radius: 12px;
  padding: 16px 18px;
  margin-bottom: 24px;
}
.contact h3 {
  font-size: 14px;
  color: var(--brand-dark);
  margin-bottom: 10px;
}
.contact p {
  font-size: 14px;
  color: #4b5563;
  margin: 6px 0;
}
.contact span {
  display: inline-block;
  width: 76px;
  color: #8a94a0;
}
.contact a {
  color: var(--brand-dark);
  font-weight: 600;
}
.contact b {
  font-weight: 500;
}
.contact em {
  font-style: normal;
  color: #8a94a0;
}
.fav-btn {
  border: 1px solid #dfe4ea;
  background: #fff;
  color: #4b5563;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;
}
.fav-btn:hover {
  border-color: var(--brand);
  color: var(--brand-dark);
}
.fav-btn.on {
  background: #fff3ef;
  border-color: #f2b8a5;
  color: var(--price);
}
.empty {
  padding: 80px 0;
  text-align: center;
  color: #8a94a0;
}
@media (max-width: 760px) {
  .detail {
    flex-direction: column;
  }
  .media {
    flex: none;
  }
  .media img {
    height: 240px;
  }
}
</style>
