<script setup>
import { ref } from 'vue'

const goods = ref([
  { id: 1, title: '二手自行车', price: 180, desc: '骑了半年，九成新', img: '/images/bike.jpg' },
  { id: 2, title: '英语四级真题', price: 15, desc: '做过三套，有笔记', img: '/images/books.jpg' },
  { id: 3, title: '蓝牙耳机', price: 60, desc: '头戴式，九成新', img: '/images/headphones.jpg' },
  { id: 4, title: '机械键盘', price: 120, desc: '青轴，手感好', img: '/images/keyboard.jpg' },
  { id: 5, title: '瑜伽垫', price: 30, desc: '只用过几次', img: '/images/yoga.jpg' },
  { id: 6, title: '保温杯', price: 20, desc: '全新未拆封', img: '/images/thermos.jpg' },
])
</script>

<template>
  <div class="page">
    <h1>校园二手交易</h1>
    <div class="list">
      <div class="card" v-for="item in goods" :key="item.id">
        <img class="cover" :src="item.img" :alt="item.title" />
        <h2>{{ item.title }}</h2>
        <p class="price">￥{{ item.price }}</p>
        <p class="desc">{{ item.desc }}</p>
        
      </div>
    </div>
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
}
.cover {
  width: 100%;
  height: 140px;
  object-fit: cover;
}
.card h2 { font-size: 16px; margin: 0 0 8px; }
.price { color: #e4393c; font-weight: bold; margin: 0 0 6px; }
.desc { color: #888; font-size: 13px; margin: 0; }
</style>