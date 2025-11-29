# 图书馆管理系统

一个功能完善的图书馆管理系统，基于 Node.js + Express + MySQL + Prisma（后端）和 Vue3 + Element Plus（前端）开发。

## 功能特性

### 1. 用户管理
- ✅ 读者注册与登录（支持邮箱/手机号）
- ✅ 个人信息管理
- ✅ 密码修改
- ✅ 用户权限管理（读者、图书管理员、系统管理员）
- ✅ 管理员可添加、编辑、删除用户

### 2. 图书管理
- ✅ 图书信息录入（书名、作者、ISBN、分类、价格、封面等）
- ✅ 图书信息修改与删除
- ✅ 图书检索（按书名、作者、分类等条件）
- ✅ 图书详情展示（包含馆藏数量、借阅情况、评论等）
- ✅ 图书封面上传

### 3. 借阅管理
- ✅ 借书功能（检查借阅限制、逾期情况）
- ✅ 还书功能（自动计算逾期罚金）
- ✅ 续借功能（限制续借次数）
- ✅ 当前借阅查询
- ✅ 借阅历史记录

### 4. 预约管理
- ✅ 图书预约（图书已借完时）
- ✅ 预约通知
- ✅ 预约取消

### 5. 评论与评分
- ✅ 图书评论
- ✅ 图书评分（1-5星）
- ✅ 平均评分计算

### 6. 公告管理
- ✅ 公告发布
- ✅ 公告展示
- ✅ 公告启用/禁用

### 7. 数据统计与报表
- ✅ 借阅统计
- ✅ 热门图书统计
- ✅ 借阅趋势图表
- ✅ 用户活动分析

### 8. 系统设置
- ✅ 借阅规则设置（借书数量、期限、续借次数、罚金等）
- ✅ 系统参数配置

### 9. 权限管理
- ✅ 三级权限（读者、图书管理员、系统管理员）
- ✅ 路由权限控制

### 10. 日志管理
- ✅ 操作日志记录
- ✅ 登录日志记录

## 技术栈

### 后端
- **Node.js** - JavaScript 运行环境
- **Express** - Web 应用框架
- **Prisma** - 下一代 ORM
- **MySQL** - 关系型数据库
- **JWT** - 身份认证
- **bcryptjs** - 密码加密
- **multer** - 文件上传

### 前端
- **Vue 3** - 渐进式 JavaScript 框架
- **Vue Router** - 路由管理
- **Pinia** - 状态管理
- **Element Plus** - UI 组件库
- **Axios** - HTTP 客户端
- **ECharts** - 数据可视化
- **Vite** - 构建工具

## 项目结构

```
libary_manage/
├── back/                   # 后端项目
│   ├── prisma/
│   │   └── schema.prisma  # 数据库模型
│   ├── src/
│   │   ├── controllers/   # 控制器
│   │   ├── middleware/    # 中间件
│   │   ├── routes/        # 路由
│   │   ├── utils/         # 工具函数
│   │   └── index.js       # 入口文件
│   ├── .env               # 环境变量
│   └── package.json
│
└── front/                  # 前端项目
    ├── src/
    │   ├── api/           # API 接口
    │   ├── components/    # 公共组件
    │   ├── layout/        # 布局组件
    │   ├── router/        # 路由配置
    │   ├── store/         # 状态管理
    │   ├── styles/        # 全局样式
    │   ├── utils/         # 工具函数
    │   ├── views/         # 页面组件
    │   ├── App.vue        # 根组件
    │   └── main.js        # 入口文件
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 快速开始

### 环境要求

- Node.js >= 16.0.0
- MySQL >= 8.0
- npm 或 yarn

### 后端设置

1. **安装依赖**
```bash
cd back
npm install
```

2. **配置环境变量**

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，修改数据库连接信息：

```env
DATABASE_URL="mysql://root:your_password@localhost:3306/library_db"
JWT_SECRET=your-secret-key-change-this
PORT=3000
```

3. **初始化数据库**

```bash
# 生成 Prisma Client
npm run prisma:generate

