<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { addLocalGood, addMyGoodId } from '../utils/storage'
import { getToken, getUser, clearAuth, isLoggedIn } from '../utils/auth'

const router = useRouter()
const isDev = import.meta.env.DEV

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

// 当前登录用户（仅用于页面上提示"将以 xxx 的身份发布"）
const currentUser = getUser()
const publisherName = computed(() => {
  if (!isDev || !isLoggedIn()) return ''
  return currentUser?.nickname || currentUser?.username || ''
})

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

// token 失效统一：清掉本地登录态，带着"登录后回到发布页"去登录
function goLogin() {
  clearAuth()
  router.push({ path: '/login', query: { redirect: '/publish' } })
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
    if (isDev) {
      // 没登录（理论上路由守卫已经拦了，这里兜底）
      if (!isLoggedIn()) {
        router.push({ path: '/login', query: { redirect: '/publish' } })
        return
      }

      const res = await fetch('http://localhost:8080/goods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 带上登录时拿到的 token，后端拦截器靠它认人
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(payload),
      })

      // token 过期/无效：清掉登录态，重新登录
      if (res.status === 401) {
        goLogin()
        return
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        error.value = data.message || '发布失败，请检查填写内容'
        return
      }

      router.push('/list')
    } else {
      // 线上演示版：没有后端，存浏览器 localStorage
      const id = String(Date.now())
      addLocalGood({ ...payload, id })
      addMyGoodId(id)
      router.push('/list')
    }
  } catch {
    error.value = isDev
      ? '发布失败，请确认本地后端（8080 端口）已经启动'
      : '发布失败，请稍后再试'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page publish-page">
    <h1>发布商品</h1>
    <p v-if="isDev" class="tip">
      联系电话和地址会显示在商品详情页。发布后商品会写入本地后端数据库，可在「我的 → 我发布的」里查看。
    </p>
    <p v-else class="tip">
      联系电话和地址会显示在商品详情页。线上演示版没有后端，新商品只保存在你当前浏览器里。
    </p>
    <p v-if="publisherName" class="who">
      将以 <b>{{ publisherName }}</b> 的身份发布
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
        <input type="file" accept="image/*" class="file" @change="pickFile" />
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
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 8px;
}
.tip {
  color: var(--text-muted);
  font-size: 13px;
  margin-bottom: 10px;
  line-height: 1.6;
}
.who {
  display: inline-block;
  background: var(--brand-soft);
  color: var(--brand-dark);
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 999px;
  margin: 0 0 14px;
}
.who b {
  font-weight: 700;
}
.form {
  background: var(--surface);
  border-radius: 16px;
  padding: 20px;
  box-shadow: var(--shadow);
  max-width: 640px;
  margin: 0 auto;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 16px;
}
.field > span {
  font-size: 13px;
  color: var(--text-muted);
}
.field input,
.field select,
.field textarea {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 11px 12px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  background: var(--surface-muted);
  color: var(--text);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: var(--brand);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(46, 158, 107, 0.14);
}
.field textarea {
  resize: vertical;
  min-height: 84px;
}
.field input.file {
  padding: 10px;
  border-style: dashed;
  cursor: pointer;
}
.row {
  display: flex;
  gap: 12px;
}
.row .field {
  flex: 1;
  min-width: 0;
}
.preview {
  display: block;
  width: 220px;
  max-width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: var(--shadow);
}
.error {
  color: var(--price);
  font-size: 13px;
  margin-bottom: 12px;
}
.submit {
  width: 100%;
  height: 46px;
  border: none;
  background: var(--brand);
  color: #fff;
  padding: 0 26px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.submit:hover {
  background: var(--brand-dark);
}
.submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
@media (max-width: 768px) {
  .publish-page {
    /* 发布页没有底部操作栏，底栏也不显示，底部留白不用太大 */
    padding-bottom: 32px;
  }
  .form {
    padding: 16px;
  }
  .row {
    flex-direction: column;
    gap: 0;
  }
}
</style>
