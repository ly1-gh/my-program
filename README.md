# 校园二手交易平台

面向校园场景的二手商品交易项目：浏览商品、搜索筛选、收藏、注册登录、发布商品、管理"我的发布"。

## 线上地址（前端演示版，无后端）

https://my-program-dr6p.netlify.app

## 功能

- 首页：搜索入口、渐变横幅、分类入口、热门商品
- 列表：搜索、分类筛选、价格排序、分页、收藏
- 详情：商品信息、发布人电话和交易地点、平台联系方式、想要（收藏）
- 发布：登录后发布商品（名称、价格、分类、描述、图片自动压缩），写入后端数据库
- 注册 / 登录：BCrypt 加密存密码，登录签发 JWT；未登录访问发布页自动跳登录页
- 我的：用户信息卡、我的收藏（localStorage）、我发布的（后端 `/my/goods`）、删除自己发布的商品
- 响应式：手机端 App 风格（底部 TabBar），桌面端宽屏布局（顶部导航）

## 技术栈

前端：

- Vue 3（组合式 API）、Vite、Vue Router、Element Plus

后端（本地，位于 `D:\桌面\secondhand-backend`）：

- Spring Boot 4.1.4、Java 21、Maven、MyBatis 3（mybatis-spring-boot-starter 4.1.0）、MySQL 8.0.29
- Spring Security Crypto（BCrypt 密码加密）、jjwt 0.12.6（JWT）

## 后端接口

| 接口 | 是否需登录 | 说明 |
|---|---|---|
| `POST /auth/register` | 否 | 注册，请求体 `{username,password,nickname,phone}` |
| `POST /auth/login` | 否 | 登录，返回 `{token,id,username,nickname}` |
| `GET /goods` | 否 | 商品列表 |
| `GET /goods/{id}` | 否 | 商品详情，不存在返回 404 |
| `POST /goods` | 是 | 发布商品，发布人取自 token 中的 userId |
| `GET /my/goods` | 是 | 当前登录用户发布的商品 |
| `DELETE /goods/{id}` | 是 | 只能删除自己发布的商品，否则 403 |

需登录的接口在请求头带 `Authorization: Bearer <token>`。

## 本地运行

1. 启动 MySQL（双击桌面"启动MySQL"，账号 root / 123456，库 `second_hand`，表 `goods`、`user`）
2. 在 IDEA 中运行后端启动类 `SecondhandBackendApplication`（端口 8080）
3. 启动前端：

```bash
npm install
npm run dev
```

打开 http://localhost:5173 （请用 `localhost`，后端跨域只放行 `http://localhost:5173`）

## 数据说明

- 本地开发（`npm run dev`）：商品、注册登录、"我发布的"走本地 Java 后端（8080）+ MySQL
- 线上演示（生产构建）：没有后端，使用打包进前端的 `db.json`；发布商品保存在浏览器 localStorage，登录相关入口只在开发环境显示
- 平台联系方式在 `src/config.js` 中统一配置

## 部署

推送 `main` 分支后，Netlify 自动构建部署（配置见 `netlify.toml`）。Vercel 配置保留在 `vercel.json`，但 `vercel.app` 域名在国内访问受限，简历使用 Netlify 地址。后端尚未部署到线上。
