const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('开始创建测试账号...');

  // 密码统一为: 123456
  const hashedPassword = await bcrypt.hash('123456', 10);

  // 1. 创建系统管理员账号
  const admin = await prisma.user.upsert({
    where: { email: 'admin@library.com' },
    update: {},
    create: {
      email: 'admin@library.com',
      phone: '13800138001',
      password: hashedPassword,
      name: '系统管理员',
      role: 'ADMIN',
      isActive: true
    }
  });
  console.log('✅ 创建系统管理员:', admin.email);

  // 2. 创建图书管理员账号
  const librarian1 = await prisma.user.upsert({
    where: { email: 'librarian1@library.com' },
    update: {},
    create: {
      email: 'librarian1@library.com',
      phone: '13800138002',
      password: hashedPassword,
      name: '图书管理员1',
      role: 'LIBRARIAN',
      isActive: true
    }
  });
  console.log('✅ 创建图书管理员:', librarian1.email);

  const librarian2 = await prisma.user.upsert({
    where: { email: 'librarian2@library.com' },
    update: {},
    create: {
      email: 'librarian2@library.com',
      phone: '13800138003',
      password: hashedPassword,
      name: '图书管理员2',
      role: 'LIBRARIAN',
      isActive: true
    }
  });
  console.log('✅ 创建图书管理员:', librarian2.email);

  // 3. 创建读者账号
  const readers = [
    { email: 'reader1@library.com', phone: '13800138011', name: '张三' },
    { email: 'reader2@library.com', phone: '13800138012', name: '李四' },
    { email: 'reader3@library.com', phone: '13800138013', name: '王五' },
    { email: 'reader4@library.com', phone: '13800138014', name: '赵六' },
    { email: 'reader5@library.com', phone: '13800138015', name: '钱七' }
  ];

  for (const reader of readers) {
    const created = await prisma.user.upsert({
      where: { email: reader.email },
      update: {},
      create: {
        email: reader.email,
        phone: reader.phone,
        password: hashedPassword,
        name: reader.name,
        role: 'READER',
        isActive: true
      }
    });
    console.log('✅ 创建读者账号:', created.email);
  }

  // 4. 创建一些示例图书
  console.log('\n开始创建示例图书...');
  
  const books = [
    {
      isbn: '9787115428028',
      title: 'JavaScript高级程序设计（第4版）',
      author: '[美] Matt Frisbie',
      publisher: '人民邮电出版社',
      category: '计算机',
      price: 99.00,
      totalCopies: 5,
      availableCopies: 5,
      description: 'JavaScript技术经典名著，前端开发必读',
      coverImage: '/uploads/test.jpeg'
    },
    {
      isbn: '9787111544937',
      title: 'Vue.js设计与实现',
      author: '霍春阳',
      publisher: '机械工业出版社',
      category: '计算机',
      price: 109.00,
      totalCopies: 3,
      availableCopies: 3,
      description: '深入Vue.js框架的设计原理',
      coverImage: '/uploads/test.jpeg'
    },
    {
      isbn: '9787115563835',
      title: 'Node.js开发实战',
      author: '朴灵',
      publisher: '人民邮电出版社',
      category: '计算机',
      price: 89.00,
      totalCopies: 4,
      availableCopies: 4,
      description: 'Node.js实战指南',
      coverImage: '/uploads/test.jpeg'
    },
    {
      isbn: '9787020008735',
      title: '活着',
      author: '余华',
      publisher: '作家出版社',
      category: '文学',
      price: 28.00,
      totalCopies: 10,
      availableCopies: 10,
      description: '当代文学经典作品',
      coverImage: '/uploads/test.jpeg'
    },
    {
      isbn: '9787544270878',
      title: '百年孤独',
      author: '[哥伦比亚] 加西亚·马尔克斯',
      publisher: '南海出版公司',
      category: '文学',
      price: 39.50,
      totalCopies: 8,
      availableCopies: 8,
      description: '魔幻现实主义文学代表作',
      coverImage: '/uploads/test.jpeg'
    },
    {
      isbn: '9787208061644',
      title: '三体',
      author: '刘慈欣',
      publisher: '重庆出版社',
      category: '科幻',
      price: 45.00,
      totalCopies: 15,
      availableCopies: 15,
      description: '中国科幻文学里程碑',
      coverImage: '/uploads/test.jpeg'
    },
    {
      isbn: '9787559614698',
      title: '人类简史',
      author: '[以色列] 尤瓦尔·赫拉利',
      publisher: '中信出版社',
      category: '历史',
      price: 68.00,
      totalCopies: 6,
      availableCopies: 6,
      description: '从动物到上帝',
      coverImage: '/uploads/test.jpeg'
    },
    {
      isbn: '9787559633729',
      title: '未来简史',
      author: '[以色列] 尤瓦尔·赫拉利',
      publisher: '中信出版社',
      category: '历史',
      price: 68.00,
      totalCopies: 5,
      availableCopies: 5,
      description: '从智人到智神',
      coverImage: '/uploads/test.jpeg'
    }
  ];

  for (const book of books) {
    const created = await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        coverImage: book.coverImage  // 更新封面图片
      },
      create: book
    });
    console.log('✅ 创建图书:', created.title);
  }

  // 5. 创建一条公告
  console.log('\n创建示例公告...');
  const announcement = await prisma.announcement.create({
    data: {
      title: '欢迎使用图书馆管理系统',
      content: '本系统提供图书检索、借阅、预约等功能。每位读者最多可同时借阅5本图书，借阅期限为30天，可续借2次。逾期将产生罚金，请按时归还。如有问题请联系管理员。',
      isActive: true
    }
  });
  console.log('✅ 创建公告:', announcement.title);

  // 6. 初始化系统设置
  console.log('\n初始化系统设置...');
  const settings = [
    { key: 'MAX_BORROW_BOOKS', value: '5' },
    { key: 'DEFAULT_BORROW_DAYS', value: '30' },
    { key: 'MAX_RENEW_TIMES', value: '2' },
    { key: 'OVERDUE_FEE_PER_DAY', value: '1' }
  ];

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting
    });
    console.log('✅ 初始化设置:', setting.key, '=', setting.value);
  }

  console.log('\n✅ 所有测试数据创建完成！');
}

main()
  .catch((e) => {
    console.error('❌ 错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
