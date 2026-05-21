# 部署指南 · 发链接给男朋友

部署后，你和男朋友打开**同一个网址**，点单、待做清单会**自动同步**（约每 4 秒刷新）。

推荐用 **Vercel**（步骤更少）。也支持 **Netlify**。

---

## 一、准备 Upstash（免费云端数据库，约 3 分钟）

1. 打开 [https://console.upstash.com](https://console.upstash.com) 注册 / 登录  
2. 点击 **Create Database**，名字随意（如 `our-kitchen`），区域选离你近的  
3. 进入该数据库，在 **REST API** 一栏复制：
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

---

## 二、部署到 Vercel（推荐）

### 1. 把代码放到 GitHub

在项目文件夹打开终端，执行：

```bash
cd "/Users/megan/Documents/400 Media 媒体/ourkitchen"
git init
git add .
git commit -m "我们的小厨房：点菜系统"
```

在 [GitHub](https://github.com/new) 新建仓库（如 `our-kitchen`），按页面提示 push：

```bash
git remote add origin https://github.com/你的用户名/our-kitchen.git
git branch -M main
git push -u origin main
```

### 2. 导入 Vercel

1. 打开 [https://vercel.com](https://vercel.com) 用 GitHub 登录  
2. **Add New → Project** → 选择刚建的仓库  
3. Framework 选 **Other**，Root Directory 保持默认，直接 **Deploy**  
4. 首次部署会失败或显示「仅本机」——正常，继续下一步  

### 3. 配置环境变量

在 Vercel 项目 → **Settings → Environment Variables**，添加：

| 名称 | 值 |
|------|-----|
| `UPSTASH_REDIS_REST_URL` | 从 Upstash 复制的 URL |
| `UPSTASH_REDIS_REST_TOKEN` | 从 Upstash 复制的 TOKEN |
| `KITCHEN_ROOM_ID` | 可选，默认 `our-kitchen-shared`；可改成私密字符串 |

保存后，到 **Deployments** → 最新一条 → **Redeploy**。

### 4. 拿到链接

部署成功后，地址类似：

`https://our-kitchen-xxx.vercel.app`

页头显示 **☁️ 已同步** 即表示云端正常。把这个链接发给男朋友即可。

---

## 三、部署到 Netlify（备选）

1. 同样先把代码 push 到 GitHub  
2. 打开 [https://app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project**  
3. 选仓库，Build command 留空，Publish directory 填 `.`  
4. **Site configuration → Environment variables** 添加上面三个变量（与 Vercel 相同）  
5. 重新 **Deploy site**  

链接形如：`https://xxx.netlify.app`

---

## 四、不用 GitHub 的快速方式（仅静态，无同步）

若暂时不想配置 Upstash，可只用 **Netlify Drop** 拖文件夹上传：

[https://app.netlify.com/drop](https://app.netlify.com/drop)

⚠️ 这样**只有网页，没有云端同步**，两人各看各的数据。要共享点单请务必按上面配置 Upstash。

---

## 五、使用说明

| 角色 | 操作 |
|------|------|
| 你 | 在「我的点菜区」点菜或自定义 |
| 男朋友 | 打开同一链接，在「大厨工作区」看清单，点「已完成」 |
| 两人 | 页面约 4 秒自动刷新；也可手动刷新浏览器 |

自定义菜的参考图会存在云端，请勿上传过大图片（建议 &lt; 1MB）。

---

## 六、常见问题

**页头显示「⚠️ 仅本机（需配置云端）」**  
→ Upstash 环境变量未配好或未 Redeploy。

**男朋友看不到我点的菜**  
→ 确认两人打开的是**同一个** `.vercel.app` / `.netlify.app` 链接，且已显示「☁️ 已同步」。

**想换私密链接**  
→ 修改 `KITCHEN_ROOM_ID` 为只有你们知道的字符串后重新部署。
