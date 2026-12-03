<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import db from '../../db.json'

const route = useRoute()
const item = ref(null)

onMounted(async () => {
  if (import.meta.env.DEV) {
    const res = await fetch(`http://localhost:3000/goods/${route.params.id}`)
    item.value = await res.json()
  } else {
    item.value = db.goods.find(g => String(g.id) === route.params.id) || null
  }
})
</script>

<template>
  <div class="page">
    <router-link to="/list">← 返回列表</router-link>

    <div v-if="item" class="detail">
      <img :src="item.img" :alt="item.title" />
      <h1>{{ item.title }}</h1>
      <p class="price">￥{{ item.price }}</p>
      <p class="desc">{{ item.desc }}</p>
    </div>
  </div>
</template>

<style scoped>
.page { padding: 24px; }
.detail { margin-top: 16px; }
.detail img { width: 320px; max-width: 100%; border-radius: 8px; }
.detail h1 { font-size: 28px; margin: 16px 0 8px; }
.detail .price { color: #e4393c; font-size: 20px; font-weight: bold; }
.detail .desc { color: #666; margin-top: 8px; }
</style>