# 图书馆管理系统 - 前端

基于 Vue3 + Element Plus 的图书馆管理系统前端界面

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架（Composition API）
- **Vue Router 4** - 官方路由管理器
- **Pinia** - 新一代状态管理
- **Element Plus** - 基于 Vue 3 的组件库
- **Axios** - HTTP 客户端
- **ECharts** - 数据可视化
- **Vite** - 下一代前端构建工具
- **Sass** - CSS 预处理器

## 项目结构

```
front/
├── public/               # 静态资源
├── src/
│   ├── api/             # API 接口定义
│   │   ├── auth.js      # 认证接口
│   │   ├── book.js      # 图书接口
│   │   ├── borrow.js    # 借阅接口
│   │   ├── user.js      # 用户接口
│   │   └── index.js     # 其他接口
│   ├── layout/          # 布局组件
│   │   └── MainLayout.vue
│   ├── router/          # 路由配置
│   │   └── index.js
│   ├── store/           # 状态管理
│   │   └── user.js      # 用户状态
│   ├── styles/          # 全局样式
│   │   └── index.scss
│   ├── utils/           # 工具函数
│   │   └── request.js   # Axios 封装
│   ├── views/           # 页面组件
│   │   ├── Login.vue
│   │   ├── Register.vue
│   │   ├── Home.vue
│   │   ├── Books.vue
│   │   ├── BookDetail.vue
│   │   ├── MyBorrows.vue
│   │   ├── MyHistory.vue
│   │   ├── MyReservations.vue
│   │   ├── Profile.vue
│   │   └── admin/       # 管理员页面
│   │       ├── Dashboard.vue
│   │       ├── BookManagement.vue
│   │       ├── BorrowManagement.vue
│   │       ├── UserManagement.vue
│   │       ├── AnnouncementManagement.vue
│   │       ├── Settings.vue
│   │       └── Logs.vue
│   ├── App.vue          # 根组件
│   └── main.js          # 入口文件
├── index.html
├── vite.config.js       # Vite 配置
└── package.json
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 `http://localhost:5173`

### 生产构建

```bash
npm run build
```

构建产物将生成在 `dist` 目录

### 预览构建

```bash
npm run preview
```

## 主要功能

### 读者端

- **首页**：公告轮播、个人统计、热门图书展示
- **图书检索**：搜索、筛选、分页查看图书
- **图书详情**：查看图书信息、借阅、预约、查看评论
- **当前借阅**：查看借阅中的图书、续借、归还
- **借阅历史**：查看历史借阅记录和逾期费用
- **我的预约**：管理图书预约
- **个人中心**：修改个人信息、修改密码

### 管理员端

- **数据概览**：系统统计、借阅趋势图表、热门图书
- **图书管理**：CRUD 图书、上传封面
- **借阅管理**：查看所有借阅记录
- **用户管理**：管理用户、修改角色、启用/禁用用户
- **公告管理**：发布、编辑、删除公告
- **系统设置**：配置借阅规则
- **日志管理**：查看操作日志和登录日志

## 路由说明

### 公开路由
- `/login` - 登录页面
- `/register` - 注册页面

### 用户路由（需要登录）
- `/home` - 首页
- `/books` - 图书检索
- `/books/:id` - 图书详情
- `/my-borrows` - 当前借阅
- `/my-history` - 借阅历史
- `/my-reservations` - 我的预约
- `/profile` - 个人信息

### 管理员路由（需要管理员权限）
- `/admin/dashboard` - 数据概览
- `/admin/books` - 图书管理
- `/admin/borrows` - 借阅管理
- `/admin/users` - 用户管理（仅系统管理员）
- `/admin/announcements` - 公告管理
- `/admin/settings` - 系统设置（仅系统管理员）
- `/admin/logs` - 日志管理（仅系统管理员）

## API 配置

API 基础地址在 `src/utils/request.js` 中配置：

```javascript
const service = axios.create({
  baseURL: '/api',
  timeout: 10000
})
```

Vite 代理配置在 `vite.config.js` 中：

```javascript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true
    }
  }
}
```

## 状态管理

使用 Pinia 进行状态管理，主要存储：

- 用户信息（user）
- 认证令牌（token）
- 用户角色权限

状态持久化使用 localStorage：
- `token` - JWT 令牌
- `user` - 用户信息

## 权限控制

在路由守卫中实现权限控制：

```javascript
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 检查是否需要登录
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
  }
  // 检查是否需要管理员权限
  else if (to.meta.requiresAdmin && !userStore.isAdmin) {
    next('/home')
  }
  // 检查是否需要图书管理员权限
  else if (to.meta.requiresLibrarian && !userStore.isLibrarian) {
    next('/home')
  }
  else {
    next()
  }
})
```

## 主题定制

Element Plus 主题可以在 `src/styles/index.scss` 中定制：

```scss
// 自定义主题色
:root {
  --el-color-primary: #409eff;
  --el-color-success: #67c23a;
  --el-color-warning: #e6a23c;
  --el-color-danger: #f56c6c;
}
```

## 开发规范

### 组件命名
- 页面组件：大驼峰命名，如 `BookManagement.vue`
- 公共组件：大驼峰命名，如 `BookCard.vue`

### 代码风格
- 使用 Vue 3 Composition API
- 使用 `<script setup>` 语法
- 使用 TypeScript 类型提示（可选）

### 文件组织
- 一个功能模块的 API、页面、组件放在相应目录
- 复用性高的组件提取到 `components` 目录
- 工具函数放在 `utils` 目录

## 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88

## 开发建议

1. **安装 Vue Devtools**：便于调试 Vue 应用
2. **使用 VSCode**：推荐安装 Volar 插件
3. **代码格式化**：使用 Prettier 保持代码风格一致
4. **组件文档**：参考 Element Plus 官方文档

## 常见问题

**Q: 为什么图片无法显示？**
A: 检查后端上传目录是否正确配置，图片路径是否正确。

**Q: 为什么无法访问管理员页面？**
A: 确保当前用户角色为 ADMIN 或 LIBRARIAN。

**Q: Token 过期怎么办？**
A: 系统会自动跳转到登录页面，重新登录即可。

**Q: 如何修改端口？**
A: 修改 `vite.config.js` 中的 `server.port` 配置。

## 性能优化

- 路由懒加载
- 组件按需引入
- 图片懒加载
- API 请求防抖节流
- 列表虚拟滚动（大数据量时）

## 部署

### 构建

```bash
npm run build
```

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /path/to/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 许可证

MIT
