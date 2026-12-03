<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { addLocalGood } from '../utils/storage'

const router = useRouter()
const title = ref('')
const price = ref('')
const desc = ref('')
const category = ref('数码')
const phone = ref('')
const location = ref('')
const image = ref('')
const error = ref('')
const submitting = ref(false)

const categories = ['数码', '书籍', '生活', '运动', '兴趣', '其他']

function pickFile(event) {
  const file = event.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      const max = 600
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      image.value = canvas.toDataURL('image/jpeg', 0.8)
    }
    img.src = reader.result
  }
  reader.readAsDataURL(file)
}

async function submit() {
  error.value = ''
  if (!title.value.trim()) {
    error.value = '请填写商品名称'
    return
  }
  if (!price.value || Number(price.value) <= 0) {
    error.value = '请填写正确的价格'
    return
  }
  if (phone.value && !/^1\d{10}$/.test(phone.value.trim())) {
    error.value = '手机号格式不对，应为 11 位数字'
    return
  }

  submitting.value = true
  const payload = {
    title: title.value.trim(),
    price: Number(price.value),
    desc: desc.value.trim() || '暂无描述',
    category: category.value,
    phone: phone.value.trim(),
    location: location.value.trim() || '校内自提',
    img: image.value || '/images/placeholder.svg',
  }

  try {
    if (import.meta.env.DEV) {
      const res = await fetch('http://localhost:3000/goods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('发布失败')
    } else {
      addLocalGood({ ...payload, id: String(Date.now()) })
    }
    router.push('/list')
  } catch {
    error.value = '发布失败，请确认本地接口（3000 端口）已经启动'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page">
    <h1>发布商品</h1>
    <p class="tip">
      联系电话和地址会显示在商品详情页。线上演示版没有后端，新商品只保存在你当前浏览器里；本地开发时会写入 json-server。
    </p>

    <form class="form" @submit.prevent="submit">
      <label class="field">
        <span>商品名称</span>
        <input v-model="title" placeholder="例如：宿舍台灯" />
      </label>

      <div class="row">
        <label class="field">
          <span>价格（元）</span>
          <input v-model="price" type="number" min="1" placeholder="20" />
        </label>
        <label class="field">
          <span>分类</span>
          <select v-model="category">
            <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
          </select>
        </label>
      </div>

      <div class="row">
        <label class="field">
          <span>联系电话</span>
          <input v-model="phone" type="tel" placeholder="13800000000" />
        </label>
        <label class="field">
          <span>交易地点</span>
          <input v-model="location" placeholder="例如：东区 3 栋 201" />
        </label>
      </div>

      <label class="field">
        <span>描述</span>
        <textarea v-model="desc" rows="3" placeholder="成色、使用时长、交易方式"></textarea>
      </label>

      <label class="field">
        <span>商品图片（可选，会自动压缩）</span>
        <input type="file" accept="image/*" @change="pickFile" />
      </label>

      <img v-if="image" :src="image" class="preview" alt="预览" />

      <p v-if="error" class="error">{{ error }}</p>

      <button class="submit" type="submit" :disabled="submitting">
        {{ submitting ? '发布中…' : '发布商品' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
h1 {
  font-size: 26px;
  margin-bottom: 8px;
}
.tip {
  color: #8a94a0;
  font-size: 14px;
  margin-bottom: 24px;
  line-height: 1.6;
}
.form {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06);
  max-width: 640px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}
.field > span {
  font-size: 14px;
  color: #4b5563;
}
.field input,
.field select,
.field textarea {
  border: 1px solid #dfe4ea;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  background: #fff;
  color: #1f2937;
}
.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(82, 183, 136, 0.16);
}
.row {
  display: flex;
  gap: 16px;
}
.row .field {
  flex: 1;
}
.preview {
  display: block;
  width: 240px;
  max-width: 100%;
  border-radius: 12px;
  margin-bottom: 18px;
  object-fit: cover;
}
.error {
  color: var(--price);
  font-size: 14px;
  margin-bottom: 14px;
}
.submit {
  border: none;
  background: var(--brand);
  color: #fff;
  padding: 11px 26px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.submit:hover {
  background: var(--brand-dark);
}
.submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
@media (max-width: 640px) {
  .form {
    padding: 18px;
  }
  .row {
    flex-direction: column;
    gap: 0;
  }
}
</style>
