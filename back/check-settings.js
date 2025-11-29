const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkSettings() {
  try {
    console.log('正在查询数据库中的系统设置...\n');
    
    const settings = await prisma.systemSetting.findMany({
      orderBy: { key: 'asc' }
    });

    console.log('当前系统设置：');
    console.log('='.repeat(50));
    settings.forEach(setting => {
      console.log(`${setting.key}: ${setting.value}`);
    });
    console.log('='.repeat(50));
    
    // 特别检查续借次数
    const maxRenewTimes = await prisma.systemSetting.findUnique({
      where: { key: 'MAX_RENEW_TIMES' }
    });
    
    console.log('\n最大续借次数的详细信息：');
    console.log('  数据库存储值:', maxRenewTimes?.value);
    console.log('  数据类型:', typeof maxRenewTimes?.value);
    console.log('  转换为整数:', parseInt(maxRenewTimes?.value));
    
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSettings();
