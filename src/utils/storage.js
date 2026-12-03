const GOODS_KEY = 'secondhand_goods'
const FAV_KEY = 'secondhand_favorites'

export function getLocalGoods() {
  try {
    return JSON.parse(localStorage.getItem(GOODS_KEY)) || []
  } catch {
    return []
  }
}

export function addLocalGood(good) {
  const list = getLocalGoods()
  list.unshift(good)
  localStorage.setItem(GOODS_KEY, JSON.stringify(list))
  return good
}

export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || []
  } catch {
    return []
  }
}

export function toggleFavorite(id) {
  const key = String(id)
  const list = getFavorites()
  const next = list.includes(key) ? list.filter(item => item !== key) : [...list, key]
  localStorage.setItem(FAV_KEY, JSON.stringify(next))
  return next
}
