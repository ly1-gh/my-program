# 校园二手交易平台

面向校园场景的二手商品交易前端项目：浏览商品、搜索筛选、收藏、发布商品、查看卖家联系方式。

## 线上地址

https://my-program-dr6p.netlify.app

## 功能

- 首页：Banner、分类入口、热门商品
- 列表：搜索、分类筛选、价格排序、分页
- 详情：商品信息、发布人电话和交易地点、平台联系方式、收藏
- 发布：填写名称、价格、分类、描述、图片，图片自动压缩
- 收藏：保存在浏览器 localStorage，刷新不丢
- 响应式：桌面和手机布局

## 技术栈

- Vue 3（组合式 API）
- Vite
- Vue Router
- Element Plus（分页组件）
- json-server（本地模拟接口）

## 本地运行

```bash
npm install
npm run dev
```

另开一个终端启动模拟接口：

```bash
npx json-server db.json --port 3000
```

打开 http://localhost:5173

## 数据说明

- 本地开发：列表和详情从 json-server（3000 端口）读取，发布商品会写入 `db.json`
- 线上演示：生产环境使用打包进前端的 `db.json` 数据；发布商品保存在浏览器 localStorage
- 平台联系方式在 `src/config.js` 中统一配置

## 部署

推送 `main` 分支后，Netlify 自动构建部署（配置见 `netlify.toml`）。Vercel 配置保留在 `vercel.json`，但 `vercel.app` 域名在国内访问受限，简历使用 Netlify 地址。
