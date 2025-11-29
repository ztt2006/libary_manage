# 图书馆管理系统 - 后端

基于 Node.js + Express + MySQL + Prisma 的图书馆管理系统后端API

## 技术栈

- **Node.js** - 运行环境
- **Express** - Web框架
- **Prisma** - ORM
- **MySQL** - 数据库
- **JWT** - 身份认证
- **bcryptjs** - 密码加密
- **multer** - 文件上传

## 快速开始

### 1. 安装依赖

```bash
cd back
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

修改数据库连接等配置。

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npm run prisma:generate

# 运行数据库迁移
npm run prisma:migrate
```

### 4. 启动服务器

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

服务器将在 `http://localhost:3000` 启动

## API 文档

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息
- `PUT /api/auth/me` - 更新当前用户信息
- `PUT /api/auth/change-password` - 修改密码

### 用户管理
- `GET /api/users` - 获取用户列表（管理员）
- `GET /api/users/:id` - 获取用户详情（管理员）
- `POST /api/users` - 创建用户（管理员）
- `PUT /api/users/:id` - 更新用户（管理员）
- `DELETE /api/users/:id` - 删除用户（管理员）

### 图书管理
- `GET /api/books` - 获取图书列表
- `GET /api/books/:id` - 获取图书详情
- `POST /api/books` - 创建图书（管理员）
- `PUT /api/books/:id` - 更新图书（管理员）
- `DELETE /api/books/:id` - 删除图书（管理员）

### 借阅管理
- `POST /api/borrows/borrow` - 借书
- `POST /api/borrows/return/:id` - 还书
- `POST /api/borrows/renew/:id` - 续借
- `GET /api/borrows/my-borrows` - 我的当前借阅
- `GET /api/borrows/my-history` - 我的借阅历史
- `GET /api/borrows` - 所有借阅记录（管理员）

### 预约管理
- `POST /api/reservations` - 预约图书
- `DELETE /api/reservations/:id` - 取消预约
- `GET /api/reservations/my-reservations` - 我的预约
- `GET /api/reservations` - 所有预约（管理员）

### 评论管理
- `POST /api/reviews` - 创建评论
- `PUT /api/reviews/:id` - 更新评论
- `DELETE /api/reviews/:id` - 删除评论
- `GET /api/reviews/book/:bookId` - 获取图书评论

### 公告管理
- `GET /api/announcements` - 获取公告列表
- `GET /api/announcements/:id` - 获取公告详情
- `POST /api/announcements` - 创建公告（管理员）
- `PUT /api/announcements/:id` - 更新公告（管理员）
- `DELETE /api/announcements/:id` - 删除公告（管理员）

### 统计分析
- `GET /api/statistics/overview` - 概览统计
- `GET /api/statistics/popular-books` - 热门图书
- `GET /api/statistics/borrow-trends` - 借阅趋势
- `GET /api/statistics/user-activity` - 用户活跃度

### 系统设置
- `GET /api/settings` - 获取系统设置
- `PUT /api/settings` - 更新系统设置（管理员）

### 日志管理
- `GET /api/logs/operations` - 操作日志（管理员）
- `GET /api/logs/logins` - 登录日志（管理员）

## 项目结构

```
back/
├── prisma/
│   └── schema.prisma        # 数据库模型定义
├── src/
│   ├── controllers/         # 控制器
│   ├── middleware/          # 中间件
│   ├── routes/             # 路由
│   ├── utils/              # 工具函数
│   └── index.js            # 入口文件
├── uploads/                # 上传文件目录
├── .env                    # 环境变量
├── .env.example            # 环境变量示例
└── package.json
```

## 默认管理员账户

首次运行后，建议手动在数据库创建管理员账户，或通过注册后在数据库中修改用户角色为 `ADMIN`。
