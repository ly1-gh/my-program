
<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import db from '../../db.json'

const goods = ref([])
const keyword = ref('')

onMounted(async () => {
  if (import.meta.env.DEV) {
    const res = await fetch('http://localhost:3000/goods')
    goods.value = await res.json()
  } else {
    goods.value = db.goods
  }
})
const filtered = computed(() =>
  goods.value.filter(item => item.title.includes(keyword.value))
  )
  const currentPage = ref(1)
  const pageSize = 4

const paged = computed(() =>
  filtered.value.slice(
    (currentPage.value - 1) * pageSize,
    currentPage.value * pageSize
    )
    )
    watch(keyword, () => {
  currentPage.value = 1
})
</script>
<template>
  <div class="page">
    <h1>校园二手交易</h1>
    <input v-model="keyword" placeholder="输入商品名搜索" />
    <div class="list">
      <router-link
        class="card"
        v-for="item in paged"
        :key="item.id"
        :to="'/detail/' + item.id"
      >
        <img class="cover" :src="item.img" :alt="item.title" />
        <h2>{{ item.title }}</h2>
        <p class="price">￥{{ item.price }}</p>
        <p class="desc">{{ item.desc }}</p>
      </router-link>
    </div>
    <el-pagination
      v-model:current-page="currentPage"
      :page-size="pageSize"
      :total="filtered.length"
      layout="prev, pager, next"
      class="pager"
    />
  </div>
</template>

<style scoped>
.page { padding: 24px; }
.list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}
.card {
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding: 16px;
  text-decoration: none;
  color: inherit;
}
.cover {
  width: 100%;
  height: 140px;
  object-fit: cover;
}
.card h2 { font-size: 16px; margin: 0 0 8px; }
.price { color: #e4393c; font-weight: bold; margin: 0 0 6px; }
.desc { color: #888; font-size: 13px; margin: 0; }
.pager { margin-top: 16px; justify-content: center; }
</style>
