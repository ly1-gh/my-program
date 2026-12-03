<script setup>
import { ref } from 'vue'

const categories = ['数码', '书籍', '生活', '运动', '兴趣']

const goods = ref([
  { id: 1, title: '二手自行车', price: 180, desc: '骑了半年，九成新', img: '/images/bike.jpg', category: '运动', location: '东区 3 栋 201' },
  { id: 2, title: '英语四级真题', price: 15, desc: '做过三套，有笔记', img: '/images/books.jpg', category: '书籍', location: '图书馆南门' },
  { id: 3, title: '蓝牙耳机', price: 60, desc: '头戴式，九成新', img: '/images/headphones.jpg', category: '数码', location: '西区 6 栋 312' },
  { id: 4, title: '机械键盘', price: 120, desc: '青轴，手感好', img: '/images/keyboard.jpg', category: '数码', location: '东区 3 栋 205' },
  { id: 5, title: '瑜伽垫', price: 30, desc: '只用过几次', img: '/images/yoga.jpg', category: '运动', location: '西区 2 栋 108' },
  { id: 6, title: '保温杯', price: 20, desc: '全新未拆封', img: '/images/thermos.jpg', category: '生活', location: '北区食堂门口' },
])
</script>

<template>
  <div class="page">
    <section class="hero">
      <h1>校园二手，便宜又近</h1>
      <p>同校交易，当面自提。12 件好物在列表里，下面是精选。</p>
      <router-link class="cta" to="/list">去逛逛 →</router-link>
    </section>

    <div class="chips">
      <router-link class="chip" to="/list">全部</router-link>
      <router-link
        v-for="c in categories"
        :key="c"
        class="chip"
        :to="`/list?category=${c}`"
      >
        {{ c }}
      </router-link>
    </div>

    <div class="section-head">
      <h2>热门好物</h2>
      <router-link to="/list" class="more">查看全部</router-link>
    </div>

    <div class="list">
      <router-link class="card" v-for="item in goods" :key="item.id" :to="'/detail/' + item.id">
        <div class="cover-wrap">
          <img class="cover" :src="item.img" :alt="item.title" />
          <span class="tag">{{ item.category }}</span>
        </div>
        <div class="card-body">
          <h3>{{ item.title }}</h3>
          <p class="price">￥{{ item.price }}</p>
          <p class="desc">{{ item.desc }}</p>
          <p class="loc">📍 {{ item.location }}</p>
        </div>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.hero {
  background: linear-gradient(120deg, #79cfa6, #4ca97d);
  color: #fff;
  border-radius: 20px;
  padding: 48px 40px;
  margin-bottom: 22px;
}
.hero h1 {
  font-size: 34px;
  letter-spacing: 1px;
}
.hero p {
  margin: 12px 0 24px;
  opacity: 0.92;
  font-size: 15px;
}
.cta {
  display: inline-block;
  background: #fff;
  color: var(--brand-dark);
  font-weight: 600;
  padding: 10px 22px;
  border-radius: 10px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 26px;
}
.chip {
  background: #fff;
  border: 1px solid #dcefe3;
  color: #4b5563;
  font-size: 14px;
  padding: 7px 16px;
  border-radius: 999px;
  transition: all 0.2s;
}
.chip:hover {
  border-color: var(--brand);
  color: var(--brand-dark);
  background: var(--brand-soft);
}
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 16px;
}
.section-head h2 {
  font-size: 20px;
}
.more {
  color: var(--brand);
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
.card-body {
  padding: 14px 16px 18px;
}
.card-body h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 6px;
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
@media (max-width: 640px) {
  .hero {
    padding: 32px 22px;
    border-radius: 16px;
    margin-bottom: 20px;
  }
  .hero h1 {
    font-size: 26px;
  }
  .hero p {
    font-size: 14px;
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
}
</style>