# 运行数据库迁移
npm run prisma:migrate
```

4. **启动后端服务器**

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

后端服务器将在 `http://localhost:3000` 启动

### 前端设置

1. **安装依赖**
```bash
cd front
npm install
```

2. **启动开发服务器**

```bash
npm run dev
```

前端将在 `http://localhost:5173` 启动

3. **构建生产版本**

```bash
npm run build
```

## 使用说明

### 首次使用

1. 启动后端和前端服务器
2. 访问 `http://localhost:5173`
3. 点击"立即注册"创建账户
4. 使用新账户登录系统

### 创建管理员账户

首次使用时，所有注册的用户都是读者角色。要创建管理员：

1. 注册一个普通账户
2. 连接数据库，修改用户角色：

```sql
USE library_db;

-- 将用户角色改为 ADMIN
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';

-- 或改为 LIBRARIAN
UPDATE users SET role = 'LIBRARIAN' WHERE email = 'your-email@example.com';
```

3. 重新登录即可使用管理员功能

### 主要功能使用

#### 读者功能

- **首页**：查看公告、热门图书、个人统计
- **图书检索**：搜索和浏览图书
- **图书详情**：查看图书信息、借阅、预约、评论
- **当前借阅**：查看正在借阅的图书、续借、归还
- **借阅历史**：查看历史借阅记录
- **我的预约**：管理图书预约
- **个人信息**：修改个人资料和密码

#### 管理员功能

- **数据概览**：查看系统统计数据和图表
- **图书管理**：添加、编辑、删除图书
- **借阅管理**：查看所有借阅记录
- **用户管理**：管理用户账户（仅系统管理员）
- **公告管理**：发布和管理公告
- **系统设置**：配置借阅规则（仅系统管理员）
- **日志管理**：查看操作和登录日志（仅系统管理员）

## API 文档

详细的 API 文档请参考 `back/README.md`

## 数据库设计

系统使用 Prisma ORM，数据库模型定义在 `back/prisma/schema.prisma`

主要表：
- `users` - 用户表
- `books` - 图书表
- `borrow_records` - 借阅记录表
- `reservations` - 预约表
- `reviews` - 评论表
- `announcements` - 公告表
- `system_settings` - 系统设置表
- `operation_logs` - 操作日志表
- `login_logs` - 登录日志表

## 开发说明

### 添加新功能

1. 后端：
   - 在 `back/prisma/schema.prisma` 定义数据模型
   - 在 `back/src/controllers/` 创建控制器
   - 在 `back/src/routes/` 创建路由
   - 运行 `npm run prisma:migrate` 更新数据库

2. 前端：
   - 在 `front/src/api/` 添加 API 接口
   - 在 `front/src/views/` 创建页面组件
   - 在 `front/src/router/` 配置路由

### 代码规范

- 后端使用 Node.js CommonJS 模块
- 前端使用 Vue 3 Composition API
- 使用 ES6+ 语法
- 遵循统一的代码风格

## 常见问题

**Q: 数据库连接失败？**
A: 检查 `.env` 文件中的数据库配置是否正确，确保 MySQL 服务已启动。

**Q: 端口被占用？**
A: 修改 `.env` 文件中的 PORT 或 `vite.config.js` 中的端口配置。

**Q: 图片上传失败？**
A: 确保 `back/uploads` 目录存在且有写入权限。

**Q: 前端无法访问后端 API？**
A: 检查 CORS 配置，确保后端允许前端域名访问。

## 功能截图

（建议部署后添加系统截图）

- 登录页面
- 首页
- 图书检索
- 图书详情
- 管理员后台
- 数据统计

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题，请通过以下方式联系：
- 提交 GitHub Issue
- 发送邮件至：your-email@example.com

---

**注意**：本系统仅供学习和参考使用，在生产环境部署前请做好安全加固。
